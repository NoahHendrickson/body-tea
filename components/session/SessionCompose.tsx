"use client";

import { useRef, useState } from "react";
import { ArrowUp } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface SessionComposeProps {
  onSubmit: (text: string) => void;
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
  layout?: "centered" | "footer";
  className?: string;
}

export function SessionCompose({
  onSubmit,
  disabled,
  loading,
  placeholder = "Describe your workout",
  layout = "centered",
  className,
}: SessionComposeProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSubmit = value.trim().length > 0 && !disabled && !loading;

  const handleSubmit = () => {
    const text = value.trim();
    if (!text || disabled || loading) return;
    onSubmit(text);
    setValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      className={cn(
        layout === "centered" && "flex h-full items-center justify-center px-6",
        layout === "footer" && "shrink-0 px-6 py-4",
        className
      )}
    >
      <div className="relative mx-auto w-full max-w-xl rounded-[24px] border border-white/8 bg-surface-raised p-4">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || loading}
          rows={layout === "footer" ? 1 : 3}
          autoFocus
          className={cn(
            "resize-none border-0 bg-transparent px-1 pt-1 pb-10 shadow-none focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent",
            layout === "centered" ? "min-h-24" : "min-h-10"
          )}
        />
        <Button
          type="button"
          size="icon-sm"
          onClick={handleSubmit}
          disabled={!canSubmit}
          aria-label="Submit workout"
          className="absolute right-3 bottom-3 rounded-[10px] hover:bg-primary/90 disabled:opacity-40"
        >
          <ArrowUp weight="bold" className="size-4" />
        </Button>
      </div>
    </div>
  );
}
