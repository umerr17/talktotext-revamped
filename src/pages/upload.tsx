import { Link } from "react-router-dom"
import { Clock3, FileAudio, ShieldCheck } from "lucide-react"
import { UploadZone } from "@/components/dashboard/upload-zone"
import { usePageTitle } from "@/hooks/use-page-title"

const assurances = [
  { icon: FileAudio, label: "Audio or video", detail: "Up to 1GB per file" },
  { icon: Clock3, label: "Minutes, not hours", detail: "Processing runs in the background" },
  { icon: ShieldCheck, label: "In your workspace", detail: "Delete anything, anytime" },
]

export default function UploadPage() {
  usePageTitle("New recording")
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            New recording
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-[2.75rem] sm:leading-[1.05]">
            Bring in a meeting.
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Add an audio or video file. We’ll transcribe it, write structured notes, and let you
            review every moment.
          </p>
        </div>
        <Link
          to="/dashboard/history"
          className="text-[14px] font-medium text-primary hover:underline"
        >
          View history
        </Link>
      </header>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {assurances.map((item) => (
          <div key={item.label} className="flex items-start gap-2.5 rounded-xl border bg-card p-3.5">
            <item.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-[13px] font-medium">{item.label}</p>
              <p className="text-[13px] text-muted-foreground">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <UploadZone />
    </div>
  )
}
