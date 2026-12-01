import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Check, ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"
import { SUPPORT_EMAIL } from "@/config"
import { cn } from "@/lib/utils"

const plans = [
  {
    name: "Starter",
    description: "For individuals who want meeting notes handled.",
    price: "$9",
    period: "month",
    yearlyPrice: "$90",
    features: [
      "Audio & video transcription",
      "Structured notes: summary, decisions, action items",
      "PDF & Word export",
      "Meeting history and search",
      "Email support",
    ],
    cta: "Get started",
    popular: false,
  },
  {
    name: "Professional",
    description: "For people who live in meetings and follow-ups.",
    price: "$29",
    period: "month",
    yearlyPrice: "$290",
    features: [
      "Everything in Starter",
      "Chapters and timeline navigation",
      "Ask AI with timestamp citations",
      "Rewrite notes with one instruction",
      "Transcript translation tabs",
      "Priority support",
    ],
    cta: "Get started",
    popular: true,
  },
  {
    name: "Enterprise",
    description: "For organizations with volume, workflow, or support needs.",
    price: "Custom",
    period: "",
    yearlyPrice: null,
    features: [
      "Everything in Professional",
      "A plan sized to your recording volume",
      "Onboarding for your team",
      "Direct support from the team",
    ],
    cta: "Contact us",
    popular: false,
  },
]

const faqs = [
  {
    q: "How do I get started?",
    a: "Create an account and upload your first recording. No credit card is required to try the product.",
  },
  {
    q: "What file types can I upload?",
    a: "Audio (MP3, WAV, M4A) and video (MP4, MOV, WEBM) files up to 1GB are supported. Video audio is extracted automatically.",
  },
  {
    q: "Can I change how the notes are written?",
    a: "Yes. Choose short, medium, or long notes, pick the language, and add a focus before uploading. You can also rewrite any set of notes later with a single instruction.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes. Email us and we’ll help you move to the plan that fits. Your existing meetings stay in your workspace.",
  },
  {
    q: "What happens to my recordings?",
    a: "Your recordings and notes live in your workspace. You can export a meeting at any time, or delete it permanently from your history.",
  },
]

export function Pricing() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly")

  return (
    <section id="pricing" className="bg-muted/70 px-4 py-24 sm:px-6 sm:py-32">
      <div className="container-page">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Pricing</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Simple pricing. Serious notes.
            </h2>
            <p className="lead mt-5">
              Start free, then choose the plan that fits your meeting load. No credit card required
              to get started.
            </p>
          </div>

          <div
            className="inline-flex w-fit items-center rounded-full border border-border bg-card p-1"
            role="group"
            aria-label="Billing period"
          >
            {(["monthly", "yearly"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setBilling(option)}
                aria-pressed={billing === option}
                className={cn(
                  "rounded-full px-4 py-1.5 text-[14px] font-medium capitalize transition-colors",
                  billing === option
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option}
                {option === "yearly" && (
                  <span className="ml-1.5 text-[12px] opacity-60">−17%</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {plans.map((plan) => {
            const showYearly = billing === "yearly" && plan.yearlyPrice
            return (
              <div
                key={plan.name}
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-card p-7 shadow-[var(--shadow-soft)] sm:p-8",
                  plan.popular ? "border-foreground/20 ring-1 ring-foreground/10" : "border-border",
                )}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-7 rounded-full bg-primary px-3 py-1 text-[12px] font-semibold text-primary-foreground">
                    Most popular
                  </span>
                )}

                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold tracking-[-0.03em]">{plan.name}</h3>
                </div>
                <p className="mt-1.5 min-h-[42px] text-[14px] leading-relaxed text-muted-foreground">
                  {plan.description}
                </p>

                <div className="mt-7 flex items-baseline gap-1.5">
                  <span className="text-[2.75rem] font-semibold tracking-[-0.045em]">
                    {showYearly ? plan.yearlyPrice : plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-[14px] text-muted-foreground">
                      / {showYearly ? "year" : plan.period}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 h-5 text-[13px] text-muted-foreground">
                  {plan.yearlyPrice
                    ? showYearly
                      ? `${plan.price} per month, billed yearly`
                      : `${plan.yearlyPrice} per year, save 17%`
                    : "Tailored to your organization"}
                </p>

                <Button
                  className="mt-7 w-full"
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                  asChild
                >
                  {plan.name === "Enterprise" ? (
                    <a href={`mailto:${SUPPORT_EMAIL}?subject=Enterprise%20plan`}>{plan.cta}</a>
                  ) : (
                    <Link to="/signup">{plan.cta}</Link>
                  )}
                </Button>

                <ul className="mt-8 space-y-3 border-t pt-7">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[14px] leading-snug">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2.5} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        {/* FAQ */}
        <div className="mt-24 grid gap-10 border-t pt-16 sm:mt-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h3 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Questions, answered.
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Still unsure? We’re happy to help before you commit.
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="group mt-6 inline-flex items-center gap-1 text-[15px] font-medium text-primary hover:underline"
            >
              Contact support
              <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>

          <div className="divide-y border-y">
            {faqs.map((item) => (
              <details key={item.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold tracking-[-0.01em]">
                  {item.q}
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
