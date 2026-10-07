"use client";

import { useRef } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import {
  Asterisk,
  Bell,
  Building2,
  Check,
  ChevronDown,
  Code,
  Download,
  Eye,
  Layers,
  LayoutGrid,
  Link as LinkIcon,
  List,
  Mail,
  MessageSquare,
  Plus,
  Server,
  Sparkles,
  Users,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { WebhookModal } from "@/app/components/WebhookModal";

const PixelBlast = dynamic(() => import("@/app/components/PixelBlast"), {
  ssr: false,
});

/*
  Layout system (applies to every section):
  - One container, one left edge. Nothing is centred or offset.
  - Section = top hairline + header (t-section title, optional sub) + content at mt-12/16.
  - Three headline sizes only: t-hero, t-section, t-card (globals.css).
  - Black surfaces, brand red as the single accent; red slabs use --red-deep for white text.
*/

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const inView = { once: true, amount: 0.25 };
const CONTAINER = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10";
const SUB = "mt-5 max-w-[56ch] text-lg leading-relaxed text-white/65";

const FEATURE_ICONS: LucideIcon[] = [Bell, List, Eye, Users, LayoutGrid, Sparkles, Code, Layers];
const ALT_ICONS: LucideIcon[] = [MessageSquare, Mail, Server, Building2];
const USE_CASE_ICONS: LucideIcon[] = [Server, Sparkles, Bell, Workflow];
const STEP_ICONS: LucideIcon[] = [Download, LinkIcon, Bell];

// Feature indices shown as large sticky-stack cards, paired with real app screenshots.
const STACKED_FEATURES = [
  { index: 1, image: "/landing/phone-feed.jpg", altIndex: 1 },
  { index: 3, image: "/landing/phone-share.jpg", altIndex: 2 },
  { index: 7, image: "/landing/phone-customize.jpg", altIndex: 3 },
];
const STACKED_SET = new Set(STACKED_FEATURES.map((f) => f.index));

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

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inView}
      transition={{ duration: 0.7, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

// The one section template used for everything below the hero
function Block({
  id,
  title,
  sub,
  children,
}: {
  id?: string;
  title: React.ReactNode;
  sub?: string;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-white/[0.08]">
      <div className={`${CONTAINER} py-24 md:py-32`}>
        <Reveal>
          {typeof title === "string" ? <h2 className="t-section max-w-[22ch]">{title}</h2> : title}
          {sub && <p className={SUB}>{sub}</p>}
        </Reveal>
        {children && <div className="mt-12 md:mt-16">{children}</div>}
      </div>
    </section>
  );
}

// Each word brightens as the statement scrolls through the viewport (read-along)
function ScrollWords({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  const words = text.split(" ");
  return (
    <h2 ref={ref} className="t-section max-w-[22ch]">
      {words.map((word, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={!!reduce}>
          {word}
        </Word>
      ))}
    </h2>
  );
}

function Word({
  children,
  progress,
  range,
  still,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  still: boolean;
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <>
      <motion.span style={{ opacity: still ? 1 : opacity }}>{children}</motion.span>{" "}
    </>
  );
}

// ── Sticky feature stack ─────────────────────────────────────────────────────

type StackItem = { index: number; image: string; title: string; body: string; alt: string };

function FeatureStack({ items }: { items: StackItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className="flex flex-col gap-5 md:gap-[10vh]">
      {items.map((item, i) => (
        <StackCard key={item.index} item={item} i={i} n={items.length} progress={scrollYProgress} />
      ))}
    </div>
  );
}

function StackCard({ item, i, n, progress }: { item: StackItem; i: number; n: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  // Earlier cards recede slightly as the next one slides over them
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.03]);
  const Icon = FEATURE_ICONS[item.index];
  return (
    <motion.article
      style={{ scale: reduce ? 1 : scale, top: `calc(6rem + ${i * 1.25}rem)` }}
      className="origin-top overflow-hidden rounded-[2rem] bg-[#141414] ring-1 ring-inset ring-white/[0.08] md:sticky"
    >
      <div className="grid md:h-[min(520px,calc(100dvh-10rem))] md:grid-cols-2">
        <div className="flex flex-col justify-between gap-10 p-8 md:p-12">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--red-deep)] text-white">
            <Icon aria-hidden className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div>
            <h3 className="t-card">{item.title}</h3>
            <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-white/65 md:text-lg">{item.body}</p>
          </div>
        </div>
        <div className="relative h-[380px] bg-[#212121] md:h-full">
          <Image
            src={item.image}
            alt={item.alt}
            width={620}
            height={860}
            sizes="(min-width: 768px) 40vw, 100vw"
            className="absolute inset-x-0 top-8 mx-auto h-full w-auto max-w-none"
          />
        </div>
      </div>
    </motion.article>
  );
}

// Pricing feature strings are prefixed with "+ " (included) or "- " (not included)
function PlanFeatures({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`grid gap-2.5 text-sm ${className}`}>
      {items.map((raw, i) => {
        const excluded = raw.startsWith("- ");
        const text = raw.replace(/^[+-] /, "");
        return (
          <li key={i} className={`flex items-start gap-2.5 ${excluded ? "opacity-45" : ""}`}>
            {excluded ? (
              <X aria-hidden className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
            ) : (
              <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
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

const BTN_SECONDARY =
  "btn rounded-full border-white/25 bg-transparent px-6 text-white hover:border-white hover:bg-white hover:text-black active:scale-[0.98]";

// ── Page ─────────────────────────────────────────────────────────────────────

export function LandingPageClient({
  blogSection,
}: {
  locale: string;
  blogSection: React.ReactNode;
}) {
  const t = useTranslations();

  const featureTexts = t.raw("features.items") as { title: string; body: string }[];
  const imageAlts = t.raw("features.images") as string[];
  const stackItems: StackItem[] = STACKED_FEATURES.map((f) => ({
    index: f.index,
    image: f.image,
    ...featureTexts[f.index],
    alt: imageAlts[f.altIndex],
  }));
  const moreFeatures = featureTexts
    .map((f, index) => ({ ...f, icon: FEATURE_ICONS[index], index }))
    .filter((f) => !STACKED_SET.has(f.index));

  const useCases = (t.raw("useCases.groups") as { title: string; items: string[] }[]).map((group, i) => ({
    title: group.title,
    // Every item ends in "-> Notification"; show only the trigger
    triggers: group.items.map((item) => item.split("->")[0].trim()),
    icon: USE_CASE_ICONS[i],
  }));

  const steps = (t.raw("how.steps") as { title: string; text: string }[]).map((s, i) => ({ ...s, icon: STEP_ICONS[i] }));
  const ticker = t.raw("hero.ticker") as string[];
  const faqItems = t.raw("faq.items") as { q: string; a: string }[];
  const plans = [
    { key: "free", features: t.raw("pricing.free.features") as string[] },
    { key: "monthly", features: t.raw("pricing.monthly.features") as string[] },
  ] as const;
  const lifetimeFeatures = t.raw("pricing.lifetime.features") as string[];

  return (
    <MotionConfig reducedMotion="user">
      <main id="main" className="relative overflow-x-clip">

        {/* ── Hero: copy left, real lock-screen push right ─────────────────── */}
        <section id="overview" className="relative overflow-hidden">
          {/* Background texture, back to front: soft corner glow, dot field, pixel animation */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_60%_50%_at_0%_100%,rgba(185,28,28,0.14),transparent_70%)]"
          />
          <div
            aria-hidden
            className="dot-grid pointer-events-none absolute inset-0 z-0 opacity-70 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black,transparent_85%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-24 bottom-0 z-0 opacity-90 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]"
          >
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
              speed={0.42}
              edgeFade={0}
              autoPauseOffscreen
              transparent
            />
          </div>
          <div className={`${CONTAINER} relative z-10 grid items-center gap-12 pt-14 pb-20 md:pt-20 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-12 lg:gap-10 lg:py-16`}>
            <div className="lg:col-span-7">
              <motion.h1
                className="t-hero"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE_OUT }}
              >
                {t("hero.displayA")}
                <br />
                <span className="text-[var(--red)]">{t("hero.displayB")}</span>
              </motion.h1>
              <motion.p
                className="mt-8 max-w-[44ch] text-lg leading-relaxed text-white/70 md:text-xl"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.1 }}
              >
                {t("hero.sub")}
              </motion.p>
              <motion.div
                className="mt-10 flex flex-wrap gap-3"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.2 }}
              >
                <a href="#cta" className="btn btn-primary btn-lg rounded-full px-7 active:scale-[0.98]">
                  {t("hero.ctaPrimary")}
                </a>
                <a href="#how" className={`${BTN_SECONDARY} btn-lg px-7`}>
                  {t("hero.ctaSecondary")}
                </a>
              </motion.div>
            </div>
            <motion.div
              className="lg:col-span-5"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE_OUT, delay: 0.25 }}
            >
              <Image
                src="/landing/phone-lockscreen-frame.jpg"
                alt={imageAlts[0]}
                width={460}
                height={930}
                priority
                sizes="(min-width: 1024px) 34vw, 80vw"
                // Corner radius matches the device frame so no background shows at the corners
                style={{ borderRadius: "14.5% / 7.2%" }}
                className="mx-auto h-auto w-full max-w-[320px] lg:h-[min(620px,calc(100dvh-8rem))] lg:w-auto lg:max-w-none"
              />
            </motion.div>
          </div>
        </section>

        {/* ── Ticker band (the page's one marquee) ─────────────────────────── */}
        <div className="ticker overflow-hidden bg-[var(--red-deep)] py-4 text-white">
          <div className="marquee-track marquee-track--slow">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center">
                {ticker.map((item) => (
                  <li key={item} className="flex items-center gap-6 whitespace-nowrap px-6 text-xl font-semibold tracking-[-0.02em] md:text-2xl">
                    {item}
                    <Asterisk aria-hidden className="h-5 w-5" strokeWidth={2.5} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* ── Problem ──────────────────────────────────────────────────────── */}
        <Block title={<ScrollWords text={t("problem.headline")} />} sub={t("problem.body")}>
          <p className="text-2xl font-semibold tracking-[-0.02em] text-[var(--red)] md:text-3xl">{t("problem.cta")}</p>
        </Block>

        {/* ── Video ────────────────────────────────────────────────────────── */}
        <Block id="video" title={t("video.title")} sub={t("video.body")}>
          <Reveal>
            <video
              className="block aspect-video w-full rounded-[2rem] bg-black ring-1 ring-white/10"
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

        {/* ── How it works ─────────────────────────────────────────────────── */}
        <Block id="how" title={t("how.headline")} sub={t("how.sub")}>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <ol className="grid content-start gap-8">
              {steps.map((step, idx) => (
                <li key={step.title}>
                  <Reveal delay={idx * 0.08} className="flex gap-5">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--red-deep)] text-white">
                      <step.icon aria-hidden className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <div>
                      <h3 className="text-2xl font-semibold tracking-[-0.02em] text-white">{step.title}</h3>
                      <p className="mt-2 max-w-[44ch] text-base leading-relaxed text-white/65">{step.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
            <Reveal delay={0.1} className="overflow-hidden rounded-[2rem] bg-[#121212] ring-1 ring-white/[0.08]">
              <div className="border-b border-white/[0.08] p-6 md:p-8">
                <p className="text-sm font-medium text-white/55">{t("how.urlLabel")}</p>
                <p translate="no" className="mt-3 break-all font-mono text-sm text-white md:text-base">
                  {t("how.urlValue")}
                </p>
                <p className="mt-3 text-sm text-white/55">{t("how.urlNote")}</p>
              </div>
              <pre
                translate="no"
                className="min-w-0 overflow-x-auto whitespace-pre-wrap break-words p-6 font-mono text-xs leading-relaxed text-white/85 md:p-8 md:text-sm"
              >
                <code>{t("how.curlExample")}</code>
              </pre>
            </Reveal>
          </div>
        </Block>

        {/* ── Features ─────────────────────────────────────────────────────── */}
        <Block id="features" title={t("features.headline")} sub={t("features.sub")}>
          <FeatureStack items={stackItems} />
          <div className="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
            {moreFeatures.map((feature, idx) => (
              <Reveal key={feature.title} delay={idx * 0.05} className="border-t-2 border-[var(--red)] pt-6">
                <feature.icon aria-hidden className="h-6 w-6 text-[var(--red)]" strokeWidth={1.8} />
                <h3 className="mt-5 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{feature.body}</p>
              </Reveal>
            ))}
          </div>
        </Block>

        {/* ── Why HookTap ──────────────────────────────────────────────────── */}
        <Block id="why" title={t("why.headline")} sub={t("why.sub")}>
          <div className="grid gap-px overflow-hidden rounded-[2rem] bg-white/[0.08] md:grid-cols-2">
            {ALT_ICONS.map((AltIcon, idx) => (
              <div key={idx} className="bg-[#090909] p-8">
                <div className="flex items-center gap-3 text-white/50">
                  <AltIcon aria-hidden className="h-5 w-5" strokeWidth={1.8} />
                  <span className="text-sm">{t(`why.alternatives.${idx}.sub`)}</span>
                </div>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-white/45 line-through decoration-[var(--red)] decoration-2">
                  {t(`why.alternatives.${idx}.title`)}
                </h3>
                <ul className="mt-5 grid gap-2">
                  {[0, 1, 2, 3].map((j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-white/60">
                      <X aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--red)]" strokeWidth={2} />
                      {t(`why.alternatives.${idx}.items.${j}`)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Reveal className="mt-5 rounded-[2rem] bg-[var(--red-deep)] p-8 text-white md:p-12">
            <h3 className="t-card">{t("why.hooktap.title")}</h3>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex items-center gap-3 text-base md:text-lg">
                  <Check aria-hidden className="h-5 w-5 shrink-0" strokeWidth={2.4} />
                  {t(`why.hooktap.items.${i}`)}
                </li>
              ))}
            </ul>
          </Reveal>
        </Block>

        {/* ── Use cases ────────────────────────────────────────────────────── */}
        <Block id="use-cases" title={t("useCases.headline")} sub={t("useCases.sub")}>
          <div className="grid gap-px overflow-hidden rounded-[2rem] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
            {useCases.map((group) => (
              <div key={group.title} className="flex flex-col bg-[#090909] p-8">
                <group.icon aria-hidden className="h-6 w-6 text-[var(--red)]" strokeWidth={1.8} />
                <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em] text-white">{group.title}</h3>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {group.triggers.map((trigger) => (
                    <li key={trigger} className="rounded-full border border-white/12 px-3 py-1.5 text-sm text-white/75">
                      {trigger}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Block>

        {/* ── Compatibility ────────────────────────────────────────────────── */}
        <Block id="compatibility" title={t("compatibility.headline")} sub={t("compatibility.more")}>
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] bg-white/[0.08] sm:grid-cols-3 lg:grid-cols-5">
            {compatibilityItems.map((item) => (
              <li key={item.label} className="flex h-28 items-center justify-center bg-[#090909] md:h-32">
                <Image
                  src={item.logo}
                  alt={item.label}
                  title={item.label}
                  width={80}
                  height={80}
                  className="h-12 w-12 object-contain brightness-0 invert opacity-55 transition-opacity hover:opacity-100 md:h-14 md:w-14"
                />
              </li>
            ))}
          </ul>
        </Block>

        {/* ── Pricing ──────────────────────────────────────────────────────── */}
        <Block id="pricing" title={t("pricing.headline")} sub={t("pricing.sub")}>
          <div className="grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.key} className="flex flex-col rounded-[2rem] bg-[#121212] p-8 ring-1 ring-white/[0.08]">
                <h3 className="text-sm font-medium text-white/60">{t(`pricing.${plan.key}.label`)}</h3>
                <p className="t-card mt-4 tabular-nums">{t(`pricing.${plan.key}.price`)}</p>
                <p className="mt-2 text-sm text-white/55">{t(`pricing.${plan.key}.period`)}</p>
                <PlanFeatures items={plan.features} className="mt-8 text-white/80" />
                <div className="mt-auto pt-10">
                  <a href="#cta" className={`${BTN_SECONDARY} w-full`}>
                    {t(`pricing.${plan.key}.cta`)}
                  </a>
                </div>
              </div>
            ))}
            <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-[var(--red-deep)] p-8 text-white">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-sm font-semibold">{t("pricing.lifetime.label")}</h3>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--red-deep)]">
                  {t("pricing.bestDeal")}
                </span>
              </div>
              <p className="t-card mt-4 tabular-nums">{t("pricing.lifetime.price")}</p>
              <p className="mt-2 text-sm text-white/85">{t("pricing.lifetime.period")}</p>
              <PlanFeatures items={lifetimeFeatures} className="mt-8 text-white" />
              <div className="mt-auto pt-10">
                <a href="#cta" className="btn w-full rounded-full border-0 bg-white px-6 text-[var(--red-deep)] hover:bg-white/90 active:scale-[0.98]">
                  {t("pricing.lifetime.cta")}
                </a>
              </div>
            </div>
          </div>
          <p className="mt-8 max-w-[70ch] text-sm text-white/55">{t("pricing.footer")}</p>
        </Block>

        {/* ── Blog (server-rendered, same template) ────────────────────────── */}
        <section id="blog" className="border-t border-white/[0.08]">
          <div className={`${CONTAINER} py-24 md:py-32`}>{blogSection}</div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────────── */}
        <Block id="faq" title={t("faq.headline")}>
          <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
            {faqItems.map((item, idx) => (
              <details key={idx} name="faq-accordion" open={idx === 0} className="faq-item">
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-left text-lg font-semibold text-white transition-colors hover:text-[var(--red)] md:text-xl">
                  {item.q}
                  <span className="faq-icon inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 transition-transform duration-300 motion-reduce:transition-none">
                    <Plus aria-hidden className="h-4 w-4" strokeWidth={2} />
                  </span>
                </summary>
                <p className="max-w-[72ch] pb-8 text-base leading-relaxed text-white/65">{item.a}</p>
              </details>
            ))}
          </div>
        </Block>

        {/* ── CTA: full-bleed red, same left edge ──────────────────────────── */}
        <section id="cta" className="relative overflow-hidden bg-[var(--red-deep)] text-white">
          <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-40" />
          <div className={`${CONTAINER} relative py-24 md:py-32`}>
            <h2 className="t-hero max-w-[14ch]">{t("cta.headline")}</h2>
            <p className="mt-8 max-w-[48ch] text-lg leading-relaxed text-white/90 md:text-xl">{t("cta.sub")}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="https://apps.apple.com/app/id6759625475"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-lg gap-2 rounded-full border-0 bg-white px-7 text-[#111] hover:bg-white/90 active:scale-[0.98]"
              >
                <Image src="/icons8-mac-os-50.png" alt="" width={18} height={18} className="invert" />
                <span>{t("cta.ios")}</span>
              </a>
              <a
                href="/HookTap%201.1.2.dmg"
                download="HookTap 1.1.2.dmg"
                className="btn btn-lg gap-2 rounded-full border-white/60 bg-transparent px-7 text-white hover:border-white hover:bg-white/10 active:scale-[0.98]"
              >
                <Image src="/icons8-mac-os-50.png" alt="" width={18} height={18} />
                <span>{t("cta.mac")}</span>
              </a>
              <details className="dropdown dropdown-top">
                <summary className="btn btn-lg w-full gap-2 rounded-full border-white/60 bg-transparent px-7 text-white hover:border-white hover:bg-white/10 active:scale-[0.98]">
                  <Image src="/icons8-windows-11-50.png" alt="" width={18} height={18} />
                  <span>{t("cta.windows")}</span>
                  <ChevronDown aria-hidden className="h-4 w-4" strokeWidth={2.5} />
                </summary>
                <ul className="dropdown-content menu z-10 mb-2 w-52 rounded-2xl border border-white/10 bg-[#111] p-1 text-sm text-white shadow-xl">
                  <li>
                    <a href="/HookTap_1.0.1_x64-setup.exe" download="HookTap_1.0.1_x64-setup.exe" className="flex items-center gap-2 rounded-xl">
                      <Download aria-hidden className="h-4 w-4" strokeWidth={2} />
                      Setup Installer
                    </a>
                  </li>
                  <li>
                    <a href="/HookTap-Windows-1.0.1-portable.zip" download="HookTap-Windows-1.0.1-portable.zip" className="flex items-center gap-2 rounded-xl">
                      <Download aria-hidden className="h-4 w-4" strokeWidth={2} />
                      Portable (.zip)
                    </a>
                  </li>
                </ul>
              </details>
            </div>
            <p className="mt-5 text-sm text-white/80">{t("cta.noAccount")}</p>
            <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-white/25 pt-8">
              <span className="text-sm text-white/85">{t("cta.existingUser")}</span>
              <WebhookModal triggerClassName="btn btn-sm rounded-full border-white/50 bg-transparent text-white hover:border-white hover:bg-white/10" />
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}
