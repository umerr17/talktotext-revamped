import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { FileText, Calendar, Trash2, Search, ArrowUpRight, X, Upload } from "lucide-react"
import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { getMeetings, deleteMeeting, Meeting } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

function previewNotes(notes: string | null | undefined) {
  return (notes || "")
    .replace(/[#*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140)
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export function MeetingHistory() {
  const [searchTerm, setSearchTerm] = useState("")
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setIsLoading(true)
        const data = await getMeetings()
        setMeetings(data)
      } catch (err) {
        setError("Failed to load meeting history. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }
    fetchMeetings()
  }, [])

  const handleDelete = async (id: number) => {
    try {
      await deleteMeeting(id)
      setMeetings(meetings.filter((m) => m.id !== id))
      toast({
        title: "Meeting deleted",
        description: "The recording and its notes have been removed.",
      })
    } catch (err) {
      toast({
        title: "Couldn’t delete meeting",
        description: "Please try again.",
        variant: "destructive",
      })
    }
  }

  const filteredMeetings = meetings.filter(
    (meeting) =>
      meeting.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (meeting.notes || "").toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const renderSkeleton = () =>
    [...Array(4)].map((_, i) => (
      <TableRow key={i}>
        <TableCell className="py-4">
          <Skeleton className="mb-2 h-4 w-48" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </TableCell>
        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
        <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
        <TableCell className="text-right"><Skeleton className="ml-auto h-8 w-24" /></TableCell>
      </TableRow>
    ))

  const emptyBody = searchTerm
    ? "Try a different search term, or clear the search to see everything."
    : "Upload your first recording and your notes will appear here."

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <CardTitle className="text-base">Recent meetings</CardTitle>
              {!isLoading && !error && (
                <Badge variant="secondary" className="px-2 py-0 text-[12px] tabular-nums">
                  {meetings.length}
                </Badge>
              )}
            </div>
            <CardDescription className="mt-0.5">Your processed recordings and their notes</CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search titles or notes…"
              aria-label="Search meetings"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-9 rounded-full pl-9 pr-9 text-[14px]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-0">
        {/* Desktop table */}
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="h-10 pl-6 text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Meeting</TableHead>
                <TableHead className="h-10 text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Date</TableHead>
                <TableHead className="h-10 text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Status</TableHead>
                <TableHead className="h-10 pr-6 text-right text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                renderSkeleton()
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-sm text-destructive">{error}</TableCell>
                </TableRow>
              ) : filteredMeetings.length > 0 ? (
                filteredMeetings.map((meeting, index) => (
                  <motion.tr
                    key={meeting.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: Math.min(index, 8) * 0.025 }}
                    className="group border-b transition-colors last:border-0 hover:bg-muted/40"
                  >
                    <TableCell className="max-w-[420px] py-4 pl-6">
                      <Link to={`/meeting/${meeting.id}`} className="block truncate font-medium hover:text-primary">
                        {meeting.title || "Untitled recording"}
                      </Link>
                      <div className="mt-0.5 line-clamp-1 text-[14px] text-muted-foreground">
                        {previewNotes(meeting.notes) || "No notes preview available."}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 whitespace-nowrap text-[14px] text-muted-foreground">
                        <Calendar className="size-3.5" />
                        {formatDate(meeting.created_at)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="border-transparent bg-success/10 text-success">
                        <span className="size-1.5 rounded-full bg-success" />
                        Completed
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" asChild className="text-primary hover:text-primary">
                          <Link to={`/meeting/${meeting.id}`}>
                            Open
                            <ArrowUpRight />
                          </Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              aria-label={`Delete ${meeting.title || "meeting"}`}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this meeting?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This permanently deletes the recording, transcript, and notes. It can’t be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(meeting.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete meeting
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="py-16">
                    <div className="mx-auto flex max-w-xs flex-col items-center text-center">
                      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                        <FileText className="size-5" />
                      </div>
                      <h3 className="text-[15px] font-semibold">
                        {searchTerm ? "No meetings match" : "No meetings yet"}
                      </h3>
                      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{emptyBody}</p>
                      {!searchTerm && (
                        <Button size="sm" className="mt-4" asChild>
                          <Link to="/dashboard/upload">
                            <Upload className="size-3.5" />
                            Upload a recording
                          </Link>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y md:hidden">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="space-y-3 p-5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-28" />
              </div>
            ))
          ) : error ? (
            <p className="px-5 py-10 text-center text-sm text-destructive">{error}</p>
          ) : filteredMeetings.length > 0 ? (
            filteredMeetings.map((meeting) => (
              <div key={meeting.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/meeting/${meeting.id}`} className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{meeting.title || "Untitled recording"}</p>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                      {previewNotes(meeting.notes) || "No notes preview available."}
                    </p>
                  </Link>
                  <Badge className="border-transparent bg-success/10 text-success">Done</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <Calendar className="size-3.5" />
                    {formatDate(meeting.created_at)}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" asChild className="text-primary">
                      <Link to={`/meeting/${meeting.id}`}>
                        Open
                        <ArrowUpRight />
                      </Link>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${meeting.title || "meeting"}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this meeting?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This permanently deletes the recording, transcript, and notes. It can’t be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(meeting.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete meeting
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center px-5 py-12 text-center">
              <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <FileText className="size-5" />
              </div>
              <h3 className="text-[15px] font-semibold">{searchTerm ? "No meetings match" : "No meetings yet"}</h3>
              <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-muted-foreground">{emptyBody}</p>
              {!searchTerm && (
                <Button size="sm" className="mt-4" asChild>
                  <Link to="/dashboard/upload">Upload a recording</Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
