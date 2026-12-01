import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  AudioLines,
  ChevronRight,
  Download,
  ListTree,
  MessageSquareText,
  SlidersHorizontal,
  Sparkles,
  FileText,
  ChartNoAxesColumn,
  Lock,
} from "lucide-react"
import { cn } from "@/lib/utils"

const features = [
  {
    icon: AudioLines,
    label: "Transcription",
    title: "Every word, time-stamped.",
    description:
      "Upload audio or video and get a searchable transcript with time-stamped lines and speaker labels when the recording supports them.",
    span: "sm:col-span-2",
    feature: true,
  },
  {
    icon: FileText,
    label: "Structured notes",
    title: "Notes with a real shape.",
    description:
      "Executive summary, key discussion points, decisions, and action items — organised the way a good meeting write-up should be.",
    span: "",
  },
  {
    icon: MessageSquareText,
    label: "Ask AI",
    title: "Ask the recording anything.",
    description:
      "Follow up on a decision, find a quote, or draft a recap. Answers can cite the exact moment in the transcript.",
    span: "",
  },
  {
    icon: Download,
    label: "Export & share",
    title: "Take the notes anywhere.",
    description:
      "Export to PDF or Word, or send the notes straight to a colleague by email. Everything stays in a format you can use.",
    span: "",
  },
  {
    icon: SlidersHorizontal,
    label: "Your preferences",
    title: "Notes, your way.",
    description:
      "Set length, language, and focus before you upload. Not quite right? Rewrite the notes with a single instruction.",
    span: "",
  },
  {
    icon: ListTree,
    label: "Timeline",
    title: "Jump to the moment.",
    description:
      "Chapters break long recordings into recognisable sections. Search the transcript or tap a citation to go straight there.",
    span: "",
  },
  {
    icon: ChartNoAxesColumn,
    label: "Insights",
    title: "See your meeting rhythm.",
    description:
      "Your workspace tracks meetings processed, hours handled, activity by day, meeting types, and processing speed.",
    span: "",
  },
  {
    icon: Lock,
    label: "Your workspace",
    title: "Keep control of your data.",
    description:
      "Recordings live in your account. Export a meeting whenever you need it, or delete it permanently in a couple of clicks.",
    span: "",
  },
]

export function Features() {
  return (
    <>
      <section id="features" className="px-4 py-24 sm:px-6 sm:py-32">
        <div className="container-page">
          <div className="max-w-3xl">
            <p className="eyebrow">Features</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Everything you need to leave a meeting with clarity.
            </h2>
            <p className="lead mt-5">
              One place for the transcript, the summary, the decisions, and the follow-ups — so
              nothing important stays buried in a recording.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.label}
                className={cn(
                  "lift flex min-h-[260px] flex-col rounded-2xl border p-7 sm:p-8",
                  feature.feature
                    ? "border-transparent bg-[#0b0b0f] text-white dark:border-border dark:bg-card dark:text-card-foreground"
                    : "border-border bg-muted/60",
                  feature.span,
                )}
              >
                <div
                  className={cn(
                    "flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.13em]",
                    feature.feature ? "text-[#7cb8ff] dark:text-primary" : "text-primary",
                  )}
                >
                  <feature.icon className="size-4" />
                  {feature.label}
                </div>

                <div className="mt-auto">
                  <h3 className="mt-8 text-[1.35rem] font-semibold leading-tight tracking-[-0.03em] sm:text-2xl">
                    {feature.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-2.5 text-[15px] leading-relaxed",
                      feature.feature ? "text-white/75" : "text-muted-foreground",
                    )}
                  >
                    {feature.description}
                  </p>
                </div>

                {feature.feature && (
                  <div className="mt-7 space-y-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-4 dark:border-border dark:bg-muted/40">
                    <div className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-white/70 dark:bg-background dark:text-muted-foreground">
                        <Sparkles className="size-3.5" />
                      </span>
                      <span className="text-[13px] text-white/75">
                        Transcript · 00:14:32
                      </span>
                    </div>
                    <div className="flex items-end gap-1" aria-hidden="true">
                      {[9, 16, 12, 22, 18, 28, 14, 24, 10, 19, 26, 13, 21, 8, 17, 11, 23, 15, 27, 12, 20, 9, 16, 24].map(
                        (height, index) => (
                          <span
                            key={index}
                            className="w-1 rounded-full bg-white/25 dark:bg-primary/30"
                            style={{ height }}
                          />
                        ),
                      )}
                    </div>
                    <p className="text-[13px] leading-relaxed text-white/70 dark:text-muted-foreground">
                      “Let’s ship the analytics dashboard first and revisit mobile in Q2.”
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className="relative overflow-hidden bg-[#0b0b0f] px-4 py-24 text-center text-white sm:px-6 sm:py-32">
        <div className="pointer-events-none absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.04] blur-3xl" />
        <div className="relative mx-auto max-w-3xl">
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/60">
            Ready when your next meeting is
          </p>
          <h2 className="mt-4 text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.045em] sm:text-6xl">
            Better notes. Less after-meeting work.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">
            Start with a recording. Leave with a summary, decisions, action items, and a transcript
            you can search.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Button size="lg" asChild className="bg-white text-black hover:bg-white/90">
              <Link to="/signup">Get started free</Link>
            </Button>
            <Link
              to="/#pricing"
              className="group inline-flex items-center gap-1 text-[17px] font-medium text-[#7cb8ff] hover:underline"
            >
              View pricing
              <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
