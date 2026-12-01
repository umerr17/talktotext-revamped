import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import { APP_NAME, SUPPORT_EMAIL } from "@/config"
import { Logo } from "@/components/logo"

const groups = [
  {
    title: "Product",
    links: [
      { name: "How it works", to: "/#how-it-works" },
      { name: "Features", to: "/#features" },
      { name: "Pricing", to: "/#pricing" },
      { name: "Stories", to: "/#stories" },
    ],
  },
  {
    title: "Account",
    links: [
      { name: "Sign in", to: "/login" },
      { name: "Get started", to: "/signup" },
      { name: "Dashboard", to: "/dashboard" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { name: "Upload a recording", to: "/dashboard/upload" },
      { name: "Meeting history", to: "/dashboard/history" },
      { name: "Profile", to: "/profile" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t bg-muted/60 px-4 sm:px-6">
      <div className="container-page">
        <div className="flex flex-col gap-8 border-b py-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md">
            <Logo />
            <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
              {APP_NAME} turns meeting recordings into structured notes with transcription,
              summaries, decisions, and action items — all in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/signup"
              className="inline-flex h-10 items-center rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90"
            >
              Get started free
            </Link>
            <Link
              to="/login"
              className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-accent"
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 py-10 sm:grid-cols-4">
          {groups.map((group) => (
            <div key={group.title}>
              <h4 className="text-[13px] font-semibold text-foreground">{group.title}</h4>
              <ul className="mt-3 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.to}
                      className="text-[13px] text-muted-foreground transition-colors hover:text-foreground hover:underline"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="text-[13px] font-semibold text-foreground">Support</h4>
            <ul className="mt-3 space-y-2.5">
              <li>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex items-center gap-1 text-[13px] text-muted-foreground transition-colors hover:text-foreground hover:underline"
                >
                  Contact us
                  <ArrowUpRight className="size-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t py-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            Copyright © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>
          <p>Transcription, notes, and follow-ups in one calm workspace.</p>
        </div>
      </div>
    </footer>
  )
}
