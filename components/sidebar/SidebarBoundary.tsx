"use client";

import { Component, type ReactNode } from "react";

interface SidebarBoundaryProps {
  children: ReactNode;
}

interface SidebarBoundaryState {
  hasError: boolean;
}

export class SidebarBoundary extends Component<
  SidebarBoundaryProps,
  SidebarBoundaryState
> {
  state: SidebarBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SidebarBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Sidebar render error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-background px-4 py-5">
          <p className="text-sm font-medium tracking-tight">Body Tea</p>
          <p className="mt-4 text-xs text-muted-foreground">
            Sidebar failed to load. The main content should still work — refresh
            the page to retry.
          </p>
        </aside>
      );
    }

    return this.props.children;
  }
}
