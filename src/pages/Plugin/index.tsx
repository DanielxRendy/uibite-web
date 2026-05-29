import { Footer, Header } from "@/components/molecules";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Crown,
  Figma,
  Layers,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

/* ─── PLACEHOLDER DATA — fill these in ─── */
const PLUGIN_NAME = "UIBite for Figma"; // ← replace with real plugin name
const PLUGIN_TAGLINE = "Bring real app screenshots directly into your Figma designs."; // ← replace
const PLUGIN_DESCRIPTION =
  "Browse and insert curated mobile app UI screenshots without ever leaving Figma. Accelerate your design research and stay in your creative flow."; // ← replace

const FEATURES = [
  {
    icon: <Figma className="w-5 h-5" />,
    title: "Native Figma Integration",
    description:
      "Works seamlessly inside Figma — no context switching required. Install once, use forever.", // ← replace
  },
  {
    icon: <Layers className="w-5 h-5" />,
    title: "Browse by Category",
    description:
      "Filter screens by category, module, or app name to find exactly what you need.", // ← replace
  },
  {
    icon: <Bookmark className="w-5 h-5" />,
    title: "Save to Collections",
    description:
      "Bookmark your favorite screens and organise them into personal collections.", // ← replace
  },
  {
    icon: <Zap className="w-5 h-5" />,
    title: "One-Click Insert",
    description:
      "Drop any screenshot straight onto your canvas with a single click. Ready to annotate.", // ← replace
  },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Install the Plugin", body: "Find UIBite in the Figma Community and install it in seconds." },
  { step: "02", title: "Connect Your Account", body: "Log in with your UIBite account to unlock your full library." },
  { step: "03", title: "Browse & Insert", body: "Search screens, preview them in-plugin, and drop them into your canvas." },
];

/* ─────────────────────────── */

export default function PluginPage() {
  return (
    <>
      <Header scrolled={false} onOpenAuthModal={() => {}} />

      <main className="min-h-screen bg-[#0C0C0C]">

        {/* ── HERO ── */}
        <section className="relative pt-36 pb-24 px-4 md:px-0 overflow-hidden">
          {/* Ambient glows */}
          <div className="absolute top-0 left-1/3 w-[500px] h-[500px] rounded-full bg-purple-600/15 blur-[140px] pointer-events-none" />
          <div className="absolute top-20 right-1/4 w-[380px] h-[380px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />

          <div className="relative flex w-full justify-center">
            <div className="w-full max-w-[1200px] flex flex-col items-center gap-8 text-center">
              {/* Badge */}
              <motion.div
                {...fadeUp(0)}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-400/25 bg-amber-400/10"
              >
                <Wrench className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[12px] font-secondary font-medium text-amber-300/80 tracking-wide">
                  In Development — Subscribers Only
                </span>
              </motion.div>

              {/* Heading */}
              <motion.h1
                {...fadeUp(0.08)}
                className="text-[40px] md:text-[72px] font-secondary font-extrabold leading-[1.05] text-white max-w-[820px]"
              >
                {PLUGIN_NAME}
              </motion.h1>

              {/* Tagline */}
              <motion.p
                {...fadeUp(0.16)}
                className="text-[18px] md:text-[22px] font-secondary text-white/50 max-w-[580px] leading-[1.65]"
              >
                {PLUGIN_TAGLINE}
              </motion.p>

              {/* Sub-description */}
              <motion.p
                {...fadeUp(0.22)}
                className="text-[15px] font-secondary text-white/35 max-w-[520px] leading-[1.75]"
              >
                {PLUGIN_DESCRIPTION}
              </motion.p>

              {/* Subscriber-only notice */}
              <motion.div
                {...fadeUp(0.26)}
                className="flex items-center gap-2.5 px-5 py-3 rounded-[16px] border border-purple-400/20 bg-purple-500/[0.07]"
              >
                <Crown className="w-4 h-4 text-purple-400 shrink-0" />
                <span className="font-secondary text-[13px] text-purple-300/80 leading-snug">
                  Available exclusively for{" "}
                  <Link to="/pricing" className="font-semibold text-purple-300 underline underline-offset-2 hover:text-white transition-colors">
                    UIBite subscribers
                  </Link>
                  . The plugin is currently under active development.
                </span>
              </motion.div>

              {/* CTA */}
              <motion.div {...fadeUp(0.3)} className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                <Link
                  to="/pricing"
                  className="flex items-center gap-2.5 h-12 px-8 rounded-[20px] bg-gradient-to-r from-blue-500 to-purple-600 text-white font-secondary font-bold text-[15px] hover:opacity-90 transition-opacity"
                >
                  <Crown className="w-4 h-4" />
                  Get Subscriber Access
                </Link>
                <Link
                  to="/changelog"
                  className="flex items-center gap-2 h-12 px-8 rounded-[20px] border border-white/15 text-white/60 font-secondary font-medium text-[15px] hover:border-white/30 hover:text-white/80 transition-all"
                >
                  See What's New
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>

              {/* Plugin preview placeholder */}
              <motion.div
                {...fadeUp(0.38)}
                className="w-full max-w-[860px] mt-8 aspect-[16/9] rounded-[24px] border border-white/[0.08] bg-white/[0.03] flex flex-col items-center justify-center gap-3"
              >
                <Figma className="w-10 h-10 text-white/15" />
                <p className="font-secondary text-[13px] text-white/20">
                  Plugin preview screenshot — placeholder {/* ← replace with actual screenshot */}
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section className="py-24 px-4 md:px-0">
          <div className="flex w-full justify-center">
            <div className="w-full max-w-[1200px] flex flex-col gap-14">
              {/* Section label */}
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="text-[11px] font-secondary font-semibold tracking-[0.16em] uppercase text-purple-400">
                  Features
                </span>
                <h2 className="text-[32px] md:text-[48px] font-secondary font-extrabold text-white leading-tight">
                  Everything you need, {/* ← replace */}
                  <br />
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    inside Figma
                  </span>
                </h2>
              </div>

              {/* Feature cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {FEATURES.map((f, i) => (
                  <motion.div
                    key={f.title}
                    {...fadeUp(i * 0.07)}
                    className="flex flex-col gap-4 p-6 rounded-[20px] border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.05] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-[12px] bg-purple-500/10 border border-purple-400/20 flex items-center justify-center text-purple-400">
                      {f.icon}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-secondary font-bold text-[15px] text-white">
                        {f.title}
                      </h3>
                      <p className="font-secondary text-[13px] text-white/45 leading-[1.65]">
                        {f.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section className="py-24 px-4 md:px-0 border-t border-white/[0.06]">
          <div className="flex w-full justify-center">
            <div className="w-full max-w-[1200px] flex flex-col gap-14">
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="text-[11px] font-secondary font-semibold tracking-[0.16em] uppercase text-blue-400">
                  How it works
                </span>
                <h2 className="text-[32px] md:text-[48px] font-secondary font-extrabold text-white">
                  Up and running in minutes
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {HOW_IT_WORKS.map((step, i) => (
                  <motion.div
                    key={step.step}
                    {...fadeUp(i * 0.1)}
                    className="flex flex-col gap-5 p-7 rounded-[20px] border border-white/[0.08] bg-white/[0.02]"
                  >
                    <span className="font-secondary font-extrabold text-[48px] leading-none bg-gradient-to-r from-blue-400/40 to-purple-400/40 bg-clip-text text-transparent">
                      {step.step}
                    </span>
                    <div className="flex flex-col gap-2">
                      <h3 className="font-secondary font-bold text-[17px] text-white">
                        {step.title}
                      </h3>
                      <p className="font-secondary text-[13px] text-white/45 leading-[1.65]">
                        {step.body}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── SECONDARY PLACEHOLDER SECTION ── */}
        <section className="py-24 px-4 md:px-0 border-t border-white/[0.06]">
          <div className="flex w-full justify-center">
            <div className="w-full max-w-[1200px]">
              <div className="flex flex-col items-center gap-4 p-12 rounded-[28px] border border-dashed border-white/[0.1] bg-white/[0.02] text-center">
                <Sparkles className="w-8 h-8 text-white/20" />
                <p className="font-secondary font-semibold text-[16px] text-white/30">
                  Testimonials / social proof — placeholder
                </p>
                <p className="font-secondary text-[13px] text-white/20 max-w-[380px]">
                  Add quotes, usage numbers, or partner logos here once available.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA BANNER ── */}
        <section className="py-24 px-4 md:px-0">
          <div className="flex w-full justify-center">
            <div className="w-full max-w-[1200px]">
              <div className="relative overflow-hidden flex flex-col items-center gap-6 p-14 rounded-[28px] bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-400/[0.12] text-center">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-blue-600/10 blur-[60px]" />
                <div className="relative flex flex-col items-center gap-6">
                  {/* WIP notice */}
                  <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-400/25 bg-amber-400/10">
                    <Wrench className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[12px] font-secondary font-medium text-amber-300/80">
                      Currently in development — stay tuned
                    </span>
                  </div>

                  <h2 className="font-secondary font-extrabold text-[32px] md:text-[48px] text-white leading-tight">
                    Be the first to use it
                  </h2>
                  <p className="font-secondary text-[16px] text-white/50 max-w-[460px] leading-[1.7]">
                    {PLUGIN_NAME} is exclusive to UIBite subscribers. Subscribe now and get early access the moment it launches.
                  </p>
                  <Link
                    to="/pricing"
                    className="flex items-center gap-2.5 h-12 px-10 rounded-[20px] bg-gradient-to-r from-purple-600 to-blue-600 text-white font-secondary font-bold text-[15px] hover:opacity-90 transition-opacity"
                  >
                    <Crown className="w-4 h-4" />
                    View Subscription Plans
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}
