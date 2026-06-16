import { useState } from "react";
import { Forge, Forger, useForge } from "@adexdsamson/forge";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Lock, Sparkles, User } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CardNumberField,
  Checkbox,
  CvcField,
  ExpiryField,
  SelectField,
  TextField,
} from "@/components/inputs";
import { Button } from "@/components/Button";
import { Eyebrow } from "@/components/brand";

const schema = z.object({
  cardholder: z.string().min(2, "Cardholder name is required."),
  cardNumber: z
    .string()
    .regex(/^\d{13,19}$/, "Enter a valid card number."),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])(\d{2})$/, "Use MM/YY.")
    .refine((v) => {
      const mm = parseInt(v.slice(0, 2), 10);
      const yy = parseInt(v.slice(2, 4), 10);
      const now = new Date();
      const year = now.getFullYear() % 100;
      const month = now.getMonth() + 1;
      return yy > year || (yy === year && mm >= month);
    }, "Card is expired."),
  cvc: z.string().regex(/^\d{3,4}$/, "3 or 4 digits."),
  billingAddress: z.string().min(3, "Billing address is required."),
  city: z.string().min(2, "City is required."),
  postal: z.string().min(3, "Postal code is required."),
  country: z.string().min(1, "Choose a country."),
  savePayment: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

const DEMO_VALID: FormData = {
  cardholder: "Mira Halvorsen",
  cardNumber: "4242424242424242",
  expiry: "1229",
  cvc: "123",
  billingAddress: "1140 Bryant Street, Floor 3",
  city: "San Francisco",
  postal: "94103",
  country: "us",
  savePayment: true,
};

const DEMO_INVALID = {
  cardholder: "X",
  cardNumber: "12",
  expiry: "0120",
  cvc: "1",
  billingAddress: "",
  city: "",
  postal: "",
  country: "",
  savePayment: false,
} as unknown as FormData;

const PLAN = {
  name: "Atelier",
  cadence: "monthly",
  price: 24,
  features: ["Unlimited forms", "Custom branding", "Priority email"],
};

export function PaymentForm() {
  const [paid, setPaid] = useState<FormData | null>(null);

  const { control, reset, watch, formState } = useForge<FormData>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: {
      cardholder: "",
      cardNumber: "",
      expiry: "",
      cvc: "",
      billingAddress: "",
      city: "",
      postal: "",
      country: "",
      savePayment: false,
    },
  });

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 1200));
    setPaid(data);
  };

  if (paid) return <ReceiptCard data={paid} onReset={() => { setPaid(null); reset(); }} />;

  const cardNumber = watch("cardNumber") ?? "";
  const cardholder = watch("cardholder") ?? "";
  const expiry = watch("expiry") ?? "";

  return (
    <div className="relative">
      <div className="mb-8 flex flex-col gap-3">
        <Eyebrow>03 · Payment</Eyebrow>
        <h2 className="font-display text-[44px] leading-[1.05] tracking-[-0.01em] text-ink">
          Complete your <em className="italic">subscription</em>.
        </h2>
        <p className="max-w-[54ch] text-[15px] leading-relaxed text-mute">
          PCI-style checkout with formatted card input, live brand detection,
          and a tactile card preview that responds as you type.
        </p>
      </div>

      <DemoBar
        onFill={() => reset(DEMO_VALID)}
        onBreak={() => reset(DEMO_INVALID)}
        onClear={() => reset()}
      />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <Forge control={control} onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Forger
              name="cardholder"
              component={TextField}
              label="Cardholder"
              placeholder="Name on card"
              leading={<User className="h-4 w-4" />}
              autoComplete="cc-name"
            />
          </div>
          <div className="sm:col-span-2">
            <Forger name="cardNumber" component={CardNumberField} />
          </div>
          <Forger name="expiry" component={ExpiryField} />
          <Forger name="cvc" component={CvcField} />
          <div className="sm:col-span-2">
            <Forger
              name="billingAddress"
              component={TextField}
              label="Billing address"
              placeholder="Street, suite, floor"
              autoComplete="street-address"
            />
          </div>
          <Forger
            name="city"
            component={TextField}
            label="City"
            placeholder="City"
            autoComplete="address-level2"
          />
          <Forger
            name="postal"
            component={TextField}
            label="Postal code"
            placeholder="ZIP / postal"
            autoComplete="postal-code"
          />
          <div className="sm:col-span-2">
            <Forger
              name="country"
              component={SelectField}
              label="Country"
              placeholder="Select country"
              options={[
                { value: "us", label: "United States" },
                { value: "ca", label: "Canada" },
                { value: "uk", label: "United Kingdom" },
                { value: "de", label: "Germany" },
                { value: "ng", label: "Nigeria" },
              ]}
            />
          </div>
          <div className="sm:col-span-2">
            <Forger
              name="savePayment"
              component={Checkbox}
              label="Save this card for renewals"
              description="We store only the last 4 digits and tokenize the rest with our provider."
            />
          </div>

          <div className="sm:col-span-2 mt-2 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[12px] text-mute">
              <Lock className="h-3.5 w-3.5" />
              Encrypted in transit and at rest. We never see your CVC.
            </p>
            <Button
              type="submit"
              size="lg"
              loading={formState.isSubmitting}
              trailing={!formState.isSubmitting && <Sparkles className="h-4 w-4" />}
            >
              {formState.isSubmitting ? "Processing…" : `Pay $${PLAN.price}.00`}
            </Button>
          </div>
        </Forge>

        <aside className="flex flex-col gap-5">
          <CardPreview number={cardNumber} name={cardholder} expiry={expiry} />
          <OrderSummary />
        </aside>
      </div>
    </div>
  );
}

const CardPreview = ({ number, name, expiry }: { number: string; name: string; expiry: string }) => {
  const groups = formatCardForDisplay(number);
  const exp = formatExpiryForDisplay(expiry);
  return (
    <div className="relative aspect-[1.586/1] w-full overflow-hidden rounded-xl border border-ink/20 bg-gradient-to-br from-ink to-ink-soft p-6 text-ivory shadow-[0_24px_60px_-30px_rgba(15,15,15,0.6)]">
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-ivory/[0.04] blur-2xl" />
      <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-moss/[0.18] blur-2xl" />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <span className="font-display text-[20px] italic">Vellum</span>
          <span className="rounded border border-ivory/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ivory/70">
            Atelier
          </span>
        </div>
        <div className="font-mono text-[18px] tracking-[0.12em]">
          {groups.map((g, i) => (
            <span key={i} className="mr-3 inline-block">
              {g.padEnd(4, "•")}
            </span>
          ))}
        </div>
        <div className="flex items-end justify-between text-[10px] uppercase tracking-[0.16em] text-ivory/60">
          <div>
            <div>Cardholder</div>
            <div className="mt-1 font-sans text-[12px] tracking-normal text-ivory">
              {name || "—"}
            </div>
          </div>
          <div className="text-right">
            <div>Expires</div>
            <div className="mt-1 font-mono text-[12px] tracking-normal text-ivory">
              {exp || "MM / YY"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function formatCardForDisplay(v: string) {
  const padded = v.padEnd(16, " ").slice(0, 16);
  return [padded.slice(0, 4), padded.slice(4, 8), padded.slice(8, 12), padded.slice(12, 16)];
}
function formatExpiryForDisplay(d: string) {
  const v = (d ?? "").replace(/\D/g, "");
  if (v.length < 3) return v;
  return `${v.slice(0, 2)} / ${v.slice(2, 4)}`;
}

const OrderSummary = () => (
  <div className="rounded-md border border-line bg-paper/40 p-5">
    <div className="flex items-baseline justify-between">
      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-mute">Order</span>
      <span className="font-mono text-[11px] text-mute">No. 042</span>
    </div>
    <div className="mt-4 flex items-baseline justify-between">
      <div>
        <div className="font-display text-[26px] italic leading-none text-ink">{PLAN.name}</div>
        <div className="mt-1 text-[12px] text-mute capitalize">{PLAN.cadence} subscription</div>
      </div>
      <div className="text-right">
        <div className="font-display text-[28px] leading-none text-ink">${PLAN.price}</div>
        <div className="mt-1 text-[11px] text-mute">/ month</div>
      </div>
    </div>
    <ul className="mt-5 space-y-2 border-t border-line pt-4">
      {PLAN.features.map((f) => (
        <li key={f} className="flex items-center gap-2 text-[13px] text-ink/80">
          <span className="inline-block h-1 w-1 rounded-full bg-ink/60" />
          {f}
        </li>
      ))}
    </ul>
  </div>
);

const DemoBar = ({
  onFill,
  onBreak,
  onClear,
}: {
  onFill: () => void;
  onBreak: () => void;
  onClear: () => void;
}) => (
  <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed border-line-strong bg-paper/50 px-3 py-2 text-[12px] text-mute">
    <span className="font-mono uppercase tracking-[0.12em] text-mute/80">demo</span>
    <span className="h-3 w-px bg-line-strong" />
    <button onClick={onFill} type="button" className="rounded px-2 py-1 text-ink/80 transition-colors hover:bg-ink/[0.04] hover:text-ink">
      Fill valid
    </button>
    <button onClick={onBreak} type="button" className="rounded px-2 py-1 text-ink/80 transition-colors hover:bg-ink/[0.04] hover:text-ink">
      Trigger errors
    </button>
    <button onClick={onClear} type="button" className="rounded px-2 py-1 text-ink/80 transition-colors hover:bg-ink/[0.04] hover:text-ink">
      Clear
    </button>
  </div>
);

const ReceiptCard = ({ data, onReset }: { data: FormData; onReset: () => void }) => (
  <AnimatePresence>
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className="relative overflow-hidden rounded-lg border border-line-strong bg-ivory p-10 text-center"
    >
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-moss/10 text-moss">
        <CheckCircle2 className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <p className="mb-2 font-display text-[40px] italic leading-tight text-ink">
        Payment confirmed.
      </p>
      <p className="mx-auto max-w-[42ch] text-[14px] leading-relaxed text-mute">
        Thanks, {data.cardholder.split(" ")[0]}. We charged{" "}
        <span className="text-ink">${PLAN.price}.00</span> to the card ending in{" "}
        <span className="font-mono text-ink">{data.cardNumber.slice(-4)}</span>.
        A receipt is on its way.
      </p>
      <div className="mt-7 inline-flex">
        <Button variant="outline" onClick={onReset}>
          New payment
        </Button>
      </div>
    </motion.div>
  </AnimatePresence>
);
