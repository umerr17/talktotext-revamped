import { useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { Logo } from "@/components/logo"

export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const token = searchParams.get("token")

    if (token) {
      localStorage.setItem("token", token)
      navigate("/dashboard", { replace: true })
    } else {
      navigate("/login?error=auth_failed", { replace: true })
    }
  }, [navigate, searchParams])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center justify-center px-6">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl border bg-card shadow-[var(--shadow-soft)]">
          <Loader2 className="size-5 animate-spin text-primary" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold tracking-[-0.035em]">Signing you in</h1>
        <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
          One moment while we finish authenticating your account.
        </p>
      </main>
    </div>
  )
}
