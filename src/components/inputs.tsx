import { forwardRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes, type SelectHTMLAttributes } from "react";
import { Check, ChevronDown, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Forge injects: value, onChange, onBlur, error.
 * Every input here is a presentational component — no state of its own
 * (except the password visibility toggle, which is purely UI).
 */

type Injected<T = string> = {
  value?: T;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  error?: string;
};

const FieldShell = ({
  label,
  hint,
  error,
  children,
  trailing,
  leading,
  htmlFor,
}: {
  label?: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  trailing?: ReactNode;
  leading?: ReactNode;
  htmlFor?: string;
}) => (
  <div className="group flex flex-col gap-1.5">
    {label && (
      <div className="flex items-baseline justify-between">
        <label htmlFor={htmlFor} className="text-[11px] font-medium uppercase tracking-[0.14em] text-mute">
          {label}
        </label>
        {hint && <span className="text-[11px] text-mute/80">{hint}</span>}
      </div>
    )}
    <div
      className={cn(
        "relative flex items-center rounded-md border bg-ivory/60 backdrop-blur-sm",
        "border-line-strong transition-[border-color,box-shadow] duration-150",
        "focus-within:border-ink focus-within:shadow-[0_0_0_4px_rgba(15,15,15,0.04)]",
        error && "border-rust focus-within:border-rust focus-within:shadow-[0_0_0_4px_rgba(156,74,43,0.08)]"
      )}
    >
      {leading && <span className="pl-3.5 text-mute">{leading}</span>}
      {children}
      {trailing && <span className="pr-3 text-mute">{trailing}</span>}
    </div>
    {error && (
      <span className="flex items-center gap-1.5 text-[12px] text-rust">
        <span className="inline-block h-1 w-1 rounded-full bg-rust" />
        {error}
      </span>
    )}
  </div>
);

type TextProps = Injected<string> & {
  label?: string;
  placeholder?: string;
  type?: string;
  leading?: ReactNode;
  hint?: ReactNode;
  autoComplete?: string;
};

export const TextField = forwardRef<HTMLInputElement, TextProps>(function TextField(
  { value, onChange, onBlur, error, label, placeholder, type = "text", leading, hint, autoComplete },
  ref
) {
  return (
    <FieldShell label={label} hint={hint} error={error} leading={leading}>
      <input
        ref={ref}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full bg-transparent px-3.5 py-3 text-[15px] text-ink placeholder:text-mute/60 outline-none"
      />
    </FieldShell>
  );
});

type TextAreaProps = Injected<string> & {
  label?: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
};

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { value, onChange, onBlur, error, label, placeholder, rows = 4, maxLength },
  ref
) {
  const len = (value ?? "").length;
  return (
    <FieldShell
      label={label}
      error={error}
      hint={maxLength ? `${len} / ${maxLength}` : undefined}
    >
      <textarea
        ref={ref}
        value={value ?? ""}
        onChange={onChange as unknown as TextareaHTMLAttributes<HTMLTextAreaElement>["onChange"]}
        onBlur={onBlur}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        className="w-full resize-none bg-transparent px-3.5 py-3 text-[15px] text-ink placeholder:text-mute/60 outline-none"
      />
    </FieldShell>
  );
});

type SelectOption = { value: string; label: string };
type SelectProps = Injected<string> & {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
};

export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField(
  { value, onChange, onBlur, error, label, placeholder, options },
  ref
) {
  return (
    <FieldShell label={label} error={error} trailing={<ChevronDown className="h-4 w-4" />}>
      <select
        ref={ref}
        value={value ?? ""}
        onChange={onChange as unknown as SelectHTMLAttributes<HTMLSelectElement>["onChange"]}
        onBlur={onBlur}
        className="w-full appearance-none bg-transparent px-3.5 py-3 text-[15px] text-ink outline-none"
      >
        <option value="" disabled>
          {placeholder ?? "Select…"}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});

type CheckboxProps = Injected<boolean> & {
  label?: ReactNode;
  description?: string;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { value, onChange, onBlur, error, label, description },
  ref
) {
  return (
  <div className="flex flex-col gap-1.5">
    <label className="group flex cursor-pointer items-start gap-3 rounded-md border border-line bg-ivory/40 p-3.5 transition-[border-color,background] hover:border-line-strong hover:bg-ivory/80">
      <span className="relative mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <input
          ref={ref}
          type="checkbox"
          checked={!!value}
          onChange={onChange as unknown as InputHTMLAttributes<HTMLInputElement>["onChange"]}
          onBlur={onBlur}
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-[5px] border border-line-strong bg-ivory transition-[background,border-color] checked:border-ink checked:bg-ink"
        />
        <Check className="pointer-events-none h-3 w-3 text-ivory opacity-0 transition-opacity duration-150 peer-checked:opacity-100" strokeWidth={3} />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-[14px] leading-snug text-ink">{label}</span>
        {description && <span className="text-[12px] text-mute">{description}</span>}
      </span>
    </label>
    {error && (
      <span className="flex items-center gap-1.5 text-[12px] text-rust">
        <span className="inline-block h-1 w-1 rounded-full bg-rust" />
        {error}
      </span>
    )}
  </div>
  );
});

/** Password field with strength meter — strength is *derived* from value, no useEffect. */
export const PasswordField = forwardRef<HTMLInputElement, TextProps>(function PasswordField(
  { value, onChange, onBlur, error, label, placeholder },
  ref
) {
  const [shown, setShown] = useState(false);
  const v = value ?? "";
  const score = computeStrength(v);
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["bg-line", "bg-rust", "bg-amber-500", "bg-moss/70", "bg-moss"];
  return (
    <div className="flex flex-col gap-2">
      <FieldShell
        label={label}
        error={error}
        trailing={
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="rounded p-1 text-mute transition-colors hover:text-ink"
          >
            {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
      >
        <input
          ref={ref}
          type={shown ? "text" : "password"}
          value={v}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete="new-password"
          className="w-full bg-transparent px-3.5 py-3 text-[15px] tracking-[0.04em] text-ink placeholder:text-mute/60 placeholder:tracking-normal outline-none"
        />
      </FieldShell>
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "h-[3px] flex-1 rounded-full transition-[background-color] duration-200",
                i < score ? colors[score] : "bg-line"
              )}
            />
          ))}
        </div>
        <span className="min-w-[42px] text-right text-[11px] uppercase tracking-[0.12em] text-mute">
          {v ? labels[score] : ""}
        </span>
      </div>
    </div>
  );
});

function computeStrength(v: string): number {
  if (!v) return 0;
  let score = 0;
  if (v.length >= 8) score++;
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v) && v.length >= 10) score++;
  return Math.min(score, 4);
}

/** Phone input that formats US-ish numbers as the user types — pure derived from value. */
export const PhoneField = forwardRef<HTMLInputElement, TextProps>(function PhoneField(
  { value, onChange, onBlur, error, label, placeholder },
  ref
) {
  return (
    <FieldShell label={label} error={error} leading={<span className="font-mono text-[12px]">+1</span>}>
      <input
        ref={ref}
        type="tel"
        value={formatPhone(value ?? "")}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
          // bubble a synthetic event so RHF stores raw digits
          onChange?.({ ...e, target: { ...e.target, value: digits } } as React.ChangeEvent<HTMLInputElement>);
        }}
        onBlur={onBlur}
        placeholder={placeholder ?? "(555) 123-4567"}
        autoComplete="tel"
        className="w-full bg-transparent px-2 py-3 text-[15px] text-ink placeholder:text-mute/60 outline-none"
      />
    </FieldShell>
  );
});

function formatPhone(d: string) {
  const v = d.replace(/\D/g, "");
  if (v.length <= 3) return v;
  if (v.length <= 6) return `(${v.slice(0, 3)}) ${v.slice(3)}`;
  return `(${v.slice(0, 3)}) ${v.slice(3, 6)}-${v.slice(6, 10)}`;
}

/** Radio-card group — for "Account type" style choices. */
type RadioCardProps = Injected<string> & {
  label?: string;
  options: { value: string; title: string; description?: string; icon?: ReactNode }[];
};

export const RadioCards = forwardRef<HTMLDivElement, RadioCardProps>(function RadioCards(
  { value, onChange, error, label, options },
  ref
) {
  return (
  <div ref={ref} className="flex flex-col gap-2">
    {label && (
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-mute">{label}</span>
    )}
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() =>
              onChange?.({ target: { value: opt.value } } as React.ChangeEvent<HTMLInputElement>)
            }
            className={cn(
              "group flex items-start gap-3 rounded-md border p-3.5 text-left transition-[border-color,background,transform] duration-150 active:scale-[0.99]",
              active
                ? "border-ink bg-ink/[0.03] shadow-[0_0_0_3px_rgba(15,15,15,0.04)]"
                : "border-line bg-ivory/40 hover:border-line-strong"
            )}
          >
            {opt.icon && <span className="mt-0.5 text-ink/80">{opt.icon}</span>}
            <span className="flex flex-col gap-0.5">
              <span className="text-[14px] font-medium text-ink">{opt.title}</span>
              {opt.description && <span className="text-[12px] text-mute">{opt.description}</span>}
            </span>
            <span
              className={cn(
                "ml-auto mt-1 inline-flex h-4 w-4 items-center justify-center rounded-full border transition-colors",
                active ? "border-ink" : "border-line-strong"
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full bg-ink transition-transform duration-150",
                  active ? "scale-100" : "scale-0"
                )}
              />
            </span>
          </button>
        );
      })}
    </div>
    {error && (
      <span className="flex items-center gap-1.5 text-[12px] text-rust">
        <span className="inline-block h-1 w-1 rounded-full bg-rust" />
        {error}
      </span>
    )}
  </div>
  );
});

/** Card-number field — formats 4-4-4-4 groups, detects brand from value. */
export const CardNumberField = forwardRef<HTMLInputElement, TextProps>(function CardNumberField(
  { value, onChange, onBlur, error, label },
  ref
) {
  const raw = (value ?? "").replace(/\D/g, "").slice(0, 19);
  const brand = detectBrand(raw);
  return (
    <FieldShell
      label={label ?? "Card number"}
      error={error}
      trailing={<BrandMark brand={brand} />}
    >
      <input
        ref={ref}
        inputMode="numeric"
        autoComplete="cc-number"
        value={formatCard(raw)}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
          onChange?.({ ...e, target: { ...e.target, value: digits } } as React.ChangeEvent<HTMLInputElement>);
        }}
        onBlur={onBlur}
        placeholder="0000 0000 0000 0000"
        className="w-full bg-transparent px-3.5 py-3 font-mono text-[15px] tracking-[0.08em] text-ink placeholder:text-mute/50 outline-none"
      />
    </FieldShell>
  );
});

function formatCard(v: string) {
  return v.replace(/(.{4})/g, "$1 ").trim();
}

type Brand = "visa" | "mastercard" | "amex" | "discover" | "unknown";
function detectBrand(v: string): Brand {
  if (/^4/.test(v)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(v)) return "mastercard";
  if (/^3[47]/.test(v)) return "amex";
  if (/^6(?:011|5)/.test(v)) return "discover";
  return "unknown";
}

const BrandMark = ({ brand }: { brand: Brand }) => {
  const map: Record<Brand, string> = {
    visa: "VISA",
    mastercard: "MC",
    amex: "AMEX",
    discover: "DISC",
    unknown: "····",
  };
  return (
    <span className="rounded border border-line-strong bg-ivory px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink/70">
      {map[brand]}
    </span>
  );
};

export const ExpiryField = forwardRef<HTMLInputElement, TextProps>(function ExpiryField(
  { value, onChange, onBlur, error, label },
  ref
) {
  return (
    <FieldShell label={label ?? "Expiry"} error={error}>
      <input
        ref={ref}
        inputMode="numeric"
        autoComplete="cc-exp"
        value={formatExpiry(value ?? "")}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
          onChange?.({ ...e, target: { ...e.target, value: digits } } as React.ChangeEvent<HTMLInputElement>);
        }}
        onBlur={onBlur}
        placeholder="MM / YY"
        className="w-full bg-transparent px-3.5 py-3 font-mono text-[15px] tracking-[0.06em] text-ink placeholder:text-mute/50 outline-none"
      />
    </FieldShell>
  );
});

function formatExpiry(d: string) {
  const v = d.replace(/\D/g, "");
  if (v.length < 3) return v;
  return `${v.slice(0, 2)} / ${v.slice(2, 4)}`;
}

export const CvcField = forwardRef<HTMLInputElement, TextProps>(function CvcField(
  { value, onChange, onBlur, error, label },
  ref
) {
  return (
  <FieldShell label={label ?? "CVC"} error={error}>
    <input
      ref={ref}
      inputMode="numeric"
      autoComplete="cc-csc"
      value={(value ?? "").replace(/\D/g, "").slice(0, 4)}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
        onChange?.({ ...e, target: { ...e.target, value: digits } } as React.ChangeEvent<HTMLInputElement>);
      }}
      onBlur={onBlur}
      placeholder="123"
      className="w-full bg-transparent px-3.5 py-3 font-mono text-[15px] tracking-[0.06em] text-ink placeholder:text-mute/50 outline-none"
    />
  </FieldShell>
  );
});
