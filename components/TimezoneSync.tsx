"use client";

import { useEffect } from "react";
import { TIMEZONE_COOKIE } from "@/lib/date";

export function TimezoneSync() {
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    document.cookie = `${TIMEZONE_COOKIE}=${encodeURIComponent(tz)};path=/;max-age=31536000;SameSite=Lax`;
  }, []);

  return null;
}
