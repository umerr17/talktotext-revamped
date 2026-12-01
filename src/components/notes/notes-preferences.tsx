import { AlignLeft, Check, ChevronDown, Languages, Target } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  MAX_NOTES_FOCUS_LENGTH,
  NOTES_LANGUAGES,
  NOTES_LENGTH_OPTIONS,
  type NotesLength,
} from "@/lib/notes-preferences";

interface NotesPreferencesProps {
  length: NotesLength;
  language: string;
  focus?: string;
  onLengthChange: (value: NotesLength) => void;
  onLanguageChange: (value: string) => void;
  onFocusChange?: (value: string) => void;
  disabled?: boolean;
  showFocus?: boolean;
  idPrefix?: string;
  className?: string;
}

export function NotesPreferences({
  length,
  language,
  focus = "",
  onLengthChange,
  onLanguageChange,
  onFocusChange,
  disabled = false,
  showFocus = true,
  idPrefix = "notes",
  className,
}: NotesPreferencesProps) {
  const selectedLength = NOTES_LENGTH_OPTIONS.find((option) => option.value === length);

  return (
    <div className={cn("space-y-5", className)}>
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5 text-[13px] font-medium text-foreground">
          <AlignLeft className="size-3.5 text-muted-foreground" />
          Notes length
        </Label>
        <div className="grid grid-cols-3 gap-1 rounded-xl border bg-muted/40 p-1">
          {NOTES_LENGTH_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onLengthChange(option.value)}
              disabled={disabled}
              aria-pressed={length === option.value}
              title={option.description}
              className={cn(
                "relative flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[13px] font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50",
                length === option.value
                  ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {length === option.value && <Check className="size-3 text-primary" strokeWidth={3} />}
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-[13px] leading-relaxed text-muted-foreground">{selectedLength?.description}</p>
      </div>

      <div className="space-y-2">
        <Label
          htmlFor={`${idPrefix}-language`}
          className="flex items-center gap-1.5 text-[13px] font-medium text-foreground"
        >
          <Languages className="size-3.5 text-muted-foreground" />
          Notes language
        </Label>
        <div className="relative">
          <select
            id={`${idPrefix}-language`}
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
            disabled={disabled}
            className="h-10 w-full appearance-none rounded-xl border border-input bg-card px-3.5 pr-9 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-[border-color,box-shadow] outline-none hover:border-input/80 focus-visible:border-primary focus-visible:ring-[4px] focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {NOTES_LANGUAGES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        </div>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Notes are written in this language; section headings stay in English.
        </p>
      </div>

      {showFocus && onFocusChange && (
        <div className="space-y-2">
          <Label
            htmlFor={`${idPrefix}-focus`}
            className="flex items-center gap-1.5 text-[13px] font-medium text-foreground"
          >
            <Target className="size-3.5 text-muted-foreground" />
            Focus
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id={`${idPrefix}-focus`}
            value={focus}
            onChange={(event) => onFocusChange(event.target.value)}
            maxLength={MAX_NOTES_FOCUS_LENGTH}
            disabled={disabled}
            placeholder="e.g. decisions, metrics, and next steps"
            className="h-10 text-[14px]"
          />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Tell the AI what matters most in this meeting.
          </p>
        </div>
      )}
    </div>
  );
}
