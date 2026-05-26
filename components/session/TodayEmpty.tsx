"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSession, sendMessage } from "@/app/actions/session";
import { SessionCompose } from "./SessionCompose";

export function TodayEmpty() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (text: string) => {
    startTransition(async () => {
      const log = await createSession();
      await sendMessage(log.id, text);
      router.push(`/session/${log.id}`);
      router.refresh();
    });
  };

  return <SessionCompose onSubmit={handleSubmit} loading={isPending} />;
}
