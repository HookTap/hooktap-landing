"use client";

import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  Code,
  Copy,
  Download,
  Eye,
  Layers,
  LayoutGrid,
  Link as LinkIcon,
  List,
  Mail,
  MessageSquare,
  Minus,
  Plus,
  Server,
  Sparkles,
  Users,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { WebhookModal } from "@/app/components/WebhookModal";
import { CURL, GITHUB, JS, PYTHON } from "@/app/lib/codeExamples";

const PixelBlast = dynamic(() => import("@/app/components/PixelBlast"), {
  ssr: false,
});

/*
  Design read: developer-tool landing (Vercel / Linear / Resend register).
  Dials: DESIGN_VARIANCE 5, MOTION_INTENSITY 3, VISUAL_DENSITY 4.
  Layout: one container and one left edge; every section uses <Block> (hairline, title, sub, content).
  Colour: near-black + neutral greys; brand red only for small accents and the primary button.
  Radius: cards 1rem, every interactive control is a full pill.
*/

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const CONTAINER = "mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10";
const CARD = "rounded-2xl bg-[#0e0e0e] ring-1 ring-white/[0.08]";
const BTN_SECONDARY =
  "btn rounded-full border-white/15 bg-white/[0.03] px-5 font-medium text-white hover:border-white/30 hover:bg-white/[0.06]";

const FEATURE_ICONS: LucideIcon[] = [Bell, List, Eye, Users, LayoutGrid, Sparkles, Code, Layers];
const ALT_ICONS: LucideIcon[] = [MessageSquare, Mail, Server, Building2];
const USE_CASE_ICONS: LucideIcon[] = [Server, Sparkles, Bell, Workflow];
const STEP_ICONS: LucideIcon[] = [Download, LinkIcon, Bell];

// Features shown with a real app screenshot; the rest go into the feature grid
const SHOWCASE = [
  { index: 1, image: "/landing/phone-feed.jpg", altIndex: 1 },
  { index: 3, image: "/landing/phone-share.jpg", altIndex: 2 },
];
const SHOWCASE_SET = new Set(SHOWCASE.map((f) => f.index));

const CODE_TABS = [
  { id: "curl", label: "cURL", code: CURL },
  { id: "github", label: "GitHub Actions", code: GITHUB },
  { id: "js", label: "Node.js", code: JS },
  { id: "python", label: "Python", code: PYTHON },
];

const compatibilityItems = [
  { label: "GitHub Actions", logo: "/icons/github.svg" },
  { label: "GitLab CI", logo: "/icons/gitlab.svg" },
  { label: "Bitbucket Pipelines", logo: "/icons/bitbucket.svg" },
  { label: "Zapier", logo: "/icons/zapier.svg" },
  { label: "Make", logo: "/icons/make.svg" },
  { label: "n8n", logo: "/icons/n8n.svg" },
  { label: "Grafana", logo: "/icons/grafanalabs.svg" },
  { label: "PagerDuty", logo: "/icons/pagerduty.svg" },
  { label: "cURL", logo: "/icons/curl.svg" },
  { label: "Node.js", logo: "/icons/nodejs.svg" },
];

// ── Building blocks ──────────────────────────────────────────────────────────

function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

// The one section template used for everything below the hero
function Block({ id, title, sub, children }: { id?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-white/[0.08]">
      <div className={`${CONTAINER} py-20 md:py-28`}>
        <Reveal>
          <h2 className="t-section max-w-[24ch]">{title}</h2>
          {sub && <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-white/60 md:text-lg">{sub}</p>}
        </Reveal>
        {children && <div className="mt-10 md:mt-14">{children}</div>}
      </div>
    </section>
  );
}

// Real, copyable code samples (same source as the developer guide)
function CodeTabs({ copyLabel, copiedLabel }: { copyLabel: string; copiedLabel: string }) {
  const [active, setActive] = useState(CODE_TABS[0].id);
  const [copied, setCopied] = useState(false);
  const tab = CODE_TABS.find((t) => t.id === active) ?? CODE_TABS[0];

  async function copy() {
    try {
      await navigator.clipboard.writeText(tab.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={`${CARD} overflow-hidden shadow-2xl shadow-black/60`}>
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pl-2 pr-2">
        <div role="tablist" aria-label="Code examples" className="flex min-w-0 overflow-x-auto">
          {CODE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === active}
              aria-controls="code-panel"
              onClick={() => setActive(t.id)}
              className={`shrink-0 border-b-2 px-3 py-3 text-[13px] transition-colors ${
                t.id === active ? "border-[var(--red)] text-white" : "border-transparent text-white/50 hover:text-white/80"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={copyLabel}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          {copied ? <Check aria-hidden className="h-4 w-4 text-[var(--red)]" /> : <Copy aria-hidden className="h-4 w-4" />}
        </button>
        <span aria-live="polite" className="sr-only">
          {copied ? copiedLabel : ""}
        </span>
      </div>
      <pre
        id="code-panel"
        role="tabpanel"
        translate="no"
        className="h-[260px] overflow-auto p-5 font-mono text-[12.5px] leading-6 text-white/85"
      >
        <code>{tab.code}</code>
      </pre>
    </div>
  );
}

// Pricing feature strings are prefixed with "+ " (included) or "- " (not included)
function PlanFeatures({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2.5 text-sm text-white/75">
      {items.map((raw, i) => {
        const excluded = raw.startsWith("- ");
        const text = raw.replace(/^[+-] /, "");
        return (
          <li key={i} className={`flex items-start gap-2.5 ${excluded ? "text-white/35" : ""}`}>
            {excluded ? (
              <Minus aria-hidden className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
            ) : (
              <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--red)]" strokeWidth={2} />
            )}
            <span>
              {excluded && <span className="sr-only">Not included: </span>}
              {text}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export function LandingPageClient({
  locale,
  blogSection,
}: {
  locale: string;
  blogSection: React.ReactNode;
}) {
  const t = useTranslations();

  const heroHeadline = t("hero.headline");
  const accentMatch = heroHeadline.match(/^(.*?)(In (?:Real Time|Echtzeit)\.)$/);
  const headlineLead = accentMatch?.[1].trim() ?? heroHeadline;
  const headlineAccent = accentMatch?.[2] ?? "";

  const featureTexts = t.raw("features.items") as { title: string; body: string }[];
  const imageAlts = t.raw("features.images") as string[];
  const showcase = SHOWCASE.map((f) => ({ ...f, ...featureTexts[f.index], alt: imageAlts[f.altIndex] }));
  const gridFeatures = featureTexts
    .map((f, index) => ({ ...f, icon: FEATURE_ICONS[index], index }))
    .filter((f) => !SHOWCASE_SET.has(f.index));

  const useCases = (t.raw("useCases.groups") as { title: string; items: string[] }[]).map((group, i) => ({
    title: group.title,
    // Every item ends in "-> Notification"; show only the trigger
    triggers: group.items.map((item) => item.split("->")[0].trim()),
    icon: USE_CASE_ICONS[i],
  }));

  const steps = (t.raw("how.steps") as { title: string; text: string }[]).map((s, i) => ({ ...s, icon: STEP_ICONS[i] }));
  const faqItems = t.raw("faq.items") as { q: string; a: string }[];
  const plans = [
    { key: "free", featured: false },
    { key: "monthly", featured: false },
    { key: "lifetime", featured: true },
  ] as const;

  const copyLabel = locale === "de" ? "Code kopieren" : "Copy code";
  const copiedLabel = locale === "de" ? "Kopiert" : "Copied";

  return (
    <MotionConfig reducedMotion="user">
      <main id="main" className="relative overflow-x-clip">

        {/* ── Hero: claim left, real code + real device right ──────────────── */}
        <section id="overview" className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
            <div className="dot-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent_80%)]" />
            <div className="absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]">
              <PixelBlast
                variant="circle"
                color="#b91c1c"
                pixelSize={3.6}
                patternScale={1.65}
                patternDensity={1.05}
                antialias={false}
                liquid={false}
                enableRipples={false}
                noiseAmount={0}
                speed={0.3}
                edgeFade={0}
                autoPauseOffscreen
                transparent
              />
            </div>
          </div>

          <div className={`${CONTAINER} relative z-10 grid items-center gap-14 pt-16 pb-20 md:pt-24 lg:grid-cols-2 lg:gap-12 lg:pb-24`}>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <h1 className="t-hero">
                {headlineLead} <span className="text-[var(--red)]">{headlineAccent}</span>
              </h1>
              <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-white/65">{t("hero.sub")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#cta" className="btn btn-primary rounded-full px-5 font-medium">
                  {t("hero.ctaPrimary")}
                </a>
                <Link href="/dev" className={BTN_SECONDARY}>
                  {t("hero.ctaDocs")}
                </Link>
              </div>
              <p className="mt-6 text-sm text-white/45">{t("cta.noAccount")}</p>
            </motion.div>

            <motion.div
              className="relative min-w-0 lg:h-[560px]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 }}
            >
              <Image
                src="/landing/phone-lockscreen-frame.jpg"
                alt={imageAlts[0]}
                width={460}
                height={930}
                priority
                sizes="(min-width: 1024px) 270px, 0px"
                // Corner radius matches the device frame so no background shows at the corners
                style={{ borderRadius: "14.5% / 7.2%" }}
                className="absolute right-0 top-0 hidden h-[80%] w-auto lg:block"
              />
              <div className="relative min-w-0 lg:absolute lg:bottom-0 lg:left-0 lg:w-[min(460px,82%)]">
                <CodeTabs copyLabel={copyLabel} copiedLabel={copiedLabel} />
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Integrations strip ───────────────────────────────────────────── */}
        <section id="compatibility" className="border-t border-white/[0.08]">
          <div className={`${CONTAINER} py-10`}>
            <p className="text-sm text-white/50">{t("compatibility.headline")}</p>
            <ul className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
              {compatibilityItems.map((item) => (
                <li key={item.label}>
                  <Image
                    src={item.logo}
                    alt={item.label}
                    title={item.label}
                    width={80}
                    height={80}
                    className="h-7 w-auto object-contain brightness-0 invert opacity-45 transition-opacity hover:opacity-90"
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Problem ──────────────────────────────────────────────────────── */}
        <Block title={t("problem.headline")} sub={t("problem.body")} />

        {/* ── How it works ─────────────────────────────────────────────────── */}
        <Block id="how" title={t("how.headline")} sub={t("how.sub")}>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <ol className="relative grid content-start gap-8 border-l border-white/[0.1] pl-8">
              {steps.map((step, idx) => (
                <li key={step.title} className="relative">
                  <span className="absolute -left-[3.05rem] top-0 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0e0e0e] text-white ring-1 ring-white/15">
                    <step.icon aria-hidden className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <Reveal delay={idx * 0.06}>
                    <h3 className="t-card">{step.title}</h3>
                    <p className="mt-2 max-w-[44ch] text-base leading-relaxed text-white/60">{step.text}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
            <Reveal className={`${CARD} self-start p-6 md:p-8`}>
              <p className="text-sm text-white/50">{t("how.urlLabel")}</p>
              <p translate="no" className="mt-3 break-all rounded-xl bg-black/40 px-4 py-3 font-mono text-sm text-white ring-1 ring-white/[0.06]">
                {t("how.urlValue")}
              </p>
              <p className="mt-4 text-sm text-white/55">{t("how.urlNote")}</p>
            </Reveal>
          </div>
        </Block>

        {/* ── Video ────────────────────────────────────────────────────────── */}
        <Block id="video" title={t("video.title")} sub={t("video.body")}>
          <Reveal>
            <video
              className={`${CARD} block aspect-video w-full bg-black`}
              src="/hooktap-explainer.mp4"
              poster="/hooktap-explainer-poster.jpg"
              width={1920}
              height={1080}
              controls
              playsInline
              preload="metadata"
              aria-label={t("video.title")}
            />
          </Reveal>
        </Block>

        {/* ── Features: two screenshot cards + feature grid ────────────────── */}
        <Block id="features" title={t("features.headline")} sub={t("features.sub")}>
          <div className="grid gap-5 md:grid-cols-2">
            {showcase.map((item, idx) => {
              const Icon = FEATURE_ICONS[item.index];
              return (
                <Reveal key={item.index} delay={idx * 0.06} className={`${CARD} flex flex-col overflow-hidden`}>
                  <div className="p-7">
                    <Icon aria-hidden className="h-5 w-5 text-[var(--red)]" strokeWidth={1.8} />
                    <h3 className="t-card mt-5">{item.title}</h3>
                    <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-white/60">{item.body}</p>
                  </div>
                  <div className="relative mt-auto h-[300px] overflow-hidden border-t border-white/[0.06] bg-[#212121]">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      width={620}
                      height={860}
                      sizes="(min-width: 768px) 320px, 70vw"
                      className="absolute left-1/2 top-6 w-[300px] max-w-none -translate-x-1/2"
                    />
                  </div>
                </Reveal>
              );
            })}
          </div>
          <div className="mt-5 grid gap-px overflow-hidden rounded-2xl bg-white/[0.08] ring-1 ring-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
            {gridFeatures.map((feature) => (
              <div key={feature.title} className="bg-[#0a0a0a] p-7">
                <feature.icon aria-hidden className="h-5 w-5 text-[var(--red)]" strokeWidth={1.8} />
                <h3 className="mt-5 text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{feature.body}</p>
              </div>
            ))}
          </div>
        </Block>

        {/* ── Why HookTap: neutral comparison ──────────────────────────────── */}
        <Block id="why" title={t("why.headline")} sub={t("why.sub")}>
          <div className="grid gap-px overflow-hidden rounded-2xl bg-white/[0.08] ring-1 ring-white/[0.08] md:grid-cols-2">
            {ALT_ICONS.map((AltIcon, idx) => (
              <div key={idx} className="bg-[#0a0a0a] p-7">
                <div className="flex items-center gap-3">
                  <AltIcon aria-hidden className="h-5 w-5 text-white/40" strokeWidth={1.8} />
                  <h3 className="text-base font-semibold text-white">{t(`why.alternatives.${idx}.title`)}</h3>
                </div>
                <p className="mt-1 pl-8 text-sm text-white/45">{t(`why.alternatives.${idx}.sub`)}</p>
                <ul className="mt-5 grid gap-2">
                  {[0, 1, 2, 3].map((j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-white/55">
                      <Minus aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-white/30" strokeWidth={2} />
                      {t(`why.alternatives.${idx}.items.${j}`)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Reveal className="mt-5 rounded-2xl bg-[var(--red)]/[0.06] p-7 ring-1 ring-[var(--red)]/30 md:p-8">
            <h3 className="t-card">{t("why.hooktap.title")}</h3>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex items-center gap-2.5 text-sm text-white/80 md:text-base">
                  <Check aria-hidden className="h-4 w-4 shrink-0 text-[var(--red)]" strokeWidth={2.2} />
                  {t(`why.hooktap.items.${i}`)}
                </li>
              ))}
            </ul>
          </Reveal>
        </Block>

        {/* ── Use cases ────────────────────────────────────────────────────── */}
        <Block id="use-cases" title={t("useCases.headline")} sub={t("useCases.sub")}>
          <div className="grid gap-px overflow-hidden rounded-2xl bg-white/[0.08] ring-1 ring-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
            {useCases.map((group) => (
              <div key={group.title} className="bg-[#0a0a0a] p-7">
                <group.icon aria-hidden className="h-5 w-5 text-white/50" strokeWidth={1.8} />
                <h3 className="mt-5 text-base font-semibold text-white">{group.title}</h3>
                <ul className="mt-4 grid gap-2">
                  {group.triggers.map((trigger) => (
                    <li key={trigger} className="text-sm text-white/55">
                      {trigger}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-white/45">{t("compatibility.more")}</p>
        </Block>

        {/* ── Pricing ──────────────────────────────────────────────────────── */}
        <Block id="pricing" title={t("pricing.headline")} sub={t("pricing.sub")}>
          <div className="grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.key}
                className={`flex flex-col rounded-2xl p-7 ring-1 ${
                  plan.featured ? "bg-[#120c0c] ring-[var(--red)]/45" : "bg-[#0e0e0e] ring-white/[0.08]"
                }`}
              >
                <h3 className={`text-sm font-medium ${plan.featured ? "text-[var(--red)]" : "text-white/60"}`}>
                  {t(`pricing.${plan.key}.label`)}
                </h3>
                <p className="mt-4 text-4xl font-semibold tracking-[-0.03em] tabular-nums text-white">
                  {t(`pricing.${plan.key}.price`)}
                </p>
                <p className="mt-1 text-sm text-white/50">{t(`pricing.${plan.key}.period`)}</p>
                <div className="mt-7 border-t border-white/[0.08] pt-7">
                  <PlanFeatures items={t.raw(`pricing.${plan.key}.features`) as string[]} />
                </div>
                <div className="mt-auto pt-8">
                  <a
                    href="#cta"
                    className={plan.featured ? "btn btn-primary w-full rounded-full font-medium" : `${BTN_SECONDARY} w-full`}
                  >
                    {t(`pricing.${plan.key}.cta`)}
                  </a>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-[70ch] text-sm text-white/45">{t("pricing.footer")}</p>
        </Block>

        {/* ── Blog (server-rendered, same header template) ─────────────────── */}
        <section id="blog" className="border-t border-white/[0.08]">
          <div className={`${CONTAINER} py-20 md:py-28`}>{blogSection}</div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────────── */}
        <Block id="faq" title={t("faq.headline")}>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {faqItems.map((item, idx) => (
              <details key={idx} name="faq-accordion" open={idx === 0} className="faq-item">
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-left text-base font-medium text-white transition-colors hover:text-white/75 md:text-lg">
                  {item.q}
                  <Plus aria-hidden className="faq-icon h-4 w-4 shrink-0 text-white/50 transition-transform duration-200 motion-reduce:transition-none" strokeWidth={2} />
                </summary>
                <p className="max-w-[72ch] pb-6 text-sm leading-relaxed text-white/60 md:text-base">{item.a}</p>
              </details>
            ))}
          </div>
        </Block>

        {/* ── CTA: downloads ───────────────────────────────────────────────── */}
        <section id="cta" className="border-t border-white/[0.08]">
          <div className={`${CONTAINER} py-20 md:py-28`}>
            <div className={`${CARD} relative overflow-hidden p-8 md:p-14`}>
              <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
              <div className="relative">
                <h2 className="t-section">{t("cta.headline")}</h2>
                <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-white/60 md:text-lg">{t("cta.sub")}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a
                    href="https://apps.apple.com/app/id6759625475"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary gap-2 rounded-full px-5 font-medium"
                  >
                    <Image src="/icons8-mac-os-50.png" alt="" width={16} height={16} />
                    <span>{t("cta.ios")}</span>
                  </a>
                  <a href="/HookTap%201.1.2.dmg" download="HookTap 1.1.2.dmg" className={`${BTN_SECONDARY} gap-2`}>
                    <Image src="/icons8-mac-os-50.png" alt="" width={16} height={16} />
                    <span>{t("cta.mac")}</span>
                  </a>
                  <details className="dropdown dropdown-top">
                    <summary className={`${BTN_SECONDARY} w-full gap-2`}>
                      <Image src="/icons8-windows-11-50.png" alt="" width={16} height={16} />
                      <span>{t("cta.windows")}</span>
                      <ChevronDown aria-hidden className="h-4 w-4" strokeWidth={2} />
                    </summary>
                    <ul className="dropdown-content menu z-10 mb-2 w-52 rounded-xl border border-white/10 bg-[#111] p-1 text-sm text-white shadow-xl">
                      <li>
                        <a href="/HookTap_1.0.1_x64-setup.exe" download="HookTap_1.0.1_x64-setup.exe" className="flex items-center gap-2 rounded-lg">
                          <Download aria-hidden className="h-4 w-4" strokeWidth={2} />
                          Setup Installer
                        </a>
                      </li>
                      <li>
                        <a href="/HookTap-Windows-1.0.1-portable.zip" download="HookTap-Windows-1.0.1-portable.zip" className="flex items-center gap-2 rounded-lg">
                          <Download aria-hidden className="h-4 w-4" strokeWidth={2} />
                          Portable (.zip)
                        </a>
                      </li>
                    </ul>
                  </details>
                </div>
                <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-6">
                  <span className="text-sm text-white/55">{t("cta.existingUser")}</span>
                  <WebhookModal triggerClassName="btn btn-sm rounded-full border-white/15 bg-transparent font-medium text-white/80 hover:border-white/30 hover:text-white" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}
