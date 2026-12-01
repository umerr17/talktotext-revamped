import { Link } from "react-router-dom"
import { ChevronLeft } from "lucide-react"
import { ProfileForm } from "@/components/profile/profile-form"
import { Logo } from "@/components/logo"
import { usePageTitle } from "@/hooks/use-page-title"

export default function ProfilePage() {
  usePageTitle("Profile")
  return (
    <div className="min-h-screen bg-muted/60">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-1 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
            Back to dashboard
          </Link>
          <Logo />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-9 sm:px-6 sm:py-12">
        <div className="mb-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Account
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-[2.75rem] sm:leading-[1.05]">
            Your profile
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Manage your personal information and how you appear across your workspace.
          </p>
        </div>

        <ProfileForm />
      </main>
    </div>
  )
}
