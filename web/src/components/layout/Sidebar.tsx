"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// T034: Sidebar navigation component

const navItems = [
  { href: "/inbox", label: "Inbox", icon: "tray" },
  { href: "/today", label: "Today", icon: "star" },
  { href: "/scheduled", label: "Scheduled", icon: "calendar" },
  { href: "/labels", label: "Labels", icon: "tag" },
  { href: "/completed", label: "Completed", icon: "check-circle" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-card">
      <div className="p-4">
        <h1 className="text-lg font-semibold">Task Manager</h1>
      </div>
      <nav className="flex-1 space-y-1 px-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              pathname === item.href
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="border-t border-border p-2">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          Settings
        </Link>
      </div>
    </aside>
  );
}
