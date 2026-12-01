import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/logo"
import { usePageTitle } from "@/hooks/use-page-title"

export default function NotFoundPage() {
  usePageTitle("Page not found")
  return (
    <div className="flex min-h-screen flex-col bg-muted/60">
      <header className="flex h-16 items-center justify-center px-6">
        <Logo />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <span className="font-mono text-[13px] font-medium uppercase tracking-[0.22em] text-primary">
          404
        </span>
        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">
          This page has moved.
        </h1>
        <p className="mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-lg">
          The link may be broken, or the page may have been removed. Your meetings are still right
          where you left them.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <Button asChild size="lg">
            <Link to="/">Back to home</Link>
          </Button>
          <Button variant="outline" asChild size="lg">
            <Link to="/dashboard">Go to dashboard</Link>
          </Button>
        </div>

        <p className="mt-7 text-[13px] text-muted-foreground">
          Looking for a recording?{" "}
          <Link to="/dashboard/history" className="font-medium text-primary hover:underline">
            Open your history
          </Link>
          .
        </p>
      </main>
    </div>
  )
}
