"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES } from "@/lib/constants/learning-path";
import { cn } from "@/lib/utils/cn";
import { useState } from "react";

export function NavShell() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="text-lg">⚡</span>
          <span className="hidden sm:inline">CS Internals Explorer</span>
          <span className="sm:hidden">CS Explorer</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          {MODULES.map((mod) => (
            <Link
              key={mod.id}
              href={mod.path}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm transition-colors",
                pathname?.startsWith(mod.path)
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {mod.title}
            </Link>
          ))}
        </div>

        {/* Mobile menu button */}
        <button
          className="rounded-md p-2 md:hidden hover:bg-accent"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {mobileMenuOpen ? (
              <path d="M4 4l12 12M16 4L4 16" />
            ) : (
              <path d="M3 5h14M3 10h14M3 15h14" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t border-border p-2 md:hidden">
          {MODULES.map((mod) => (
            <Link
              key={mod.id}
              href={mod.path}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block rounded-md px-3 py-2 text-sm transition-colors",
                pathname?.startsWith(mod.path)
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <span className="mr-2">{mod.icon}</span>
              {mod.title}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
