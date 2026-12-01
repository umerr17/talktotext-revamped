import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Product Manager",
    company: "TechCorp",
    content:
      "TalkToText Pro has changed how our team handles meeting documentation. What used to take me two hours now takes ten minutes.",
    rating: 5,
    initials: "SC",
  },
  {
    name: "Michael Rodriguez",
    role: "CEO",
    company: "StartupXYZ",
    content:
      "The AI-generated action items are remarkably accurate. Our team follows through on decisions far more consistently now.",
    rating: 5,
    initials: "MR",
  },
  {
    name: "Emily Johnson",
    role: "Operations Director",
    company: "Global Inc",
    content:
      "Finally, a tool that understands context and creates meaningful summaries. The export features are exactly what we needed.",
    rating: 5,
    initials: "EJ",
  },
  {
    name: "David Park",
    role: "Team Lead",
    company: "DevStudio",
    content:
      "The transcription accuracy is excellent, even with technical jargon. It has become an essential part of our workflow.",
    rating: 5,
    initials: "DP",
  },
  {
    name: "Lisa Thompson",
    role: "HR Manager",
    company: "PeopleFirst",
    content:
      "The structured format makes sharing with stakeholders effortless. Notes are consistent, readable, and easy to act on.",
    rating: 5,
    initials: "LT",
  },
  {
    name: "James Wilson",
    role: "Consultant",
    company: "Advisory Group",
    content:
      "Client meetings are now properly documented and actionable. Being able to ask the recording a follow-up question is genuinely useful.",
    rating: 5,
    initials: "JW",
  },
]

const tints = [
  "bg-[#e8f1ff] text-[#0b5fbe] dark:bg-[#0f2a44] dark:text-[#7cb8ff]",
  "bg-[#e9f7ee] text-[#1c6b35] dark:bg-[#102a1a] dark:text-[#6fd28a]",
  "bg-[#fff1e6] text-[#9a4b08] dark:bg-[#33200f] dark:text-[#ffb340]",
  "bg-[#fdeef1] text-[#a3152f] dark:bg-[#341219] dark:text-[#ff8fa3]",
  "bg-[#f0edff] text-[#4b3aa8] dark:bg-[#1f1b3a] dark:text-[#b3a6ff]",
  "bg-[#eef1f4] text-[#45505c] dark:bg-[#202429] dark:text-[#9aa4af]",
]

export function Testimonials() {
  return (
    <section id="stories" className="px-4 py-24 sm:px-6 sm:py-32">
      <div className="container-page">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Stories</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Clearer meetings. Calmer follow-ups.
            </h2>
            <p className="lead mt-5">
              What people say after they stop taking notes by hand.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-0.5 text-foreground" aria-hidden="true">
              {[...Array(5)].map((_, index) => (
                <Star key={index} className="size-3.5 fill-current" />
              ))}
            </span>
            Rated 5.0 by the teams below
          </div>
        </div>

        <div className="mt-12 columns-1 gap-4 space-y-4 md:columns-2 lg:columns-3">
          {testimonials.map((testimonial, index) => (
            <figure
              key={testimonial.name}
              className="lift break-inside-avoid rounded-2xl border border-border bg-muted/60 p-7"
            >
              <div className="flex items-center gap-0.5" aria-label={`${testimonial.rating} out of 5 stars`}>
                {[...Array(testimonial.rating)].map((_, starIndex) => (
                  <Star key={starIndex} className="size-3.5 fill-foreground text-foreground" />
                ))}
              </div>
              <blockquote className="mt-4 text-[17px] font-medium leading-snug tracking-[-0.02em]">
                “{testimonial.content}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span
                  className={`flex size-9 items-center justify-center rounded-full text-[12px] font-semibold ${tints[index % tints.length]}`}
                  aria-hidden="true"
                >
                  {testimonial.initials}
                </span>
                <div className="text-[14px] leading-tight">
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="mt-0.5 text-muted-foreground">
                    {testimonial.role}, {testimonial.company}
                  </div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
