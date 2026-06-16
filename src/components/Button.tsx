import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "ghost" | "outline";
type Size = "md" | "lg";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-ivory hover:bg-ink-soft active:scale-[0.98] shadow-[0_1px_0_0_rgba(15,15,15,0.6),0_1px_3px_-1px_rgba(15,15,15,0.4)]",
  outline:
    "border border-line-strong bg-ivory text-ink hover:bg-paper active:scale-[0.98]",
  ghost:
    "text-ink/70 hover:text-ink hover:bg-paper active:scale-[0.98]",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-4 text-[13px]",
  lg: "h-12 px-5 text-[14px]",
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", size = "md", loading, leading, trailing, className, children, disabled, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium tracking-[-0.005em]",
        "transition-[transform,background-color,color,border-color,box-shadow] duration-150 ease-[var(--ease-out-strong)]",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100",
        variants[variant],
        sizes[size],
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : leading ? (
        leading
      ) : null}
      <span>{children}</span>
      {trailing}
    </button>
  );
});
