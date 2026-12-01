import { Link } from "react-router-dom"
import { ArrowRight, History, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UploadZone } from "@/components/dashboard/upload-zone"
import { MeetingHistory } from "@/components/dashboard/meeting-history"
import { MesmerizingStats } from "@/components/dashboard/mesmerizing-stats"
import { MesmerizingCharts } from "@/components/dashboard/mesmerizing-charts"
import { useUser } from "@/context/user-provider"
import { usePageTitle } from "@/hooks/use-page-title"

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export default function DashboardPage() {
  usePageTitle("Dashboard")
  const { user } = useUser()

  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {today}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-[2.75rem] sm:leading-[1.05]">
            {greeting()}
            {user?.first_name ? `, ${user.first_name}` : ""}.
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Upload a recording to turn it into a summary, decisions, and action items — or pick up
            where you left off below.
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <Button variant="outline" size="lg" asChild className="flex-1 sm:flex-none">
            <Link to="/dashboard/history">
              <History />
              History
            </Link>
          </Button>
          <Button size="lg" asChild className="flex-1 sm:flex-none">
            <Link to="/dashboard/upload">
              <Plus />
              New recording
            </Link>
          </Button>
        </div>
      </header>

      <MesmerizingStats />

      <section className="space-y-4" aria-labelledby="quick-upload-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="quick-upload-heading" className="text-xl font-semibold tracking-[-0.03em]">
              Quick upload
            </h2>
            <p className="mt-0.5 text-[14px] text-muted-foreground">
              Drop a recording here to start. Processing tasks appear as they run.
            </p>
          </div>
          <Link
            to="/dashboard/upload"
            className="group hidden items-center gap-1 text-[14px] font-medium text-primary hover:underline sm:flex"
          >
            Open full upload
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <UploadZone />
      </section>

      <section className="space-y-4">
        <MeetingHistory />
      </section>

      <section className="space-y-4" aria-labelledby="insights-heading">
        <div>
          <h2 id="insights-heading" className="text-xl font-semibold tracking-[-0.03em]">
            Workspace insights
          </h2>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            A quiet view of how your meeting workload is trending.
          </p>
        </div>
        <MesmerizingCharts />
      </section>
    </div>
  )
}
