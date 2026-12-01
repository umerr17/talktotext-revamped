import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Brain,
  Users,
  Clock,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Target,
  Tag,
  Sparkles,
  Flag,
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface MeetingSummaryProps {
  meeting: {
    id: string
    title: string
    date: string
    duration: string
    participants: string[]
    summary: string
    keyPoints: string[]
    actionItems: Array<{
      id: string
      task: string
      assignee: string
      dueDate: string
      priority: "high" | "medium" | "low"
    }>
    decisions: string[]
    category: string
    sentiment: {
      overall: "positive" | "neutral" | "negative"
      insights: string[]
    }
  }
}

const sentimentStyles = {
  positive: "border-transparent bg-success/10 text-success",
  neutral: "border-transparent bg-warning/10 text-warning",
  negative: "border-transparent bg-destructive/10 text-destructive",
}

const priorityDot = {
  high: "bg-destructive",
  medium: "bg-warning",
  low: "bg-success",
}

function SectionHeading({
  icon: Icon,
  title,
  count,
}: {
  icon: React.ElementType
  title: string
  count?: number
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em]">
        <Icon className="size-4 text-primary" />
        {title}
      </h3>
      {typeof count === "number" && count > 0 && (
        <span className="text-[12px] font-medium tabular-nums text-muted-foreground">{count}</span>
      )}
    </div>
  )
}

function EmptyLine({ children }: { children: React.ReactNode }) {
  return <p className="text-[14px] leading-relaxed text-muted-foreground">{children}</p>
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </span>
      <span className="text-right text-[13px] font-medium">{children}</span>
    </div>
  )
}

export function MeetingSummary({ meeting }: MeetingSummaryProps) {
  const dateLabel = new Date(meeting.date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px]"
    >
      {/* Document */}
      <article className="overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-soft)]">
        <header className="border-b px-6 py-7 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft" className="gap-1.5">
              <Tag className="size-3" />
              {meeting.category || "General"}
            </Badge>
            <Badge className="border-transparent bg-success/10 text-success">
              <CheckCircle2 className="size-3" />
              Completed
            </Badge>
          </div>
          <h2 className="mt-4 text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.04em] sm:text-[2.1rem]">
            {meeting.title}
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              {dateLabel}
            </span>
            {meeting.duration && meeting.duration !== "N/A" && (
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" />
                {meeting.duration}
              </span>
            )}
            {meeting.participants.length > 0 && (
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5" />
                {meeting.participants.length} participants
              </span>
            )}
          </div>
        </header>

        <div className="space-y-8 px-6 py-7 sm:px-8 sm:py-8">
          <section aria-labelledby="executive-summary">
            <SectionHeading icon={Brain} title="Executive summary" />
            <div id="executive-summary" className="mt-3">
              {meeting.summary ? (
                <p className="text-[15px] leading-[1.75] text-foreground/90">{meeting.summary}</p>
              ) : (
                <EmptyLine>No executive summary was generated for this recording.</EmptyLine>
              )}
            </div>
          </section>

          <Separator />

          <section aria-labelledby="key-points">
            <SectionHeading icon={MessageSquare} title="Key discussion points" count={meeting.keyPoints.length} />
            <ul id="key-points" className="mt-4 space-y-3">
              {meeting.keyPoints.length > 0 ? (
                meeting.keyPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-3 text-[15px] leading-relaxed">
                    <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-primary/70" />
                    <span className="text-foreground/90">{point}</span>
                  </li>
                ))
              ) : (
                <EmptyLine>No discussion points were captured.</EmptyLine>
              )}
            </ul>
          </section>

          <Separator />

          <section aria-labelledby="decisions">
            <SectionHeading icon={CheckCircle2} title="Decisions made" count={meeting.decisions.length} />
            <ul id="decisions" className="mt-4 space-y-2.5">
              {meeting.decisions.length > 0 ? (
                meeting.decisions.map((decision, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 rounded-xl border bg-muted/30 px-3.5 py-3 text-[14px] leading-relaxed"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    <span className="text-foreground/90">{decision}</span>
                  </li>
                ))
              ) : (
                <EmptyLine>No decisions were recorded.</EmptyLine>
              )}
            </ul>
          </section>

          <Separator />

          <section aria-labelledby="action-items">
            <SectionHeading icon={Target} title="Action items" count={meeting.actionItems.length} />
            <div id="action-items" className="mt-4 space-y-2">
              {meeting.actionItems.length > 0 ? (
                meeting.actionItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 rounded-xl border bg-muted/25 px-3.5 py-3"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={cn("mt-[6px] size-2 shrink-0 rounded-full", priorityDot[item.priority])}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium leading-relaxed">{item.task}</p>
                        {(item.assignee !== "Unassigned" || item.dueDate !== "N/A") && (
                          <p className="mt-0.5 text-[13px] text-muted-foreground">
                            {item.assignee !== "Unassigned" ? item.assignee : "Unassigned"}
                            {item.dueDate !== "N/A" && ` · Due ${item.dueDate}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="shrink-0 capitalize text-[12px]">
                      {item.priority}
                    </Badge>
                  </div>
                ))
              ) : (
                <EmptyLine>No action items were captured.</EmptyLine>
              )}
            </div>
          </section>
        </div>
      </article>

      {/* Sidebar */}
      <aside className="space-y-4">
        <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)]">
          <h3 className="flex items-center gap-2 text-[14px] font-semibold">
            <Sparkles className="size-4 text-primary" />
            At a glance
          </h3>
          <div className="mt-3 divide-y">
            <DetailRow icon={Calendar} label="Date">
              {dateLabel}
            </DetailRow>
            <DetailRow icon={Clock} label="Duration">
              {meeting.duration && meeting.duration !== "N/A" ? meeting.duration : "Not available"}
            </DetailRow>
            <DetailRow icon={Users} label="Participants">
              {meeting.participants.length || "—"}
            </DetailRow>
            <DetailRow icon={Tag} label="Category">
              {meeting.category || "General"}
            </DetailRow>
            <DetailRow icon={Flag} label="Sentiment">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[12px] font-medium capitalize",
                  sentimentStyles[meeting.sentiment.overall],
                )}
              >
                {meeting.sentiment.overall}
              </span>
            </DetailRow>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)]">
          <h3 className="flex items-center gap-2 text-[14px] font-semibold">
            <Flag className="size-4 text-primary" />
            Sentiment
          </h3>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[13px] text-muted-foreground">Overall tone</span>
            <Badge className={cn("capitalize", sentimentStyles[meeting.sentiment.overall])}>
              {meeting.sentiment.overall}
            </Badge>
          </div>
          <div className="mt-3 border-t pt-3">
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Insights
            </h4>
            {meeting.sentiment.insights.length > 0 ? (
              <ul className="mt-2.5 space-y-2">
                {meeting.sentiment.insights.map((insight, index) => (
                  <li key={index} className="flex items-start gap-2 text-[13px] leading-relaxed text-muted-foreground">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-muted-foreground/60" />
                    {insight}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                No specific sentiment insights were captured for this recording.
              </p>
            )}
          </div>
        </div>

        {meeting.participants.length > 0 && (
          <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)]">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold">
              <Users className="size-4 text-primary" />
              Participants
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {meeting.participants.map((participant, index) => (
                <Badge key={index} variant="secondary" className="font-normal">
                  {participant}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </aside>
    </motion.div>
  )
}
