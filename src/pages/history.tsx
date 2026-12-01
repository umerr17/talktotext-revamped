import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import { MeetingHistory } from "@/components/dashboard/meeting-history"
import { Button } from "@/components/ui/button"
import { usePageTitle } from "@/hooks/use-page-title"

export default function HistoryPage() {
  usePageTitle("Meeting history")
  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            History
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-[2.75rem] sm:leading-[1.05]">
            Every meeting, in one place.
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Open any recording to read its notes, search the transcript, ask a question, or export
            it.
          </p>
        </div>
        <Button size="lg" asChild className="w-full sm:w-auto">
          <Link to="/dashboard/upload">
            <Plus />
            New recording
          </Link>
        </Button>
      </header>

      <MeetingHistory />
    </div>
  )
}
