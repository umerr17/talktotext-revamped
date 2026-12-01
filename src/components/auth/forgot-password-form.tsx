import type React from "react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react"
import { motion } from "framer-motion"
import { forgotPassword } from "@/lib/api"

export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [email, setEmail] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!email) {
      setError("Please enter your email address")
      setIsLoading(false)
      return
    }

    try {
      await forgotPassword(email)
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || "Failed to send reset email. Please try again.")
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
        <h1 className="mt-6 text-[2rem] font-semibold tracking-[-0.045em]">Check your email.</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          We sent a password reset link to <span className="font-medium text-foreground">{email}</span>.
        </p>

        <Alert className="mt-6">
          <Mail className="h-4 w-4" />
          <AlertDescription>
            If it isn’t in your inbox, check spam. The link expires in 24 hours.
          </AlertDescription>
        </Alert>

        <div className="mt-6 space-y-2">
          <Button asChild className="h-11 w-full">
            <Link to="/login">
              <ArrowLeft className="size-4" />
              Back to sign in
            </Link>
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setSuccess(false)
              setEmail("")
            }}
            className="w-full"
          >
            Try a different email
          </Button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <h1 className="text-[2rem] font-semibold tracking-[-0.045em]">Reset your password.</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        Enter the email address you signed up with and we’ll send you a reset link.
      </p>

      <div className="mt-8 space-y-5">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="h-11 w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="animate-spin" />}
            {isLoading ? "Sending…" : "Send reset link"}
          </Button>
        </form>

        <Button variant="ghost" asChild className="w-full">
          <Link to="/login">
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </Button>
      </div>
    </motion.div>
  )
}
