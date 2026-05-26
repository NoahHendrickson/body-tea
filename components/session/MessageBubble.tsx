import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  role: "user" | "system";
  text: string;
  className?: string;
}

export function MessageBubble({ role, text, className }: MessageBubbleProps) {
  if (role === "system") {
    return (
      <p className={cn("text-center text-xs text-muted-foreground", className)}>
        {text}
      </p>
    );
  }

  return (
    <div className={cn("flex justify-end", className)}>
      <div className="max-w-[85%] rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
        {text}
      </div>
    </div>
  );
}
