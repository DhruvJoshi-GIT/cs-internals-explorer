"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES } from "@/lib/constants/learning-path";

export function Breadcrumb() {
  const pathname = usePathname();
  const currentModule = MODULES.find((m) => pathname?.startsWith(m.path));

  if (!currentModule) return null;

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Link href="/" className="hover:text-foreground transition-colors">
        Home
      </Link>
      <span>/</span>
      <span className="text-foreground font-medium">{currentModule.title}</span>
    </div>
  );
}
