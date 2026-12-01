import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Tooltip,
} from "recharts"
import { motion } from "framer-motion"
import { Activity, ChartPie, Timer } from "lucide-react"
import { getWeeklyActivity, getMeetingTypes, getProcessingSpeed, WeeklyActivity, MeetingType, ProcessingSpeed } from "@/lib/api"
import { Skeleton } from "@/components/ui/skeleton"

const PIE_CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]

const tooltipStyle = {
  backgroundColor: "var(--popover)",
  color: "var(--popover-foreground)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  boxShadow: "0 12px 32px -16px rgba(0,0,0,0.25)",
  fontSize: 13,
  padding: "8px 12px",
}

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 }

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/25 text-center">
      <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
      <p className="max-w-[220px] text-[13px] leading-relaxed text-muted-foreground">
        This view fills in as you process recordings.
      </p>
    </div>
  )
}

export function MesmerizingCharts() {
  const [weeklyData, setWeeklyData] = useState<WeeklyActivity[]>([])
  const [meetingTypes, setMeetingTypes] = useState<MeetingType[]>([])
  const [processingSpeed, setProcessingSpeed] = useState<ProcessingSpeed[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setIsLoading(true)
        const [weekly, types, speed] = await Promise.all([getWeeklyActivity(), getMeetingTypes(), getProcessingSpeed()])
        setWeeklyData(weekly)
        setMeetingTypes(types)
        setProcessingSpeed(speed)
      } catch (error) {
        console.error("Failed to fetch chart data:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchChartData()
  }, [])

  if (isLoading) {
    return (
      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent>
            <Skeleton className="h-[260px] w-full rounded-xl" />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Skeleton className="h-[260px] w-full rounded-xl" />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardContent>
            <Skeleton className="h-[220px] w-full rounded-xl" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.03 }}
        className="lg:col-span-2"
      >
        <Card className="h-full">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-[15px]">
                <Activity className="size-4 text-primary" />
                Weekly activity
              </CardTitle>
              <CardDescription className="mt-1">Meetings processed per day</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[250px]">
            {weeklyData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="meetingsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={axisTick} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--border)" }} />
                  <Area
                    type="monotone"
                    dataKey="meetings"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    fill="url(#meetingsGradient)"
                    animationDuration={800}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No activity yet" />
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.08 }}>
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[15px]">
              <ChartPie className="size-4 text-primary" />
              Meeting types
            </CardTitle>
            <CardDescription className="mt-1">Share of processed meetings</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col">
            {meetingTypes.length ? (
              <>
                <div className="h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={meetingTypes}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={3}
                        cornerRadius={5}
                        stroke="var(--card)"
                        strokeWidth={2}
                        dataKey="value"
                        animationDuration={800}
                      >
                        {meetingTypes.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_CHART_COLORS[index % PIE_CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2">
                  {meetingTypes.map((type, index) => (
                    <li key={index} className="flex items-center gap-2 text-[13px] text-muted-foreground">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: PIE_CHART_COLORS[index % PIE_CHART_COLORS.length] }}
                      />
                      <span className="truncate">{type.name}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="h-[220px]">
                <EmptyChart label="No meeting types yet" />
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.13 }}
        className="lg:col-span-3"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[15px]">
              <Timer className="size-4 text-primary" />
              AI processing speed
            </CardTitle>
            <CardDescription className="mt-1">Distribution of processing times</CardDescription>
          </CardHeader>
          <CardContent className="h-[220px]">
            {processingSpeed.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processingSpeed} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={axisTick} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.6 }} />
                  <Bar dataKey="count" fill="var(--chart-2)" radius={[6, 6, 0, 0]} maxBarSize={40} animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No processing data yet" />
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
