import type React from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, Check, Sparkles, Clock3 } from "lucide-react"
import { Logo } from "@/components/logo"
import { SUPPORT_EMAIL } from "@/config"

interface AuthShellProps {
  children: React.ReactNode
  backHref?: string
  backLabel?: string
}

/**
 * Shared layout for every account screen. On desktop it pairs a quiet brand
 * panel with the form; on mobile the form takes the full width.
 */
export function AuthShell({ children, backHref = "/", backLabel = "Back to home" }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[1.02fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-[#0b0b0f] p-12 text-white lg:flex lg:flex-col xl:p-16">
        <div className="pointer-events-none absolute -left-32 -top-32 size-[560px] rounded-full bg-white/[0.035] blur-2xl" />

        <div className="relative">
          <Logo inverted />
        </div>

        <div className="relative mt-auto max-w-md">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/60">
            AI meeting notes
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.045em] xl:text-[2.9rem]">
            Meetings end.
            <br />
            The notes don’t have to wait.
          </h1>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/70">
            Upload a recording and get a structured summary, decisions, action items, and a
            searchable transcript.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/60">
                <Sparkles className="size-3.5 text-[#7cb8ff]" />
                Executive summary
              </span>
              <span className="flex items-center gap-1 text-[12px] text-white/55">
                <Clock3 className="size-3" />
                2m 14s
              </span>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-white/75">
              The team aligned on shipping analytics next sprint and moving the mobile redesign to
              Q2 based on beta feedback.
            </p>
            <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
              {["Ship analytics first", "Revisit mobile in Q2"].map((item) => (
                <div key={item} className="flex items-center gap-2 text-[14px] text-white/70">
                  <span className="flex size-4 items-center justify-center rounded-full bg-[#30d158]/20 text-[#30d158]">
                    <Check className="size-2.5" strokeWidth={3} />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>

          <ul className="mt-8 grid gap-2.5 text-[14px] text-white/65">
            {[
              "Time-stamped transcription with speaker labels",
              "Summaries, decisions, and action items",
              "Ask questions and jump to cited moments",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="size-3.5 shrink-0 text-white/55" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative mt-auto pt-12 text-[12px] text-white/55">
          © {new Date().getFullYear()} TalkToText Pro
        </p>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between px-5 sm:px-8">
          <Link
            to={backHref}
            className="group inline-flex items-center gap-1 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
            {backLabel}
          </Link>
          <div className="lg:hidden">
            <Logo />
          </div>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="hidden text-[14px] text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            Need help?
          </a>
          <span className="hidden w-16 sm:block lg:hidden" aria-hidden="true" />
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
          <div className="w-full max-w-[420px]">{children}</div>
        </main>

        <div className="px-5 pb-8 text-center text-[13px] text-muted-foreground sm:px-8">
          Notes, transcripts, and recordings stay in your workspace.
        </div>
      </div>
    </div>
  )
}
