import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { FileText, Clock, Users, Brain } from "lucide-react"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import { getDashboardStats, DashboardStats as StatsData } from "@/lib/api"

interface StatCard {
  title: string
  value: string
  hint: string
  icon: React.ElementType
  tint: string
}

const statCardStyles = [
  {
    icon: FileText,
    hint: "Recordings processed in this workspace",
    tint: "text-[var(--chart-1)] bg-[color-mix(in_srgb,var(--chart-1)_10%,transparent)]",
  },
  {
    icon: Clock,
    hint: "Total audio and video analysed",
    tint: "text-[var(--chart-2)] bg-[color-mix(in_srgb,var(--chart-2)_10%,transparent)]",
  },
  {
    icon: Users,
    hint: "People with access to your workspace",
    tint: "text-[var(--chart-3)] bg-[color-mix(in_srgb,var(--chart-3)_12%,transparent)]",
  },
  {
    icon: Brain,
    hint: "Average transcription confidence",
    tint: "text-[var(--chart-4)] bg-[color-mix(in_srgb,var(--chart-4)_10%,transparent)]",
  },
]

function AnimatedCounter({ value, duration = 1100 }: { value: string | number; duration?: number }) {
  const [count, setCount] = useState(0)
  const numericValue = Number.parseFloat(String(value).replace(/[^0-9.]/g, "")) || 0

  useEffect(() => {
    let startTime: number
    let animationFrame: number

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const progress = Math.min((currentTime - startTime) / duration, 1)
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      setCount(numericValue * easeOutQuart)

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      }
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [numericValue, duration])

  return (
    <span>
      {String(value).includes("%")
        ? `${count.toFixed(1)}%`
        : String(value).includes(".")
          ? count.toFixed(1)
          : Math.floor(count).toLocaleString()}
    </span>
  )
}

export function MesmerizingStats() {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats()
        setStats(data)
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error)
        setStats({ total_meetings: 0, hours_processed: 0, team_members: 0, accuracy_rate: 0 })
      } finally {
        setIsLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="gap-4 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-36" />
          </Card>
        ))}
      </div>
    )
  }

  const formattedStats: StatCard[] = [
    { title: "Meetings processed", value: stats?.total_meetings.toString() ?? "0", ...statCardStyles[0] },
    { title: "Hours processed", value: stats?.hours_processed.toString() ?? "0", ...statCardStyles[1] },
    { title: "Team members", value: stats?.team_members.toString() ?? "1", ...statCardStyles[2] },
    { title: "Accuracy rate", value: `${stats?.accuracy_rate ?? 0}%`, ...statCardStyles[3] },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {formattedStats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <Card className="h-full gap-0 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-medium text-muted-foreground">{stat.title}</p>
              <div className={`flex size-8 items-center justify-center rounded-lg ${stat.tint}`}>
                <stat.icon className="size-4" />
              </div>
            </div>
            <div className="mt-4 text-[2rem] font-semibold leading-none tracking-[-0.045em] tabular-nums">
              <AnimatedCounter value={stat.value} duration={900 + index * 120} />
            </div>
            <p className="mt-2 text-[13px] leading-snug text-muted-foreground">{stat.hint}</p>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}
