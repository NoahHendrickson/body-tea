"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface ErrorFallbackProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}

export function ErrorFallback({
  error,
  reset,
  title = "Something went wrong",
}: ErrorFallbackProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-lg font-medium">{title}</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The page hit an error instead of loading blank. Try again — if it keeps
        happening, restart the dev server with{" "}
        <code className="rounded bg-muted px-1 py-0.5 text-xs">
          npm run dev:clean
        </code>
        .
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
