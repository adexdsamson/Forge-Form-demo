import { cn } from "@/lib/cn";

export const Wordmark = ({ className }: { className?: string }) => (
  <span className={cn("inline-flex items-baseline gap-2 select-none", className)}>
    <span
      aria-hidden
      className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] bg-ink font-display text-[15px] italic leading-none text-ivory"
    >
      V
    </span>
    <span className="font-display text-[22px] italic leading-none text-ink">
      Vellum
    </span>
  </span>
);

export const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-mute">
    <span className="inline-block h-px w-6 bg-line-strong" />
    {children}
  </span>
);
