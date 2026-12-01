import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FileText, Search, Play, Pause, SkipBack, SkipForward, Volume2, X } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export interface TranscriptSegment {
  id: string
  speaker: string
  timestamp: string
  text: string
  confidence?: number
  startSeconds?: number
}

interface TranscriptViewerProps {
  transcript: TranscriptSegment[]
  audioUrl?: string
  hasTimestamps?: boolean
  /** When this key changes, scroll to the segment closest to jumpToSeconds. */
  jumpToSeconds?: number | null
  jumpKey?: number
  /** Shown above the transcript when hasTimestamps is false. */
  noTimestampsMessage?: string
}

export function TranscriptViewer({
  transcript,
  audioUrl,
  hasTimestamps = false,
  jumpToSeconds = null,
  jumpKey = 0,
  noTimestampsMessage = "Line-by-line timestamps aren't available for this recording. Re-upload it to add them.",
}: TranscriptViewerProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState("00:00:00")
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  const segmentRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const highlightTimeoutRef = useRef<number | null>(null)

  const filteredTranscript = transcript.filter(
    (segment) =>
      segment.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      segment.speaker.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const speakerLabels = new Set(
    transcript.map((segment) => segment.speaker).filter((speaker) => Boolean(speaker)),
  )
  const showSpeakers = speakerLabels.size > 1

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.95) return "bg-success"
    if (confidence >= 0.9) return "bg-warning"
    return "bg-destructive"
  }

  const highlightSegment = (segmentId: string) => {
    setHighlightedId(segmentId)
    if (highlightTimeoutRef.current) window.clearTimeout(highlightTimeoutRef.current)
    highlightTimeoutRef.current = window.setTimeout(() => setHighlightedId(null), 2600)
  }

  useEffect(() => {
    if (jumpToSeconds === null || jumpToSeconds === undefined) return

    if (searchTerm) setSearchTerm("")

    const timedSegments = transcript.filter((segment) => typeof segment.startSeconds === "number")
    if (timedSegments.length === 0) return

    let closest = timedSegments[0]
    let closestDiff = Math.abs((closest.startSeconds ?? 0) - jumpToSeconds)

    for (const segment of timedSegments.slice(1)) {
      const diff = Math.abs((segment.startSeconds ?? 0) - jumpToSeconds)
      if (diff < closestDiff) {
        closest = segment
        closestDiff = diff
      }
    }

    // Wait briefly so clearing the search has restored every row before scrolling.
    const timeout = window.setTimeout(() => {
      const element = segmentRefs.current[closest.id]
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" })
        highlightSegment(closest.id)
      }
    }, 50)

    return () => window.clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpKey, jumpToSeconds])

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) window.clearTimeout(highlightTimeoutRef.current)
    }
  }, [])

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
  }

  const jumpToTimestamp = (segment: TranscriptSegment) => {
    setCurrentTime(segment.timestamp)
    highlightSegment(segment.id)
    segmentRefs.current[segment.id]?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const renderHighlightedText = (text: string) => {
    const query = searchTerm.trim()
    if (!query) return text

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return text.split(new RegExp(`(${escaped})`, "gi")).map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={index} className="rounded bg-primary/20 px-0.5 text-foreground">
          {part}
        </mark>
      ) : (
        part
      ),
    )
  }

  return (
    <div className="space-y-5">
      {/* Audio Player */}
      {audioUrl && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]"
        >
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <Volume2 className="size-4 text-primary" />
            Audio playback
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" aria-label="Previous segment">
                <SkipBack className="size-4" />
              </Button>
              <Button onClick={handlePlayPause} size="icon" aria-label={isPlaying ? "Pause" : "Play"}>
                {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
              </Button>
              <Button variant="outline" size="icon" aria-label="Next segment">
                <SkipForward className="size-4" />
              </Button>
            </div>
            <div className="font-mono text-[13px] tabular-nums text-muted-foreground">{currentTime} / 45:32</div>
          </div>
        </motion.div>
      )}

      {/* Transcript */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.06 }}
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]"
      >
        <header className="flex flex-col gap-4 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em]">
              <FileText className="size-4 text-primary" />
              Full transcript
            </h2>
            <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
              {hasTimestamps
                ? "Line-by-line timestamps. Search it, or jump from a chat citation."
                : "AI-generated transcript of the recording."}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search transcript…"
              aria-label="Search transcript"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-9 rounded-full pl-9 pr-9 text-[14px]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </header>

        <div className="px-3 py-3 sm:px-4">
          {!hasTimestamps && (
            <div className="mb-3 rounded-xl border bg-muted/40 px-3.5 py-2.5 text-[13px] leading-relaxed text-muted-foreground">
              {noTimestampsMessage}
            </div>
          )}

          {filteredTranscript.length > 0 ? (
            <div className="max-h-[600px] overflow-y-auto pr-1">
              <div className="divide-y divide-border/60">
                {filteredTranscript.map((segment) => {
                  const lowConfidence =
                    typeof segment.confidence === "number" &&
                    segment.confidence > 0 &&
                    segment.confidence < 0.9

                  return (
                    <div
                      key={segment.id}
                      ref={(element) => {
                        segmentRefs.current[segment.id] = element
                      }}
                      className={cn(
                        "group flex scroll-mt-6 gap-3 rounded-xl px-2.5 py-3.5 transition-colors sm:px-3",
                        highlightedId === segment.id
                          ? "bg-primary/[0.06] ring-1 ring-inset ring-primary/25"
                          : "hover:bg-muted/40",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => jumpToTimestamp(segment)}
                        title={`Jump to ${segment.timestamp}`}
                        aria-label={`Jump to ${segment.timestamp}`}
                        className="mt-0.5 w-14 shrink-0 self-start rounded-md py-0.5 text-left font-mono text-[12px] tabular-nums text-primary/80 transition-colors hover:bg-primary/10 hover:text-primary sm:w-16"
                      >
                        {segment.timestamp}
                      </button>

                      <div className="min-w-0 flex-1">
                        {showSpeakers && segment.speaker && (
                          <span className="mb-1 inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[12px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                            {segment.speaker}
                          </span>
                        )}
                        <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
                          {renderHighlightedText(segment.text)}
                        </p>
                      </div>

                      {lowConfidence && (
                        <span
                          className={cn(
                            "mt-2 size-1.5 shrink-0 rounded-full",
                            getConfidenceColor(segment.confidence as number),
                          )}
                          title={`Low confidence: ${((segment.confidence as number) * 100).toFixed(0)}%`}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center px-4 py-14 text-center">
              <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <FileText className="size-5" />
              </div>
              <h3 className="text-[15px] font-semibold">
                {searchTerm ? "No matching lines" : "Transcript unavailable"}
              </h3>
              <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
                {searchTerm
                  ? "Try a different word, or clear the search to see the whole transcript."
                  : "This recording doesn't have a transcript yet."}
              </p>
              {searchTerm && (
                <Button variant="outline" size="sm" className="mt-4" onClick={() => setSearchTerm("")}>
                  Clear search
                </Button>
              )}
            </div>
          )}
        </div>
      </motion.section>
    </div>
  )
}
