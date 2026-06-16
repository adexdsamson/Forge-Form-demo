import { useState } from "react";
import { Forge, Forger, useForge } from "@adexdsamson/forge";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, User, Sparkles, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Checkbox,
  PasswordField,
  PhoneField,
  SelectField,
  TextArea,
  TextField,
} from "@/components/inputs";
import { Button } from "@/components/Button";
import { Eyebrow } from "@/components/brand";

const schema = z.object({
  fullName: z
    .string()
    .min(2, "Please tell us your full name.")
    .max(80, "That's a bit long."),
  email: z.string().email("That doesn't look like a valid email."),
  phone: z.string().regex(/^\d{10}$/, "Enter a 10-digit phone number."),
  password: z
    .string()
    .min(8, "At least 8 characters.")
    .regex(/[A-Z]/, "Add an uppercase letter.")
    .regex(/\d/, "Add a number."),
  country: z.string().min(1, "Choose your country."),
  bio: z.string().max(280, "Keep it under 280 characters.").optional().or(z.literal("")),
  newsletter: z.boolean().optional(),
  terms: z.literal(true, {
    errorMap: () => ({ message: "Please accept the terms to continue." }),
  }),
});

type FormData = z.infer<typeof schema>;

const COUNTRIES = [
  { value: "us", label: "United States" },
  { value: "ca", label: "Canada" },
  { value: "uk", label: "United Kingdom" },
  { value: "ng", label: "Nigeria" },
  { value: "de", label: "Germany" },
  { value: "fr", label: "France" },
  { value: "jp", label: "Japan" },
  { value: "au", label: "Australia" },
];

const DEMO_VALID: FormData = {
  fullName: "Mira Halvorsen",
  email: "mira@vellum.demo",
  phone: "4155550178",
  password: "Atlas-94-Quiet",
  country: "us",
  bio: "Designer-engineer building quiet, useful interfaces.",
  newsletter: true,
  terms: true,
};

const DEMO_INVALID = {
  fullName: "M",
  email: "not-an-email",
  phone: "123",
  password: "abc",
  country: "",
  bio: "",
  newsletter: false,
  terms: false,
} as unknown as FormData;

export function SingleForm() {
  const [submitted, setSubmitted] = useState<FormData | null>(null);

  const { control, reset, formState } = useForge<FormData>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      country: "",
      bio: "",
      newsletter: false,
      terms: false as unknown as true,
    },
  });

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 900));
    setSubmitted(data);
  };

  if (submitted) {
    return <SuccessCard data={submitted} onReset={() => { setSubmitted(null); reset(); }} />;
  }

  return (
    <div className="relative">
      <div className="mb-8 flex flex-col gap-3">
        <Eyebrow>01 · Single form</Eyebrow>
        <h2 className="font-display text-[44px] leading-[1.05] tracking-[-0.01em] text-ink">
          Create your <em className="italic">Vellum</em> account.
        </h2>
        <p className="max-w-[52ch] text-[15px] leading-relaxed text-mute">
          One screen, eight fields, zero friction. Type-safe with a Zod schema —
          errors appear on blur, the submit state is owned by Forge.
        </p>
      </div>

      <DemoBar
        onFill={() => reset(DEMO_VALID)}
        onBreak={() => reset(DEMO_INVALID)}
        onClear={() => reset()}
      />

      <Forge control={control} onSubmit={onSubmit} noValidate className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Forger
            name="fullName"
            component={TextField}
            label="Full name"
            placeholder="Mira Halvorsen"
            leading={<User className="h-4 w-4" />}
            autoComplete="name"
          />
        </div>
        <Forger
          name="email"
          component={TextField}
          label="Email"
          type="email"
          placeholder="you@studio.com"
          leading={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />
        <Forger name="phone" component={PhoneField} label="Phone" />
        <Forger
          name="password"
          component={PasswordField}
          label="Password"
          placeholder="At least 8 characters"
        />
        <Forger
          name="country"
          component={SelectField}
          label="Country"
          placeholder="Where are you based?"
          options={COUNTRIES}
        />
        <div className="sm:col-span-2">
          <Forger
            name="bio"
            component={TextArea}
            label="Short bio"
            placeholder="A sentence or two about your work…"
            rows={3}
            maxLength={280}
          />
        </div>
        <div className="sm:col-span-2 flex flex-col gap-3">
          <Forger
            name="newsletter"
            component={Checkbox}
            label="Send me thoughtful updates"
            description="One email per month. No marketing pixels."
          />
          <Forger
            name="terms"
            component={Checkbox}
            label="I agree to Vellum's Terms and Privacy."
            description="You can revoke consent any time from settings."
          />
        </div>

        <div className="sm:col-span-2 mt-2 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-mute">
            Protected by Vellum's silent verification — no captchas, ever.
          </p>
          <Button
            type="submit"
            size="lg"
            loading={formState.isSubmitting}
            trailing={!formState.isSubmitting && <Sparkles className="h-4 w-4" />}
          >
            {formState.isSubmitting ? "Creating account…" : "Create account"}
          </Button>
        </div>
      </Forge>
    </div>
  );
}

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

const SuccessCard = ({ data, onReset }: { data: FormData; onReset: () => void }) => (
  <AnimatePresence>
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="relative overflow-hidden rounded-lg border border-line-strong bg-ivory p-10 text-center"
    >
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-moss/10 text-moss">
        <CheckCircle2 className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <p className="mb-2 font-display text-[36px] italic leading-tight text-ink">
        Welcome, {data.fullName.split(" ")[0]}.
      </p>
      <p className="mx-auto max-w-[42ch] text-[14px] leading-relaxed text-mute">
        We've sent a confirmation to <span className="text-ink">{data.email}</span>.
        Your account is ready when you are.
      </p>
      <div className="mt-7 inline-flex">
        <Button variant="outline" onClick={onReset}>
          Submit another
        </Button>
      </div>
    </motion.div>
  </AnimatePresence>
);
