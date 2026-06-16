import { useState } from "react";
import { Forge, Forger, useForge } from "@adexdsamson/forge";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Mail,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Checkbox,
  PasswordField,
  RadioCards,
  SelectField,
  TextArea,
  TextField,
} from "@/components/inputs";
import { Button } from "@/components/Button";
import { Eyebrow } from "@/components/brand";
import { cn } from "@/lib/cn";

const schema = z.object({
  // Step 1 — Account
  email: z.string().email("Enter a valid email."),
  password: z
    .string()
    .min(8, "At least 8 characters.")
    .regex(/[A-Z]/, "Add an uppercase letter.")
    .regex(/\d/, "Add a number."),
  accountType: z.enum(["personal", "business"], {
    errorMap: () => ({ message: "Pick an account type." }),
  }),

  // Step 2 — Profile (conditional on accountType)
  fullName: z.string().min(2, "Required."),
  companyName: z.string().optional(),
  industry: z.string().optional(),
  teamSize: z.string().optional(),
  monthlyVolume: z.string().min(1, "Estimate your monthly volume."),
  about: z.string().max(280).optional().or(z.literal("")),

  // Step 3 — Review
  consent: z.literal(true, {
    errorMap: () => ({ message: "Please confirm to continue." }),
  }),
}).superRefine((data, ctx) => {
  if (data.accountType === "business") {
    if (!data.companyName || data.companyName.length < 2) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["companyName"], message: "Company name is required." });
    }
    if (!data.industry) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["industry"], message: "Pick an industry." });
    }
    if (!data.teamSize) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["teamSize"], message: "Pick a team size." });
    }
  }
});

type FormData = z.infer<typeof schema>;

const STEPS = [
  { id: 0, label: "Account", helper: "Sign-in essentials" },
  { id: 1, label: "Profile", helper: "Tell us about you" },
  { id: 2, label: "Review", helper: "Confirm and finish" },
] as const;

const FIELDS_PER_STEP: Record<number, (keyof FormData)[]> = {
  0: ["email", "password", "accountType"],
  1: ["fullName", "companyName", "industry", "teamSize", "monthlyVolume", "about"],
  2: ["consent"],
};

const INDUSTRIES = [
  { value: "fintech", label: "Fintech" },
  { value: "saas", label: "SaaS" },
  { value: "marketplace", label: "Marketplace" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "healthcare", label: "Healthcare" },
  { value: "other", label: "Other" },
];
const TEAM_SIZES = [
  { value: "solo", label: "Just me" },
  { value: "2-10", label: "2 – 10" },
  { value: "11-50", label: "11 – 50" },
  { value: "51-200", label: "51 – 200" },
  { value: "200+", label: "200+" },
];
const VOLUMES = [
  { value: "<10k", label: "Under $10K" },
  { value: "10-50k", label: "$10K – $50K" },
  { value: "50-250k", label: "$50K – $250K" },
  { value: "250k-1m", label: "$250K – $1M" },
  { value: "1m+", label: "$1M+" },
];

const DEMO_PERSONAL: FormData = {
  email: "ada@vellum.demo",
  password: "Lighthouse-1843",
  accountType: "personal",
  fullName: "Ada Brennan",
  companyName: "",
  industry: "",
  teamSize: "",
  monthlyVolume: "10-50k",
  about: "Independent consultant, mostly fintech ops audits.",
  consent: true,
};

const DEMO_BUSINESS: FormData = {
  email: "ops@harborlane.demo",
  password: "Compass-Bridge-2024",
  accountType: "business",
  fullName: "Marcus Okafor",
  companyName: "Harborlane Capital",
  industry: "fintech",
  teamSize: "11-50",
  monthlyVolume: "250k-1m",
  about: "Late-stage liquidity infrastructure for emerging-market funds.",
  consent: true,
};

export function MultiStepForm() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<FormData | null>(null);

  const { control, reset, trigger, getValues, watch, formState } = useForge<FormData>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
      accountType: undefined as unknown as FormData["accountType"],
      fullName: "",
      companyName: "",
      industry: "",
      teamSize: "",
      monthlyVolume: "",
      about: "",
      consent: false as unknown as true,
    },
  });

  const accountType = watch("accountType");

  const next = async () => {
    const fields = FIELDS_PER_STEP[step];
    const ok = await trigger(fields as (keyof FormData)[]);
    if (ok) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => setStep((s) => Math.max(s - 1, 0));

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 1100));
    setDone(data);
  };

  if (done) return <FinishedCard data={done} onReset={() => { setDone(null); setStep(0); reset(); }} />;

  return (
    <div className="relative">
      <div className="mb-8 flex flex-col gap-3">
        <Eyebrow>02 · Multi-step</Eyebrow>
        <h2 className="font-display text-[44px] leading-[1.05] tracking-[-0.01em] text-ink">
          Onboard in <em className="italic">three</em> calm steps.
        </h2>
        <p className="max-w-[58ch] text-[15px] leading-relaxed text-mute">
          A wizard that reveals just what's needed at each step. Per-step Zod
          validation, conditional fields for businesses, and a final review
          that lets you edit before you commit.
        </p>
      </div>

      <DemoBar
        onPersonal={() => { reset(DEMO_PERSONAL); setStep(0); }}
        onBusiness={() => { reset(DEMO_BUSINESS); setStep(0); }}
        onClear={() => { reset(); setStep(0); }}
      />

      <Stepper step={step} />

      <Forge control={control} onSubmit={onSubmit} noValidate className="mt-8">
        <div className="relative min-h-[420px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16, filter: "blur(2px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -16, filter: "blur(2px)" }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            >
              {step === 0 && <StepAccount />}
              {step === 1 && <StepProfile accountType={accountType} />}
              {step === 2 && <StepReview values={getValues()} onEdit={(s) => setStep(s)} />}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-line pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={back}
            disabled={step === 0}
            leading={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" size="lg" onClick={next} trailing={<ArrowRight className="h-4 w-4" />}>
              Continue
            </Button>
          ) : (
            <Button
              type="submit"
              size="lg"
              loading={formState.isSubmitting}
              trailing={!formState.isSubmitting && <Sparkles className="h-4 w-4" />}
            >
              {formState.isSubmitting ? "Finalizing…" : "Open my account"}
            </Button>
          )}
        </div>
      </Forge>
    </div>
  );
}

const Stepper = ({ step }: { step: number }) => (
  <ol className="mt-2 grid grid-cols-3 gap-3">
    {STEPS.map((s, i) => {
      const state = i < step ? "done" : i === step ? "current" : "todo";
      return (
        <li key={s.id} className="flex flex-col gap-2">
          <div
            className={cn(
              "h-[3px] w-full rounded-full transition-[background-color] duration-300",
              state === "done" && "bg-ink",
              state === "current" && "bg-ink",
              state === "todo" && "bg-line"
            )}
          />
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                "font-mono text-[11px] tracking-[0.12em] transition-colors",
                state === "todo" ? "text-mute/60" : "text-ink"
              )}
            >
              0{i + 1}
            </span>
            <span
              className={cn(
                "text-[13px] font-medium transition-colors",
                state === "todo" ? "text-mute/70" : "text-ink"
              )}
            >
              {s.label}
            </span>
          </div>
          <span className="text-[11px] text-mute">{s.helper}</span>
        </li>
      );
    })}
  </ol>
);

const StepAccount = () => (
  <div className="grid gap-5">
    <Forger
      name="email"
      component={TextField}
      label="Work email"
      type="email"
      placeholder="you@company.com"
      leading={<Mail className="h-4 w-4" />}
      autoComplete="email"
    />
    <Forger
      name="password"
      component={PasswordField}
      label="Password"
      placeholder="A memorable phrase you don't reuse"
    />
    <Forger
      name="accountType"
      component={RadioCards}
      label="What kind of account?"
      options={[
        {
          value: "personal",
          title: "Personal",
          description: "For freelancers and individuals.",
          icon: <User className="h-4 w-4" />,
        },
        {
          value: "business",
          title: "Business",
          description: "For teams and registered entities.",
          icon: <Building2 className="h-4 w-4" />,
        },
      ]}
    />
  </div>
);

const StepProfile = ({ accountType }: { accountType?: "personal" | "business" }) => {
  const isBusiness = accountType === "business";
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Forger
          name="fullName"
          component={TextField}
          label="Your name"
          placeholder="As it appears on your ID"
          leading={<User className="h-4 w-4" />}
        />
      </div>
      <AnimatePresence initial={false}>
        {isBusiness && (
          <motion.div
            key="biz-fields"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="sm:col-span-2 grid grid-cols-1 gap-5 sm:grid-cols-2 overflow-hidden"
          >
            <div className="sm:col-span-2">
              <Forger
                name="companyName"
                component={TextField}
                label="Company"
                placeholder="Registered legal name"
                leading={<Building2 className="h-4 w-4" />}
              />
            </div>
            <Forger
              name="industry"
              component={SelectField}
              label="Industry"
              placeholder="Choose an industry"
              options={INDUSTRIES}
            />
            <Forger
              name="teamSize"
              component={SelectField}
              label="Team size"
              placeholder="How many people?"
              options={TEAM_SIZES}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div className={isBusiness ? "sm:col-span-2" : "sm:col-span-2"}>
        <Forger
          name="monthlyVolume"
          component={SelectField}
          label={isBusiness ? "Expected monthly volume" : "Monthly personal volume"}
          placeholder="Pick a range"
          options={VOLUMES}
        />
      </div>
      <div className="sm:col-span-2">
        <Forger
          name="about"
          component={TextArea}
          label="What will you use Vellum for?"
          placeholder="Optional — a sentence helps us tune your dashboard."
          rows={3}
          maxLength={280}
        />
      </div>
    </div>
  );
};

const StepReview = ({ values, onEdit }: { values: FormData; onEdit: (step: number) => void }) => (
  <div className="grid gap-5">
    <ReviewSection title="Account" onEdit={() => onEdit(0)}>
      <Row k="Email" v={values.email} />
      <Row k="Account type" v={values.accountType === "business" ? "Business" : "Personal"} />
    </ReviewSection>

    <ReviewSection title="Profile" onEdit={() => onEdit(1)}>
      <Row k="Name" v={values.fullName} />
      {values.accountType === "business" && (
        <>
          <Row k="Company" v={values.companyName ?? "—"} />
          <Row k="Industry" v={prettify(values.industry, INDUSTRIES)} />
          <Row k="Team size" v={prettify(values.teamSize, TEAM_SIZES)} />
        </>
      )}
      <Row k="Monthly volume" v={prettify(values.monthlyVolume, VOLUMES)} />
      {values.about && <Row k="Notes" v={values.about} />}
    </ReviewSection>

    <div className="mt-2">
      <Forger
        name="consent"
        component={Checkbox}
        label="Everything above is accurate."
        description="By continuing you accept the Vellum Master Services Agreement."
      />
    </div>
  </div>
);

const ReviewSection = ({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) => (
  <div className="overflow-hidden rounded-md border border-line bg-paper/40">
    <div className="flex items-center justify-between border-b border-line bg-ivory/60 px-4 py-3">
      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-mute">{title}</span>
      <button
        type="button"
        onClick={onEdit}
        className="text-[12px] text-ink/70 underline-offset-4 transition-colors hover:text-ink hover:underline"
      >
        Edit
      </button>
    </div>
    <dl className="divide-y divide-line">{children}</dl>
  </div>
);

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="grid grid-cols-3 items-baseline gap-4 px-4 py-3">
    <dt className="text-[12px] text-mute">{k}</dt>
    <dd className="col-span-2 text-[14px] text-ink">{v}</dd>
  </div>
);

const prettify = (val: string | undefined, opts: { value: string; label: string }[]) =>
  opts.find((o) => o.value === val)?.label ?? "—";

const DemoBar = ({
  onPersonal,
  onBusiness,
  onClear,
}: {
  onPersonal: () => void;
  onBusiness: () => void;
  onClear: () => void;
}) => (
  <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed border-line-strong bg-paper/50 px-3 py-2 text-[12px] text-mute">
    <span className="font-mono uppercase tracking-[0.12em] text-mute/80">demo</span>
    <span className="h-3 w-px bg-line-strong" />
    <button onClick={onPersonal} type="button" className="rounded px-2 py-1 text-ink/80 transition-colors hover:bg-ink/[0.04] hover:text-ink">
      Personal preset
    </button>
    <button onClick={onBusiness} type="button" className="rounded px-2 py-1 text-ink/80 transition-colors hover:bg-ink/[0.04] hover:text-ink">
      Business preset
    </button>
    <button onClick={onClear} type="button" className="rounded px-2 py-1 text-ink/80 transition-colors hover:bg-ink/[0.04] hover:text-ink">
      Clear
    </button>
  </div>
);

const FinishedCard = ({ data, onReset }: { data: FormData; onReset: () => void }) => (
  <motion.div
    initial={{ opacity: 0, y: 8, scale: 0.99 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
    className="relative overflow-hidden rounded-lg border border-line-strong bg-ivory"
  >
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-moss/60 to-transparent" />
    <div className="p-10 text-center">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-moss/10 text-moss">
        <CheckCircle2 className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <p className="mb-2 font-display text-[40px] italic leading-tight text-ink">
        You're in, {data.fullName.split(" ")[0]}.
      </p>
      <p className="mx-auto max-w-[44ch] text-[14px] leading-relaxed text-mute">
        We've provisioned a {data.accountType} workspace and emailed setup
        instructions to <span className="text-ink">{data.email}</span>.
      </p>
      <div className="mx-auto mt-7 grid max-w-md grid-cols-3 gap-4 text-left">
        <Stat icon={<Mail className="h-3.5 w-3.5" />} label="Confirmation" value="Sent" />
        <Stat icon={<Wallet className="h-3.5 w-3.5" />} label="Account" value={data.accountType === "business" ? "Business" : "Personal"} />
        <Stat icon={<Sparkles className="h-3.5 w-3.5" />} label="Tier" value="Atelier" />
      </div>
      <div className="mt-7 inline-flex">
        <Button variant="outline" onClick={onReset}>
          Run it again
        </Button>
      </div>
    </div>
  </motion.div>
);

const Stat = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="rounded-md border border-line bg-paper/40 p-3">
    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-mute">
      {icon}
      {label}
    </div>
    <div className="mt-1 font-display text-[18px] italic text-ink">{value}</div>
  </div>
);
