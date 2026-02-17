import { cn } from "@/lib/utils/cn";

interface CodeBlockProps {
  code: string;
  highlightLines?: number[];
  className?: string;
}

export function CodeBlock({ code, highlightLines = [], className }: CodeBlockProps) {
  const lines = code.split("\n");

  return (
    <pre
      className={cn(
        "overflow-x-auto rounded-lg border border-border bg-muted p-4 text-sm",
        className
      )}
    >
      <code className="font-mono">
        {lines.map((line, i) => (
          <div
            key={i}
            className={cn(
              "px-2 -mx-2",
              highlightLines.includes(i + 1) &&
                "bg-primary/10 border-l-2 border-primary"
            )}
          >
            <span className="inline-block w-8 text-right mr-4 text-muted-foreground select-none">
              {i + 1}
            </span>
            {line}
          </div>
        ))}
      </code>
    </pre>
  );
}
