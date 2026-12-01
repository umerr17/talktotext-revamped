import { useEffect, useState } from "react";
import { Clock, ListTree } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getMeetingChapters, MeetingChapter } from "@/lib/api";

interface ChapterTimelineProps {
  meetingId: string | number;
  hasTimestamps: boolean;
  onJump: (seconds: number) => void;
}

function formatTime(milliseconds: number): string {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function ChapterTimeline({ meetingId, hasTimestamps, onJump }: ChapterTimelineProps) {
  const [chapters, setChapters] = useState<MeetingChapter[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!hasTimestamps) return;

    let cancelled = false;
    setIsLoading(true);
    setFailed(false);

    getMeetingChapters(meetingId)
      .then((data) => {
        if (!cancelled) setChapters(data);
      })
      .catch((error) => {
        console.error("Failed to load chapters", error);
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [meetingId, hasTimestamps]);

  if (!hasTimestamps || failed || (!isLoading && chapters.length === 0)) {
    return null;
  }

  return (
    <section
      aria-labelledby="chapter-timeline-heading"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]"
    >
      <div className="flex items-start gap-2.5 border-b px-5 py-4 sm:px-6">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ListTree className="size-4" />
        </div>
        <div>
          <h2 id="chapter-timeline-heading" className="text-[14px] font-semibold tracking-[-0.02em]">
            Chapters
          </h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
            Jump straight to the part of the recording you need.
          </p>
        </div>
      </div>

      <div className="px-5 py-4 sm:px-6">
        {isLoading ? (
          <div className="flex gap-3 overflow-hidden">
            {[0, 1, 2].map((item) => (
              <div key={item} className="min-w-[200px] space-y-2 rounded-xl border bg-muted/30 p-3.5">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-40" />
              </div>
            ))}
          </div>
        ) : (
          <div className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1.5 no-scrollbar">
            {chapters.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onJump(Math.floor(chapter.start_ms / 1000))}
                className="group min-w-[200px] max-w-[250px] flex-shrink-0 snap-start rounded-xl border bg-muted/30 p-3.5 text-left transition-[background-color,border-color,transform] hover:border-primary/35 hover:bg-primary/[0.04] active:scale-[0.99]"
              >
                <span className="inline-flex items-center gap-1 font-mono text-[12px] tabular-nums text-primary">
                  <Clock className="size-3" />
                  {formatTime(chapter.start_ms)}
                </span>
                <p className="mt-1.5 text-[14px] font-semibold leading-snug tracking-[-0.01em]">
                  {chapter.title}
                </p>
                {chapter.summary && (
                  <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                    {chapter.summary}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
