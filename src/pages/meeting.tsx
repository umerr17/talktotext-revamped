import { useEffect, useMemo, useState } from 'react';
import { Link } from "react-router-dom"
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MeetingSummary } from "@/components/meeting/meeting-summary";
import { TranscriptViewer } from "@/components/meeting/transcript-viewer";
import { MeetingChat, ChatMessage as UIChatMessage } from "@/components/meeting-chat";
import { NotesRewriteDialog } from "@/components/meeting/notes-rewrite-dialog";
import { ChapterTimeline } from "@/components/meeting/chapter-timeline";
import { AlertTriangle, ArrowLeft, ChevronRight, Download, FileText, Loader2, MessageSquare, Mail, Sparkles, Wand2 } from "lucide-react";
import {
    getMeetingDetails,
    getMeetingSegments,
    getChatMessages,
    clearChatMessages,
    Meeting as MeetingData,
    TranscriptSegment,
    shareMeetingByEmail,
} from "@/lib/api";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, HeadingLevel } from "docx";
import { saveAs } from "file-saver";
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type SentimentOverall = "positive" | "neutral" | "negative";

// A type for the parsed, structured notes
type ParsedNotes = {
    id: string;
    title: string;
    date: string;
    duration: string;
    participants: string[];
    summary: string;
    keyPoints: string[];
    actionItems: { id: string; task: string; assignee: string; dueDate: string; priority: "high" | "medium" | "low"; }[];
    decisions: string[];
    category: string;
    sentiment: { overall: SentimentOverall; insights: string[]; };
};

const stripNoteTimestamps = (text: string) =>
    text
        .replace(/\[\d{1,2}:\d{2}(?::\d{2})?\]/g, "")
        .replace(/\((?:at\s+|around\s+|from\s+)?\d{1,2}:\d{2}(?::\d{2})?\)/gi, "")
        .replace(/^\s*\d{1,2}:\d{2}(?::\d{2})?\s*[-–—:]\s*/, "")
        .replace(/\s+([.,;:!?])/g, "$1")
        .replace(/\s{2,}/g, " ")
        .trim();

const buildActionItem = (text: string): ParsedNotes["actionItems"][number] => {
    let task = text.trim();
    let assignee = "Unassigned";
    let dueDate = "N/A";

    const ownerMatch = task.match(/^(?:owner|assignee)\s*[:\-]\s*([^,;|]+?)(?:\s*[-–—]\s*|\s*$)/i);
    if (ownerMatch) {
        assignee = ownerMatch[1].trim();
        task = task.replace(ownerMatch[0], "").trim();
    } else {
        const nameMatch = task.match(/^([A-Z][a-zA-Z.'-]*(?:\s+[A-Z][a-zA-Z.'-]*){0,2})\s*[:\-–—]\s+(.+)$/);
        if (nameMatch) {
            assignee = nameMatch[1].trim();
            task = nameMatch[2].trim();
        }
    }

    const dueMatch = task.match(/\b(?:by|due|before)\s+([^,;.]+)/i);
    if (dueMatch) {
        dueDate = dueMatch[1].trim();
    }

    return {
        id: Math.random().toString(),
        task: task || text,
        assignee,
        dueDate,
        priority: "medium",
    };
};

const inferSentiment = (text: string): SentimentOverall => {
    const lowered = text.toLowerCase();
    const positiveSignals = [
        "positive", "encourag", "appreciat", "accomplish", "enthusiast", "informative",
        "confident", "success", "helpful", "inspiring", "practical", "strong", "optimistic",
    ];
    const negativeSignals = [
        "negative", "frustrat", "concern", "disappoint", "fail", "conflict", "stress",
        "angry", "anxiety", "pessimistic", "hostile",
    ];
    let score = 0;
    positiveSignals.forEach((word) => { if (lowered.includes(word)) score += 1; });
    negativeSignals.forEach((word) => { if (lowered.includes(word)) score -= 1; });
    if (score > 0) return "positive";
    if (score < 0) return "negative";
    return "neutral";
};

// This utility parses the raw notes text from the backend into a structured object
const parseMeetingNotes = (meeting: MeetingData): ParsedNotes => {
    const notes = meeting.notes || "";
    const lines = notes.split('\n');

    const parsed: ParsedNotes = {
        id: meeting.id.toString(),
        title: meeting.title || 'Meeting Notes',
        date: new Date(meeting.created_at).toISOString(),
        duration: "N/A",
        participants: [],
        summary: "",
        keyPoints: [],
        actionItems: [],
        decisions: [],
        category: "",
        sentiment: { overall: 'neutral', insights: [] },
    };
    let currentSection = '';
    let sentimentLabelFound = false;
    const categoryLines: string[] = [];

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;

        if (/^#+\s*Executive Summary/i.test(line)) { currentSection = 'summary'; continue; }
        if (/^#+\s*Key Discussion Points/i.test(line)) { currentSection = 'keyPoints'; continue; }
        if (/^#+\s*Decisions Made/i.test(line)) { currentSection = 'decisions'; continue; }
        if (/^#+\s*Action Items/i.test(line)) { currentSection = 'actionItems'; continue; }
        if (/^#+\s*Sentiment Analysis/i.test(line)) { currentSection = 'sentiment'; continue; }
        if (/^#+\s*Meeting Category/i.test(line)) { currentSection = 'category'; continue; }
        if (/^#+\s*/.test(line)) { currentSection = ''; continue; }

        const cleanLine = stripNoteTimestamps(
            line
                .replace(/^[-*•]\s+/, '')
                .replace(/^\d+\.\s+/, '')
                .replace(/^\[[ xX]\]\s*/, '')
                .replace(/^\*\*(.*?)\*\*:?\s*/, '$1: '),
        );
        if (!cleanLine) continue;

        switch (currentSection) {
            case 'summary':
                parsed.summary = (parsed.summary ? `${parsed.summary} ` : "") + cleanLine;
                break;
            case 'keyPoints':
                parsed.keyPoints.push(cleanLine);
                break;
            case 'decisions':
                parsed.decisions.push(cleanLine);
                break;
            case 'actionItems':
                parsed.actionItems.push(buildActionItem(cleanLine));
                break;
            case 'sentiment': {
                const overallMatch = cleanLine.match(
                    /^overall\s*[:\-]\s*(positive|neutral|negative)\b[\s:.\-–—]*(.*)$/i,
                );
                if (overallMatch) {
                    parsed.sentiment.overall = overallMatch[1].toLowerCase() as SentimentOverall;
                    sentimentLabelFound = true;
                    if (overallMatch[2].trim()) parsed.sentiment.insights.push(overallMatch[2].trim());
                    break;
                }
                const leadingMatch = cleanLine.match(
                    /^(positive|neutral|negative)\b[\s:.\-–—]*(.*)$/i,
                );
                if (!sentimentLabelFound && leadingMatch) {
                    parsed.sentiment.overall = leadingMatch[1].toLowerCase() as SentimentOverall;
                    sentimentLabelFound = true;
                    if (leadingMatch[2].trim()) parsed.sentiment.insights.push(leadingMatch[2].trim());
                    break;
                }
                parsed.sentiment.insights.push(cleanLine);
                break;
            }
            case 'category':
                categoryLines.push(cleanLine);
                break;
        }
    }

    if (!sentimentLabelFound) {
        parsed.sentiment.overall = inferSentiment(parsed.sentiment.insights.join(" "));
    }
    parsed.category = categoryLines.join(" ").replace(/[.。]+$/, "").trim();

    // De-duplicate any repeated sections from AI output
    parsed.keyPoints = [...new Set(parsed.keyPoints)];
    parsed.decisions = [...new Set(parsed.decisions)];
    parsed.sentiment.insights = [...new Set(parsed.sentiment.insights)];
    const uniqueTasks = new Map<string, ParsedNotes["actionItems"][number]>();
    parsed.actionItems.forEach((item) => uniqueTasks.set(item.task, item));
    parsed.actionItems = Array.from(uniqueTasks.values());

    return parsed;
};

const formatTranscriptTimestamp = (milliseconds: number) => {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export default function MeetingPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [meeting, setMeeting] = useState<MeetingData | null>(null);
  const [parsedNotes, setParsedNotes] = useState<ParsedNotes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState("summary");
  const [transcriptLangTab, setTranscriptLangTab] = useState("translated");
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [chatMessages, setChatMessages] = useState<UIChatMessage[]>([]);
  const [jumpToSeconds, setJumpToSeconds] = useState<number | null>(null);
  const [jumpKey, setJumpKey] = useState(0);
  const [isRewriteOpen, setIsRewriteOpen] = useState(false);

  // --- NEW: State for the share dialog ---
  const { toast } = useToast();
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchMeeting = async () => {
        try {
          setIsLoading(true);
          const data = await getMeetingDetails(id);
          setMeeting(data);
          setParsedNotes(parseMeetingNotes(data));

          const [segmentsResult, chatResult] = await Promise.allSettled([
            getMeetingSegments(id),
            getChatMessages(id),
          ]);

          if (segmentsResult.status === "fulfilled") {
            setSegments(segmentsResult.value);
          }
          if (chatResult.status === "fulfilled") {
            setChatMessages(
              chatResult.value.map((message) => ({
                id: String(message.id),
                role: message.role,
                content: message.content,
                created_at: message.created_at,
              })),
            );
          }
        } catch (err) {
          setError("Failed to load meeting details.");
          if (err instanceof Error && (err.message.includes("404") || err.message.includes("Not found"))) {
            navigate("/404", { replace: true });
          }
        } finally {
          setIsLoading(false);
        }
      };
      fetchMeeting();
    }
  }, [id]);

  const hasTimestamps = segments.length > 0;

  const transcriptSegments = useMemo(() => {
    if (!meeting) return [];

    if (segments.length > 0) {
      return segments.map((segment) => ({
        id: String(segment.id),
        speaker: segment.speaker ? `Speaker ${segment.speaker}` : "Transcript",
        timestamp: formatTranscriptTimestamp(segment.start_ms),
        text: segment.text,
        confidence: segment.confidence ?? undefined,
        startSeconds: Math.floor(segment.start_ms / 1000),
      }));
    }

    return [
      {
        id: "1",
        speaker: "Transcript",
        timestamp: "0:00",
        text: meeting.transcript,
        confidence: 0.98,
        startSeconds: 0,
      },
    ];
  }, [meeting, segments]);

  const translatedTranscript = useMemo(() => {
    if (!meeting?.transcript_en) return [];
    return [
      {
        id: "translated-1",
        speaker: "Transcript",
        timestamp: "0:00",
        text: meeting.transcript_en,
      },
    ];
  }, [meeting]);

  const jumpToMoment = (seconds: number) => {
    setJumpToSeconds(seconds);
    setJumpKey((key) => key + 1);
    setTranscriptLangTab("original");
    setActiveTab("transcript");
  };

  const handleTimestampClick = (seconds: number) => {
    jumpToMoment(seconds);
  };

  const handleClearChat = async () => {
    try {
      await clearChatMessages(id);
      toast({
        title: "Conversation cleared",
        description: "The chat history for this recording has been deleted.",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Could not clear the conversation.",
        variant: "destructive",
      });
      throw err;
    }
  };

  const handleNotesApplied = (notes: string) => {
    if (!meeting) return;
    const updatedMeeting = { ...meeting, notes };
    setMeeting(updatedMeeting);
    setParsedNotes(parseMeetingNotes(updatedMeeting));
  };

  // --- NEW: Handler for sending the email ---
  const handleShare = async () => {
    if (!recipientEmail) {
      toast({
        title: "Error",
        description: "Please enter a recipient's email address.",
        variant: "destructive",
      });
      return;
    }

    setIsSending(true);
    try {
      await shareMeetingByEmail(id, recipientEmail);
      toast({
        title: "Success!",
        description: `Meeting notes have been sent to ${recipientEmail}.`,
      });
      setIsShareDialogOpen(false); // Close the dialog on success
      setRecipientEmail(""); // Clear the input field
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send the email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };
  
  const exportToPdf = () => {
    if (!parsedNotes) return;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 55; // Generous margin
    const maxLineWidth = pageWidth - margin * 2;
    let y = margin; // Vertical cursor

    const checkAndAddPage = (elementHeight: number) => {
        if (y + elementHeight >= pageHeight - margin) {
            doc.addPage();
            y = margin;
        }
    };

    // --- RENDER DOCUMENT ELEMENTS ---
    doc.setFont("helvetica", "bold").setFontSize(22);
    const titleLines = doc.splitTextToSize(parsedNotes.title, maxLineWidth);
    const titleHeight = titleLines.length * 22;
    checkAndAddPage(titleHeight);
    doc.text(titleLines, pageWidth / 2, y, { align: 'center' });
    y += titleHeight + 20;

    doc.setFont("helvetica", "italic").setFontSize(10);
    checkAndAddPage(10);
    doc.text(`Date: ${new Date(parsedNotes.date).toLocaleDateString()}`, margin, y);
    y += 40;

    const renderSection = (title: string, content: string | string[]) => {
      if ((typeof content === 'string' && content.trim()) || (Array.isArray(content) && content.length > 0)) {
        doc.setFont("helvetica", "bold").setFontSize(16);
        checkAndAddPage(16 + 25);
        doc.text(title, margin, y);
        y += 25;

        doc.setFont("helvetica", "normal").setFontSize(11);
        if (Array.isArray(content)) {
          content.forEach(item => {
              const lines = doc.splitTextToSize(item, maxLineWidth - 20);
              const itemHeight = (lines.length * 11) * 1.4;
              checkAndAddPage(itemHeight);
              doc.text(`•`, margin, y + 1);
              doc.text(lines, margin + 20, y, { lineHeightFactor: 1.4 });
              y += itemHeight + 10;
          });
        } else {
          const lines = doc.splitTextToSize(content, maxLineWidth);
          const textHeight = (lines.length * 11) * 1.5;
          checkAndAddPage(textHeight);
          doc.text(lines, margin, y, { lineHeightFactor: 1.5 });
          y += textHeight + 15;
        }
        y += 15;
      }
    };
    renderSection('Executive Summary', parsedNotes.summary);
    renderSection('Key Discussion Points', parsedNotes.keyPoints);
    renderSection('Decisions Made', parsedNotes.decisions);
    renderSection(
      'Action Items',
      parsedNotes.actionItems.map((item) => {
        const owner = item.assignee !== 'Unassigned' ? ` — ${item.assignee}` : '';
        const due = item.dueDate !== 'N/A' ? ` (due ${item.dueDate})` : '';
        return `${item.task}${owner}${due}`;
      }),
    );
    renderSection('Sentiment Analysis', [
      `Overall: ${parsedNotes.sentiment.overall.charAt(0).toUpperCase() + parsedNotes.sentiment.overall.slice(1)}`,
      ...parsedNotes.sentiment.insights,
    ]);
    renderSection('Meeting Category', parsedNotes.category || 'General');

    doc.save(`${parsedNotes?.title || 'meeting-notes'}.pdf`);
  };

  const exportToWord = () => {
      if (!parsedNotes) return;
      const doc = new Document({
          sections: [{
              children: [
                  new Paragraph({ text: parsedNotes.title, heading: HeadingLevel.TITLE }),
                  new Paragraph({ text: `Date: ${new Date(parsedNotes.date).toLocaleDateString()}`, heading: HeadingLevel.HEADING_3 }),
                  new Paragraph({ text: "Executive Summary", heading: HeadingLevel.HEADING_1 }),
                  new Paragraph({ text: parsedNotes.summary }),
                  new Paragraph({ text: "Key Discussion Points", heading: HeadingLevel.HEADING_1 }),
                  ...parsedNotes.keyPoints.map(p => new Paragraph({ text: p, bullet: { level: 0 } })),
                  new Paragraph({ text: "Decisions Made", heading: HeadingLevel.HEADING_1 }),
                  ...parsedNotes.decisions.map(d => new Paragraph({ text: d, bullet: { level: 0 } })),
                  new Paragraph({ text: "Action Items", heading: HeadingLevel.HEADING_1 }),
                  ...parsedNotes.actionItems.map(a => new Paragraph({
                    text: `${a.task}${a.assignee !== 'Unassigned' ? ` — ${a.assignee}` : ''}${a.dueDate !== 'N/A' ? ` (due ${a.dueDate})` : ''}`,
                    bullet: { level: 0 },
                  })),
                  new Paragraph({ text: "Sentiment Analysis", heading: HeadingLevel.HEADING_1 }),
                  new Paragraph({
                    text: `Overall: ${parsedNotes.sentiment.overall.charAt(0).toUpperCase() + parsedNotes.sentiment.overall.slice(1)}`,
                  }),
                  ...parsedNotes.sentiment.insights.map(insight => new Paragraph({ text: insight, bullet: { level: 0 } })),
                  new Paragraph({ text: "Meeting Category", heading: HeadingLevel.HEADING_1 }),
                  new Paragraph({ text: parsedNotes.category || "General" }),
              ],
          }],
      });
      Packer.toBlob(doc).then(blob => {
          saveAs(blob, `${parsedNotes.title || 'meeting-notes'}.docx`);
      });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-4 h-10 w-2/3 max-w-md" />
          <Skeleton className="mt-3 h-4 w-1/3 max-w-xs" />
          <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
            <div className="space-y-4">
              <Skeleton className="h-11 w-full max-w-lg rounded-full" />
              <Skeleton className="h-72 w-full rounded-2xl" />
              <Skeleton className="h-44 w-full rounded-2xl" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-60 w-full rounded-2xl" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/60 px-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl border bg-card text-destructive shadow-[var(--shadow-soft)]">
          <AlertTriangle className="size-5" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
          We couldn’t open this meeting
        </h1>
        <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-muted-foreground">{error}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/dashboard/history">
              <ArrowLeft className="size-4" />
              Back to history
            </Link>
          </Button>
          <Button asChild>
            <Link to="/dashboard">Go to dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/60">
      <header className="frosted sticky top-0 z-50 w-full border-b">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Button variant="ghost" size="icon" asChild aria-label="Back to history" className="rounded-full">
                <Link to="/dashboard/history">
                   <ArrowLeft className="size-4" />
                </Link>
              </Button>
              <Separator orientation="vertical" className="hidden h-4 sm:block" />
              {parsedNotes && (
                <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground sm:flex">
                  <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
                  <ChevronRight className="size-3 text-border" />
                  <Link to="/dashboard/history" className="hover:text-foreground">History</Link>
                  <ChevronRight className="size-3 text-border" />
                  <span className="max-w-[34ch] truncate font-medium text-foreground">{parsedNotes.title}</span>
                </nav>
              )}
              {parsedNotes && (
                <span className="truncate text-[14px] font-semibold sm:hidden">{parsedNotes.title}</span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button variant="outline" size="sm" onClick={exportToPdf} aria-label="Export as PDF">
                <Download />
                <span className="hidden sm:inline">PDF</span>
              </Button>
              <Button variant="outline" size="sm" onClick={exportToWord} aria-label="Export as Word">
                <Download />
                <span className="hidden sm:inline">Word</span>
              </Button>
              {/* --- MODIFIED: Added share dialog --- */}
              <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" aria-label="Share via email">
                    <Mail />
                    <span className="hidden sm:inline">Share</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[440px]">
                  <DialogHeader>
                    <DialogTitle>Share these notes</DialogTitle>
                    <DialogDescription>
                      Send “{parsedNotes?.title}” to someone by email.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2 py-2">
                    <Label htmlFor="email">Recipient email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="recipient@example.com"
                    />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsShareDialogOpen(false)} disabled={isSending}>
                      Cancel
                    </Button>
                    <Button onClick={handleShare} disabled={isSending}>
                      {isSending ? <Loader2 className="animate-spin" /> : <Mail />}
                      {isSending ? "Sending…" : "Send notes"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {parsedNotes && meeting && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid h-11 w-full max-w-lg grid-cols-3 rounded-full p-1">
                <TabsTrigger value="summary">
                <FileText className="size-4" />
                  <span className="hidden sm:inline">Summary &amp; Notes</span>
                  <span className="sm:hidden">Notes</span>
                </TabsTrigger>
                <TabsTrigger value="transcript">
                <MessageSquare className="size-4" />
                  <span className="hidden sm:inline">Full Transcript</span>
                  <span className="sm:hidden">Transcript</span>
                </TabsTrigger>
                <TabsTrigger value="chat">
                  <Sparkles className="size-4" />
                  Ask AI
                </TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="space-y-5">
                <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Wand2 className="size-4" />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold tracking-[-0.01em]">Need a different shape?</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                        Ask the AI to make the notes shorter, more detailed, or focused on what matters.
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setIsRewriteOpen(true)} className="shrink-0">
                    <Wand2 />
                    Rewrite notes
                  </Button>
                </div>
                <div className="space-y-5">
                    <MeetingSummary meeting={parsedNotes} />
                </div>
            </TabsContent>

            <TabsContent value="transcript" className="space-y-5">
              <ChapterTimeline
                meetingId={id}
                hasTimestamps={hasTimestamps}
                onJump={jumpToMoment}
              />
              {meeting.original_language && !meeting.original_language.startsWith('en') && meeting.transcript_en ? (
                <Tabs value={transcriptLangTab} onValueChange={setTranscriptLangTab} className="space-y-4">
                  <TabsList className="w-fit">
                    <TabsTrigger value="original">Original ({meeting.original_language})</TabsTrigger>
                    <TabsTrigger value="translated">English translation</TabsTrigger>
                  </TabsList>
                  <TabsContent value="original">
                    <TranscriptViewer
                      transcript={transcriptSegments}
                      hasTimestamps={hasTimestamps}
                      jumpToSeconds={jumpToSeconds}
                      jumpKey={jumpKey}
                    />
                  </TabsContent>
                  <TabsContent value="translated">
                    <TranscriptViewer
                      transcript={translatedTranscript}
                      noTimestampsMessage="Timestamps are available on the Original tab."
                    />
                  </TabsContent>
                </Tabs>
              ) : (
                <TranscriptViewer
                  transcript={transcriptSegments}
                  hasTimestamps={hasTimestamps}
                  jumpToSeconds={jumpToSeconds}
                  jumpKey={jumpKey}
                />
              )}
            </TabsContent>

            <TabsContent value="chat" forceMount className="data-[state=inactive]:hidden">
              <MeetingChat
                meetingId={id}
                apiBaseUrl={import.meta.env.VITE_API_URL}
                getAuthToken={() => localStorage.getItem("token")}
                initialMessages={chatMessages}
                onTimestampClick={handleTimestampClick}
                onClearHistory={handleClearChat}
                hasTimestamps={hasTimestamps}
              />
            </TabsContent>
            </Tabs>
        )}
      </main>

      <NotesRewriteDialog
        meetingId={id}
        open={isRewriteOpen}
        onOpenChange={setIsRewriteOpen}
        onApplied={handleNotesApplied}
      />
    </div>
  );
}