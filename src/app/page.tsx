import Link from "next/link";
import { MODULES } from "@/lib/constants/learning-path";

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-4">
      {/* Hero */}
      <section className="py-20 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          CS Internals Explorer
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Interactive, visual-first explainers for computer science
          fundamentals. See algorithms sort, CPUs pipeline, and databases index
          — step by step, at your own pace.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/modules/sorting"
            className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Start Exploring
          </Link>
          <a
            href="#modules"
            className="rounded-lg border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-accent"
          >
            View Modules
          </a>
        </div>
      </section>

      {/* Module Cards */}
      <section id="modules" className="pb-20">
        <h2 className="mb-8 text-center text-2xl font-bold">
          Flagship Modules
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {MODULES.map((mod) => (
            <Link
              key={mod.id}
              href={mod.path}
              className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-lg"
            >
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
                  style={{ backgroundColor: mod.color + "15", color: mod.color }}
                >
                  {mod.icon}
                </span>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {mod.domain}
                  </span>
                  <h3 className="font-semibold group-hover:text-primary transition-colors">
                    {mod.title}
                  </h3>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {mod.description}
              </p>
              <div className="mt-4 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                Explore →
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
