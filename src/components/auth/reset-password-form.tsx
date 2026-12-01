import type React from "react"
import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Eye, EyeOff, Check, Loader2 } from "lucide-react"
import { motion } from "framer-motion"
import { resetPassword } from "@/lib/api"
import { Link } from "react-router-dom"

export function ResetPasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")

  useEffect(() => {
    if (!token) {
      navigate("/login")
    }
  }, [token, navigate])

  const validatePassword = (value: string) => ({
    length: value.length >= 8,
    uppercase: /[A-Z]/.test(value),
    lowercase: /[a-z]/.test(value),
    number: /\d/.test(value),
  })
  const passwordRequirements = validatePassword(password)
  const isPasswordValid = Object.values(passwordRequirements).every(Boolean)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      setIsLoading(false)
      return
    }
    if (!isPasswordValid) {
      setError("Password does not meet the requirements.")
      setIsLoading(false)
      return
    }

    try {
      await resetPassword(token!, password)
      setSuccess(true)
      setTimeout(() => navigate("/login?reset=success"), 2000)
    } catch (err: any) {
      setError(err.message || "Failed to reset password. The link may be invalid or expired.")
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
        <h1 className="mt-6 text-[2rem] font-semibold tracking-[-0.045em]">Password updated.</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          Your password has been changed. Taking you to sign in…
        </p>
        <Button asChild className="mt-6 h-11 w-full">
          <Link to="/login">Back to sign in</Link>
        </Button>
      </motion.div>
    )
  }

  const requirements = [
    { label: "At least 8 characters", met: passwordRequirements.length },
    { label: "One uppercase letter", met: passwordRequirements.uppercase },
    { label: "One lowercase letter", met: passwordRequirements.lowercase },
    { label: "One number", met: passwordRequirements.number },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <h1 className="text-[2rem] font-semibold tracking-[-0.045em]">Choose a new password.</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        Use at least 8 characters, including a letter and a number.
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
            <Label htmlFor="password">New password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-11"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:bg-transparent hover:text-foreground"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>

            {password && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1">
                {requirements.map((requirement) => (
                  <div
                    key={requirement.label}
                    className={
                      requirement.met
                        ? "flex items-center gap-1.5 text-[13px] text-success"
                        : "flex items-center gap-1.5 text-[13px] text-muted-foreground"
                    }
                  >
                    <Check
                      className={requirement.met ? "size-3 opacity-100" : "size-3 opacity-35"}
                      strokeWidth={3}
                    />
                    {requirement.label}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Repeat your new password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pr-11"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:bg-transparent hover:text-foreground"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
          </div>

          <Button type="submit" className="h-11 w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="animate-spin" />}
            {isLoading ? "Updating…" : "Update password"}
          </Button>
        </form>
      </div>
    </motion.div>
  )
}
