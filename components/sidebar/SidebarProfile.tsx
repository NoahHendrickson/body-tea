"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Desktop,
  Moon,
  SignIn,
  SignOut,
  Sun,
} from "@phosphor-icons/react";
import { signOut } from "@/app/actions/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme, type Theme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

interface SidebarProfileProps {
  userEmail?: string | null;
}

function getInitials(email: string): string {
  const local = email.split("@")[0] ?? email;
  const parts = local.split(/[._-]+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }

  return local.slice(0, 2).toUpperCase();
}

const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Desktop },
];

export function SidebarProfile({ userEmail }: SidebarProfileProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [isPending, startTransition] = useTransition();
  const isSignedIn = Boolean(userEmail);
  const initials = userEmail ? getInitials(userEmail) : "?";

  const handleAuthAction = () => {
    startTransition(async () => {
      if (isSignedIn) {
        await signOut();
        router.push("/login");
        router.refresh();
        return;
      }

      router.push("/login");
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50",
          isPending && "opacity-70"
        )}
        aria-label="Open account menu"
      >
        <Avatar size="sm">
          <AvatarFallback className="bg-primary/15 text-xs font-medium text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
          {userEmail ?? "Guest"}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        className="min-w-52"
      >
        {userEmail && (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="truncate">{userEmail}</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          {themeOptions.map(({ value, label, icon: Icon }) => (
            <DropdownMenuRadioItem key={value} value={value} closeOnClick>
              <Icon className="size-4" />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant={isSignedIn ? "destructive" : "default"}
          onClick={handleAuthAction}
          disabled={isPending}
        >
          {isSignedIn ? (
            <>
              <SignOut className="size-4" />
              Log out
            </>
          ) : (
            <>
              <SignIn className="size-4" />
              Log in
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
