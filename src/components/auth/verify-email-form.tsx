import type React from "react"
import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react"
import { motion } from "framer-motion"
import { verifyEmail } from "@/lib/api"
import { Link } from "react-router-dom"
import { SUPPORT_EMAIL } from "@/config"

export function VerifyEmailForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [code, setCode] = useState("")
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")

  useEffect(() => {
    if (!email) {
      navigate("/signup")
    }
  }, [email, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!code || code.length < 6) {
      setError("Please enter the 6-digit code.")
      setIsLoading(false)
      return
    }

    try {
      await verifyEmail(email!, code)
      setSuccess(true)
      setTimeout(() => {
        navigate("/login?verified=true")
      }, 2000)
    } catch (err: any) {
      setError(err.message || "Failed to verify email. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex size-12 items-center justify-center rounded-2xl bg-success/10 text-success">
          <CheckCircle2 className="size-6" />
        </div>
        <h1 className="mt-6 text-[2rem] font-semibold tracking-[-0.045em]">Email verified.</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          Your account is ready. Taking you to sign in…
        </p>
        <Button asChild className="mt-6 h-11 w-full">
          <Link to="/login">Back to sign in</Link>
        </Button>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Mail className="size-5" />
      </div>
      <h1 className="mt-6 text-[2rem] font-semibold tracking-[-0.045em]">Check your inbox.</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        We sent a 6-digit verification code to{" "}
        <span className="font-medium text-foreground">{email}</span>.
      </p>

      <div className="mt-8 space-y-5">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center">
            <InputOTP maxLength={6} value={code} onChange={(value) => setCode(value)}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <Button type="submit" className="h-11 w-full" disabled={isLoading || code.length < 6}>
            {isLoading && <Loader2 className="animate-spin" />}
            {isLoading ? "Verifying…" : "Verify email"}
          </Button>
        </form>

        <p className="text-center text-[13px] leading-relaxed text-muted-foreground">
          Didn’t receive a code?{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Email%20verification%20code`}
            className="text-primary hover:underline"
          >
            Contact support
          </a>
        </p>
      </div>
    </motion.div>
  )
}
