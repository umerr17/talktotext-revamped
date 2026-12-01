import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, FileAudio, ListChecks, Sparkles, Check, Clock3 } from "lucide-react"
import { motion } from "framer-motion"

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
})

/** A static product preview. Presentation only — no data is fetched here. */
function ProductDisplay() {
  return (
    <div className="relative mx-auto mt-14 max-w-5xl sm:mt-20">
      <div className="rounded-[1.75rem] border border-black/[0.04] bg-muted p-2.5 sm:rounded-[2.25rem] sm:p-4 dark:border-white/[0.06]">
        <div className="overflow-hidden rounded-[1.35rem] border border-border bg-card shadow-[var(--shadow-lift)] sm:rounded-[1.75rem]">
          {/* title bar */}
          <div className="flex items-center gap-2 border-b px-4 py-3 sm:px-5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span className="mx-auto hidden items-center gap-2 text-[13px] text-muted-foreground sm:flex">
              <FileAudio className="size-3.5" />
              product-strategy-q1.mp3
            </span>
            <span className="ml-auto flex items-center gap-1.5 text-[12px] font-medium text-success sm:ml-0">
              <span className="size-1.5 rounded-full bg-success" />
              Ready in 2m 14s
            </span>
          </div>

          <div className="grid text-left md:grid-cols-[1.6fr_1fr]">
            <div className="p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="soft">Product strategy</Badge>
                <span className="text-[13px] text-muted-foreground">Mar 12 · 42 min</span>
              </div>
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.035em] sm:text-[1.75rem]">
                Q1 product strategy review
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                The team aligned on shipping the analytics dashboard next sprint and moving the
                mobile redesign to Q2, based on beta feedback and engineering capacity.
              </p>

              <div className="mt-6 space-y-3">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Decisions
                </p>
                {["Ship analytics before the mobile redesign", "Hold Q2 scope until beta data lands"].map(
                  (decision) => (
                    <div key={decision} className="flex items-start gap-2.5 text-sm">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                      {decision}
                    </div>
                  ),
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="text-muted-foreground">
                  <Clock3 /> 14 chapters
                </Badge>
                <Badge variant="outline" className="text-muted-foreground">
                  <Sparkles /> Cited answers
                </Badge>
              </div>
            </div>

            <div className="space-y-3 border-t bg-muted/50 p-5 sm:p-6 md:border-l md:border-t-0">
              <div className="rounded-xl border bg-card p-4">
                <div className="flex items-center gap-2 text-[14px] font-semibold">
                  <ListChecks className="size-4 text-primary" />
                  Action items
                </div>
                <ul className="mt-3 space-y-2.5 text-[14px] text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 size-4 shrink-0 rounded-[5px] border border-input" />
                    Finalize dashboard scope
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 size-4 shrink-0 rounded-[5px] border border-input" />
                    Share beta report with design
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border bg-card p-4">
                <div className="flex items-center gap-2 text-[14px] font-semibold">
                  <Sparkles className="size-4 text-primary" />
                  Ask this recording
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                  “What did we decide about the mobile redesign?”
                </p>
                <div className="mt-2.5 rounded-lg bg-muted px-2.5 py-2 text-[13px] leading-relaxed text-foreground/80">
                  It moves to Q2. The team cited capacity and beta feedback
                  <span className="ml-1 font-mono text-[12px] text-primary">[18:42]</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section className="px-4 pb-16 pt-14 text-center sm:px-6 sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-4xl">
        <motion.div {...rise(0)}>
          <Badge
            variant="outline"
            className="max-w-full gap-2 whitespace-normal rounded-full border-border bg-card px-3 py-1 text-center text-[13px] font-medium text-muted-foreground shadow-[var(--shadow-soft)] sm:whitespace-nowrap"
          >
            <span className="size-1.5 rounded-full bg-primary" />
            AI meeting notes for people who take meetings seriously
          </Badge>
        </motion.div>

        <motion.h1
          {...rise(0.06)}
          className="mt-6 text-balance text-[3.1rem] font-semibold leading-[1.01] tracking-[-0.055em] sm:text-7xl lg:text-[5.4rem]"
        >
          Every meeting,
          <br className="hidden sm:block" /> clearly noted.
        </motion.h1>

        <motion.p
          {...rise(0.12)}
          className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-[1.4rem] sm:leading-snug"
        >
          Upload a recording. Get a structured summary, decisions, and action items — ready to
          review, ask questions about, and share.
        </motion.p>

        <motion.div
          {...rise(0.18)}
          className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4"
        >
          <Button size="lg" asChild>
            <Link to="/signup">Start for free</Link>
          </Button>
          <Link
            to="/#how-it-works"
            className="group inline-flex items-center gap-1 text-[17px] font-medium text-primary hover:underline"
          >
            See how it works
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <motion.p {...rise(0.24)} className="mt-5 text-[14px] text-muted-foreground">
          Audio and video supported · No credit card required
        </motion.p>
      </div>

      <motion.div {...rise(0.32)}>
        <ProductDisplay />
      </motion.div>
    </section>
  )
}
