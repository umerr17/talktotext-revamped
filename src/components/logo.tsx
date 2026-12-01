import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { APP_NAME } from "@/config"

interface LogoProps {
  className?: string
  onClick?: () => void
  /** Use on dark backgrounds (auth panel, footer) so the mark stays legible. */
  inverted?: boolean
  /** Hide the wordmark and show only the mark. */
  markOnly?: boolean
}

/**
 * The product mark and wordmark are drawn inline, so the identity is always
 * available (no missing image requests) and adapts cleanly to both themes.
 */
export function Logo({ className, onClick, inverted = false, markOnly = false }: LogoProps) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label={`${APP_NAME} home`}
      className={cn("group flex items-center gap-2.5 focus-visible:rounded-xl", className)}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-[9px] shadow-[0_1px_2px_rgba(0,0,0,0.12)]",
          inverted ? "bg-white text-black" : "bg-foreground text-background",
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none">
          <path
            d="M4 10.5v3M8 7.5v9M12 4.5v15M16 8.5v7M20 10.5v3"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!markOnly && (
        <span
          className={cn(
            "flex items-baseline gap-1.5 text-[16px] font-semibold tracking-[-0.035em]",
            inverted ? "text-white" : "text-foreground",
          )}
        >
          TalkToText
          <span
            className={cn(
              "text-[9px] font-semibold uppercase tracking-[0.18em]",
              inverted ? "text-white/50" : "text-muted-foreground",
            )}
          >
            Pro
          </span>
        </span>
      )}
    </Link>
  )
}
