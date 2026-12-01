import { useState, useCallback, useEffect } from "react"
import { useDropzone } from "react-dropzone"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { UploadCloud, FileAudio, X, CheckCircle2, AlertCircle, Loader2, SlidersHorizontal } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { getOngoingTasks, deleteTask } from "@/lib/api"
import { NotesPreferences } from "@/components/notes/notes-preferences"
import {
  DEFAULT_NOTES_LANGUAGE,
  DEFAULT_NOTES_LENGTH,
  type NotesLength,
} from "@/lib/notes-preferences"

interface UploadFile {
  id: string
  file: File | { name: string; size: number }
  status: "uploading" | "processing" | "completed" | "error" | "pending"
  progress: number
  details: string
}

/** Eases the bar toward backend progress instead of jumping between values. */
const SmoothedProgress = ({ targetProgress }: { targetProgress: number }) => {
  const [displayProgress, setDisplayProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev < targetProgress) {
          return prev + 1
        }
        clearInterval(interval)
        return targetProgress
      })
    }, 18)

    return () => clearInterval(interval)
  }, [targetProgress])

  return <Progress value={displayProgress} className="h-1" />
}

function formatSize(bytes: number) {
  if (!bytes) return null
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const statusLabel: Record<UploadFile["status"], string> = {
  uploading: "Uploading",
  processing: "Processing",
  completed: "Complete",
  error: "Needs attention",
  pending: "Queued",
}

export function UploadZone() {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [notesLength, setNotesLength] = useState<NotesLength>(DEFAULT_NOTES_LENGTH)
  const [notesLanguage, setNotesLanguage] = useState(DEFAULT_NOTES_LANGUAGE)
  const [notesFocus, setNotesFocus] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    const fetchAndPollOngoingTasks = async () => {
      try {
        const ongoingTasks = await getOngoingTasks()
        const tasksToDisplay: UploadFile[] = ongoingTasks.map((task) => {
          pollProgress(task.id)
          return {
            id: task.id,
            file: { name: task.original_filename, size: 0 },
            status: task.status.toLowerCase() as "processing" | "pending",
            progress: task.progress_percent,
            details: task.details,
          }
        })

        setFiles((prev) => {
          const existingIds = new Set(prev.map((f) => f.id))
          const newTasks = tasksToDisplay.filter((t) => !existingIds.has(t.id))
          return [...newTasks, ...prev]
        })
      } catch (error) {
        console.error("Failed to fetch ongoing tasks", error)
      }
    }
    fetchAndPollOngoingTasks()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pollProgress = (taskId: string) => {
    const interval = setInterval(async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await fetch(`${import.meta.env.VITE_API_URL}/progress/${taskId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (res.status === 404) {
          clearInterval(interval)
          setFiles((prev) => prev.filter((f) => f.id !== taskId))
          return
        }
        if (!res.ok) throw new Error("Progress fetch failed")

        const data = await res.json()

        setFiles((prev) =>
          prev.map((f) =>
            f.id === taskId
              ? {
                  ...f,
                  status: data.status.toLowerCase(),
                  progress: data.progress_percent,
                  details: data.details,
                }
              : f,
          ),
        )

        if (data.status === "Completed") {
          clearInterval(interval)
          setTimeout(() => navigate(`/meeting/${data.meeting_id}`), 1500)
        }

        if (data.status === "Error") {
          clearInterval(interval)
        }
      } catch {
        clearInterval(interval)
        setFiles((prev) =>
          prev.map((f) =>
            f.id === taskId
              ? { ...f, status: "error", details: "Could not retrieve processing status." }
              : f,
          ),
        )
      }
    }, 2500)
  }

  const handleUpload = async (file: File) => {
    const tempId = Math.random().toString(36).substring(2, 9)
    const uploadFile: UploadFile = {
      id: tempId,
      file,
      status: "uploading",
      progress: 0,
      details: "Preparing upload…",
    }
    setFiles((prev) => [uploadFile, ...prev])

    try {
      const token = localStorage.getItem("token")
      if (!token) {
        navigate("/login")
        return
      }

      const formData = new FormData()
      formData.append("file", file)
      formData.append("notes_length", notesLength)
      formData.append("notes_language", notesLanguage)
      if (notesFocus.trim()) {
        formData.append("notes_focus", notesFocus.trim())
      }

      const res = await axios.post(`${import.meta.env.VITE_API_URL}/upload-audio`, formData, {
        headers: { Authorization: `Bearer ${token}` },
        onUploadProgress: (progressEvent) => {
          const total = progressEvent.total ?? 1
          const progress = Math.round((progressEvent.loaded / total) * 100)
          setFiles((prev) =>
            prev.map((f) => (f.id === tempId ? { ...f, progress, details: "Uploading file…" } : f)),
          )
        },
      })

      const { task_id } = res.data

      setFiles((prev) =>
        prev.map((f) =>
          f.id === tempId
            ? { ...f, id: task_id, status: "pending", progress: 100, details: "Upload complete, queueing task…" }
            : f,
        ),
      )

      setTimeout(() => {
        pollProgress(task_id)
      }, 1000)
    } catch (err: any) {
      const errorDetail = err.response?.data?.detail || "Upload failed."
      setFiles((prev) =>
        prev.map((f) =>
          f.id === tempId ? { ...f, status: "error", details: errorDetail, progress: 0 } : f,
        ),
      )
    }
  }

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: any[]) => {
      acceptedFiles.forEach(handleUpload)
      fileRejections.forEach((rejection) => {
        const { file, errors } = rejection
        const errorDetail =
          errors[0].code === "file-too-large"
            ? "File is too large. The maximum size is 1GB."
            : errors[0].message

        const errorFile: UploadFile = {
          id: Math.random().toString(36).substring(2, 9),
          file,
          status: "error",
          progress: 0,
          details: errorDetail,
        }
        setFiles((prev) => [errorFile, ...prev])
      })
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [notesLength, notesLanguage, notesFocus],
  )

  const removeFile = async (fileId: string) => {
    const fileToRemove = files.find((f) => f.id === fileId)
    if (!fileToRemove) return

    setFiles((prev) => prev.filter((f) => f.id !== fileId))

    if (
      fileToRemove.status !== "completed" &&
      fileToRemove.status !== "uploading" &&
      fileToRemove.status !== "error"
    ) {
      try {
        await deleteTask(fileId)
      } catch (error) {
        console.error("Failed to delete task from backend:", error)
      }
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".m4a"],
      "video/*": [".mp4", ".mov", ".webm"],
    },
    maxSize: 1024 * 1024 * 1024,
  })

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        {/* Drop area */}
        <div
          {...getRootProps()}
          className={cn(
            "group relative flex min-h-[300px] cursor-pointer flex-col justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-card px-6 py-10 text-center transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
            isDragActive
              ? "border-primary bg-primary/[0.03] shadow-[0_0_0_4px_color-mix(in_srgb,var(--primary)_10%,transparent)]"
              : "border-border hover:border-primary/40 hover:bg-accent/25",
          )}
        >
          <input {...getInputProps()} />
          <div
            className={cn(
              "mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform duration-200",
              isDragActive ? "scale-105" : "group-hover:-translate-y-0.5",
            )}
          >
            <UploadCloud className="size-6" />
          </div>
          <h3 className="text-lg font-semibold tracking-[-0.025em]">
            {isDragActive ? "Drop to upload" : "Drop a recording here"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-[14px] leading-relaxed text-muted-foreground">
            Or choose a file from your computer. Audio and video are both supported — video audio is
            extracted automatically.
          </p>
          <Button variant="outline" className="mt-5" type="button">
            Choose files
          </Button>
          <p className="mt-5 text-[13px] text-muted-foreground">
            MP3, WAV, M4A, MP4, MOV, WEBM · up to 1GB each
          </p>
        </div>

        {/* Preferences */}
        <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
                <SlidersHorizontal className="size-4" />
              </div>
              <div>
                <h3 className="text-[14px] font-semibold tracking-[-0.015em]">Notes preferences</h3>
                <p className="text-[13px] text-muted-foreground">Applied to every file you upload</p>
              </div>
            </div>
            <Badge variant="secondary" className="text-[12px]">
              Optional
            </Badge>
          </div>

          <div className="mt-5">
            <NotesPreferences
              length={notesLength}
              language={notesLanguage}
              focus={notesFocus}
              onLengthChange={setNotesLength}
              onLanguageChange={setNotesLanguage}
              onFocusChange={setNotesFocus}
              idPrefix="upload"
            />
          </div>

          <p className="mt-5 border-t pt-4 text-[13px] leading-relaxed text-muted-foreground">
            These settings apply to every file in this upload. You can change the notes later with
            <span className="font-medium text-foreground"> Rewrite notes</span>.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-2.5"
            aria-live="polite"
          >
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                In progress & recent
              </h3>
              <span className="text-[13px] tabular-nums text-muted-foreground">{files.length} file(s)</span>
            </div>

            {files.map((uploadFile) => (
              <motion.div
                key={uploadFile.id}
                layout
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                className="rounded-xl border bg-card p-4 shadow-[var(--shadow-soft)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <FileAudio className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium">{uploadFile.file.name}</p>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">
                        {formatSize(uploadFile.file.size) || "Processing existing task"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {uploadFile.status === "completed" ? (
                      <Badge className="border-transparent bg-success/10 text-success">
                        <CheckCircle2 />
                        Complete
                      </Badge>
                    ) : uploadFile.status === "error" ? (
                      <Badge className="border-transparent bg-destructive/10 text-destructive">
                        <AlertCircle />
                        Error
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1.5">
                        <Loader2 className="animate-spin" />
                        {statusLabel[uploadFile.status]}
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground"
                      onClick={() => removeFile(uploadFile.id)}
                      aria-label={`Remove ${uploadFile.file.name}`}
                    >
                      <X className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between gap-4 text-[13px] text-muted-foreground">
                    <span className={cn("truncate", uploadFile.status === "error" && "text-destructive")}>
                      {uploadFile.details}
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">{Math.round(uploadFile.progress)}%</span>
                  </div>
                  <SmoothedProgress targetProgress={uploadFile.progress} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
