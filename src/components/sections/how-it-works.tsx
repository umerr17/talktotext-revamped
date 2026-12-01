import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowRight, AudioLines, FileAudio, Sparkles, UploadCloud } from "lucide-react"

const steps = [
  {
    number: "01",
    icon: UploadCloud,
    title: "Upload the recording",
    body: "Drop in audio or video from any meeting, interview, or call. Choose how detailed you want the notes and what language they should be written in.",
    meta: "MP3 · WAV · M4A · MP4 · MOV · WEBM",
  },
  {
    number: "02",
    icon: AudioLines,
    title: "Let it listen",
    body: "The recording is transcribed with time-stamped lines and speaker labels, then analysed for the summary, decisions, and action items that matter.",
    meta: "Transcription · Summary · Decisions · Next steps",
  },
  {
    number: "03",
    icon: Sparkles,
    title: "Review and share",
    body: "Read the notes, ask follow-up questions with cited answers, jump to any moment in the timeline, or export to PDF, Word, or email.",
    meta: "Ask AI · Chapters · PDF · Word · Email",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-muted/70 px-4 py-24 sm:px-6 sm:py-32">
      <div className="container-page">
        <div className="max-w-3xl">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
            From recording to notes in three steps.
          </h2>
          <p className="lead mt-5">
            No setup, no new meeting habits. Bring the recording you already have and leave with
            notes you can act on.
          </p>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.number}
              className="relative flex flex-col rounded-2xl border border-border bg-card p-7 shadow-[var(--shadow-soft)] sm:p-8"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <step.icon className="size-5" />
                </div>
                <span className="font-mono text-[13px] font-medium tracking-[0.08em] text-muted-foreground">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.03em]">{step.title}</h3>
              <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-muted-foreground">
                {step.body}
              </p>
              <p className="mt-6 border-t pt-4 text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                {step.meta}
              </p>
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-6 top-1/2 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-[var(--shadow-soft)] md:flex"
                >
                  <ArrowRight className="size-4" />
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
              <FileAudio className="size-5" />
            </div>
            <div>
              <p className="font-semibold tracking-[-0.02em]">Already have a backlog of recordings?</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Upload several files at once. Each one is processed independently and appears in
                your history when it’s ready.
              </p>
            </div>
          </div>
          <Button variant="outline" asChild className="shrink-0">
            <Link to="/signup">
              Create an account
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
