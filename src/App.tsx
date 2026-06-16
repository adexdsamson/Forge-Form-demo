import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Github, ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { SingleForm } from "@/forms/SingleForm";
import { MultiStepForm } from "@/forms/MultiStepForm";
import { PaymentForm } from "@/forms/PaymentForm";
import { cn } from "@/lib/cn";

type TabKey = "multi" | "single" | "payment";

const TABS: { key: TabKey; index: string; label: string; sub: string }[] = [
  { key: "multi", index: "B", label: "Multi-step", sub: "Wizard, conditional, review" },
  { key: "single", index: "A", label: "Single form", sub: "Sign-up · contact" },
  { key: "payment", index: "C", label: "Payment", sub: "Checkout · subscription" },
];

export default function App() {
  const [tab, setTab] = useState<TabKey>("multi");

  return (
    <div className="relative min-h-screen">
      <Header tab={tab} setTab={setTab} />

      <main className="mx-auto max-w-6xl px-6 pb-32 pt-12 sm:px-10">
        <Hero />

        <TabBar tab={tab} setTab={setTab} />

        <section className="relative mt-12 rounded-xl border border-line-strong/70 bg-ivory/70 p-6 shadow-[0_30px_80px_-50px_rgba(15,15,15,0.25)] sm:p-10 lg:p-14">
          <span className="absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-ink/20 to-transparent" />
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            >
              {tab === "multi" && <MultiStepForm />}
              {tab === "single" && <SingleForm />}
              {tab === "payment" && <PaymentForm />}
            </motion.div>
          </AnimatePresence>
        </section>

        <Footer />
      </main>
    </div>
  );
}

const Header = ({ tab, setTab }: { tab: TabKey; setTab: (t: TabKey) => void }) => (
  <header className="sticky top-0 z-30 border-b border-line/60 bg-ivory/80 backdrop-blur-md">
    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-10">
      <Wordmark />
      <nav className="hidden items-center gap-1 md:flex">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "relative rounded-md px-3 py-2 text-[13px] transition-colors duration-150",
              tab === t.key ? "text-ink" : "text-mute hover:text-ink"
            )}
          >
            <span className="font-mono text-[10px] tracking-[0.18em] text-mute/70">{t.index}</span>
            <span className="ml-2">{t.label}</span>
            {tab === t.key && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-2 -bottom-px h-px bg-ink"
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              />
            )}
          </button>
        ))}
      </nav>
      <a
        href="https://www.npmjs.com/package/@adexdsamson/forge"
        target="_blank"
        rel="noreferrer noopener"
        className="hidden items-center gap-1.5 rounded-md border border-line bg-ivory px-3 py-2 text-[12px] text-ink/80 transition-colors hover:border-line-strong hover:text-ink md:inline-flex"
      >
        <Github className="h-3.5 w-3.5" />
        Forge on npm
        <ArrowUpRight className="h-3 w-3 opacity-60" />
      </a>
    </div>
  </header>
);

const Hero = () => (
  <div className="grain relative isolate overflow-hidden">
    <div className="grid items-end gap-8 sm:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-5">
        <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-mute">
          <span className="inline-block h-px w-8 bg-line-strong" />
          A forms showcase, built with Forge
        </span>
        <h1 className="font-display text-[clamp(48px,8vw,96px)] leading-[0.98] tracking-[-0.02em] text-ink">
          Forms, <em className="italic">refined.</em>
        </h1>
        <p className="max-w-[58ch] text-[16px] leading-relaxed text-mute">
          Vellum is a fictional fintech we invented to put a real form library
          through its paces. Three showcases, one type-safe schema each, built
          on <span className="font-mono text-ink">@adexdsamson/forge</span> and
          react-hook-form. Every interaction below is real.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 self-end sm:gap-4">
        <Metric k="Forms" v="3" />
        <Metric k="Schemas" v="Zod" />
        <Metric k="Library" v="Forge 1.1" />
        <Metric k="Deps" v="Lean" />
      </div>
    </div>
  </div>
);

const Metric = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-md border border-line bg-paper/40 p-4">
    <div className="text-[10px] uppercase tracking-[0.16em] text-mute">{k}</div>
    <div className="mt-1 font-display text-[26px] italic leading-none text-ink">{v}</div>
  </div>
);

const TabBar = ({ tab, setTab }: { tab: TabKey; setTab: (t: TabKey) => void }) => (
  <div className="mt-14 grid grid-cols-1 gap-2 sm:grid-cols-3">
    {TABS.map((t) => {
      const active = tab === t.key;
      return (
        <button
          key={t.key}
          onClick={() => setTab(t.key)}
          className={cn(
            "group relative flex items-center justify-between gap-3 rounded-md border px-4 py-4 text-left transition-[border-color,background] duration-150",
            active
              ? "border-ink bg-ivory shadow-[0_0_0_4px_rgba(15,15,15,0.04)]"
              : "border-line bg-ivory/40 hover:border-line-strong"
          )}
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[10px] tracking-[0.18em] text-mute">
              SHOWCASE {t.index}
            </span>
            <span className="font-display text-[20px] italic text-ink">{t.label}</span>
            <span className="text-[12px] text-mute">{t.sub}</span>
          </div>
          <span
            className={cn(
              "mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
              active ? "border-ink bg-ink text-ivory" : "border-line-strong text-mute"
            )}
          >
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </button>
      );
    })}
  </div>
);

const Footer = () => (
  <footer className="mt-24 flex flex-col gap-3 border-t border-line pt-8 text-[12px] text-mute sm:flex-row sm:items-center sm:justify-between">
    <div className="flex items-center gap-3">
      <Wordmark className="opacity-80" />
      <span className="hidden sm:inline">·</span>
      <span>Fictional brand, real library.</span>
    </div>
    <div className="flex items-center gap-4">
      <span className="font-mono uppercase tracking-[0.14em]">v0.1 · {new Date().getFullYear()}</span>
    </div>
  </footer>
);
