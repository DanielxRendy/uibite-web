import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import SEO from "@/components/SEO";
import { Header, Footer } from "@/components/molecules";
import { AuthModal } from "@/components/AuthModal";
import { PaymentComingSoonModal } from "@/components/PaymentComingSoonModal";
import { useTypedSelector } from "@/hooks/use-typed-selector";
import { RootState } from "@/provider/store";
import {
  Check,
  Figma,
  MonitorSmartphone,
  Layers,
  ArrowRight,
  Star,
} from "lucide-react";
import clsx from "clsx";

// ─── Pricing data ────────────────────────────────────────────────────────────
const INCLUDED = [
  "Full access to the UIBite screen library",
  "Figma plugin — grab any screen and paste it straight into Figma",
  "Free app requests, fulfilled fast",
  "Full flow screenshots, not just single screens",
  "Unlimited bookmarks",
  "Compare up to 5 apps side by side",
  "Early access to new features in beta",
  "Download entire app screenshot sets",
  "Unlimited advanced search",
  "Flexible plans that scale with how you work",
];

const FEATURES = [
  {
    icon: Figma,
    title: "Figma Plugin",
    description:
      "Grab any screen straight from UIBite and paste it directly into Figma — no downloading, no exporting, just design.",
  },
  {
    icon: MonitorSmartphone,
    title: "Free App Requests",
    description:
      "Can't find the app you need? Request it for free and we'll add it to the library — most free apps are fulfilled right away.",
  },
  {
    icon: Layers,
    title: "Full Flow Screenshots",
    description:
      "Get the complete user flow, not just a single screen — every step captured in context so you understand the whole journey.",
  },
];

const FAQS = [
  {
    q: "How does UIBite's pricing work?",
    a: "We keep pricing flexible based on how you and your team actually use UIBite, instead of forcing everyone into the same rigid tiers. Tell us a bit about your needs and we'll recommend the best fit.",
  },
  {
    q: "What counts as a 'free' app for screen requests?",
    a: "Any app that's freely downloadable on the App Store or Google Play without a paywall or subscription requirement. Paid or premium apps go through a brief internal review before we fulfill the request.",
  },
  {
    q: "What does the Figma plugin do?",
    a: "It lets you browse UIBite without leaving Figma and paste any screen straight onto your canvas with a single click — ready to reference or annotate.",
  },
  {
    q: "Can I get a custom plan for my team?",
    a: "Yes — reach out through Contact Sales and tell us your team size and needs. We'll put together a plan that fits.",
  },
  {
    q: "Do I need to enter a credit card to try?",
    a: "Browsing UIBite is always free. You only need to talk to us when you're ready to upgrade.",
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      delay: i * 0.08,
    },
  }),
};

// ─── FAQ Item ─────────────────────────────────────────────────────────────────
function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[#EBEBEB] last:border-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start justify-between gap-4 py-5 text-left"
      >
        <span className="font-secondary font-semibold text-[15px] text-[#111] leading-[1.5]">
          {q}
        </span>
        <span
          className={clsx(
            "shrink-0 w-5 h-5 rounded-full border-2 border-[#DCDCDC] flex items-center justify-center mt-0.5 transition-transform",
            open && "rotate-45 border-purple-500"
          )}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            className={clsx("transition-colors", open ? "stroke-purple-500" : "stroke-[#999]")}
          >
            <line x1="5" y1="0" x2="5" y2="10" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="0" y1="5" x2="10" y2="5" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
      </button>
      {open && (
        <p className="font-secondary text-[14px] text-[#666] leading-[1.75] pb-5">
          {a}
        </p>
      )}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
const PricingPage: React.FC = () => {
  const [isOpenAuth, setIsOpenAuth] = useState(false);
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false);
  const user = useTypedSelector((state: RootState) => state.auth.user);

  const handleCTA = () => {
    if (!user) {
      setIsOpenAuth(true);
    } else {
      setIsComingSoonOpen(true);
    }
  };

  return (
    <>
      <SEO
        title="Pricing – UIBite"
        description="Flexible pricing for every designer. Get full access to UIBite's mobile UI library, the Figma plugin, free app requests, and full flow screenshots."
        keywords="UIBite pricing, UI design subscription, Figma plugin, app screen reference"
      />

      <Header scrolled={false} transparentBg={true} onOpenAuthModal={() => setIsOpenAuth(true)} />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="w-full bg-[#0C0C0C] pt-[130px] pb-20 relative overflow-hidden">
        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[320px] bg-purple-600/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[780px] text-center flex flex-col items-center gap-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/5 text-white/50 font-secondary text-[12px] font-medium tracking-wide"
            >
              Flexible plans for every designer
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06 }}
              className="font-secondary font-extrabold text-[42px] md:text-[60px] text-white leading-[1.04] tracking-tight"
            >
              Stop Hunting.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-400">
                Start Designing.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="font-secondary text-[16px] md:text-[18px] text-white/45 max-w-[560px] leading-[1.65]"
            >
              One subscription replaces hours of manual research, expensive Figma plugins,
              and scattered inspiration folders — all in one place.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="flex items-center gap-3 mt-2"
            >
              <button
                onClick={handleCTA}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-secondary font-semibold text-[15px] transition-colors"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/"
                className="font-secondary text-[14px] text-white/40 hover:text-white/70 transition-colors"
              >
                Browse for free →
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Flexible Pricing ─────────────────────────────────────────────── */}
      <section className="w-full bg-[#F7F7F7] py-20">
        <div className="w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[780px] flex flex-col items-center gap-10">
            <div className="text-center">
              <p className="font-secondary text-[11px] font-semibold tracking-[0.14em] uppercase text-[#AEAEB2] mb-3">
                Plans
              </p>
              <h2 className="font-secondary font-extrabold text-[32px] md:text-[40px] text-[#0F0F0F] leading-[1.1]">
                Flexible Pricing for Every Designer
              </h2>
              <p className="font-secondary text-[15px] text-[#777] mt-4 max-w-[560px] mx-auto leading-[1.7]">
                Every designer works differently — solo, in-house, or across a growing team.
                We keep pricing flexible so it fits how you actually use UIBite, instead of
                forcing you into rigid tiers.
              </p>
            </div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="relative w-full rounded-[24px] bg-[#0C0C0C] border border-purple-600/40 shadow-[0_0_0_1px_rgba(147,51,234,0.4),0_24px_60px_rgba(147,51,234,0.15)] overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500" />
              <div className="p-8 md:p-10 flex flex-col gap-8">
                <div>
                  <h3 className="font-secondary font-bold text-[18px] text-white mb-4">
                    What's Included
                  </h3>
                  <ul className="flex flex-col gap-3">
                    {INCLUDED.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 shrink-0 mt-0.5 text-purple-400" />
                        <span className="font-secondary text-[14px] leading-[1.6] text-white/70">
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="h-px bg-white/10" />

                <div className="flex flex-col gap-4">
                  <div>
                    <h3 className="font-secondary font-bold text-[18px] text-white mb-1.5">
                      Need Pricing?
                    </h3>
                    <p className="font-secondary text-[14px] text-white/50 leading-[1.6]">
                      Tell us a little about your needs and we'll help you find the right fit —
                      no fixed tiers, just a plan that works for you.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-secondary font-semibold text-[14px] transition-colors"
                    >
                      Request a Demo
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-white/15 hover:border-white/30 text-white/70 hover:text-white font-secondary font-semibold text-[14px] transition-colors"
                    >
                      Contact Sales
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── What you get ─────────────────────────────────────────────────── */}
      <section className="w-full bg-white py-20">
        <div className="w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[860px] flex flex-col gap-12">
            <div className="text-center">
              <p className="font-secondary text-[11px] font-semibold tracking-[0.14em] uppercase text-[#AEAEB2] mb-3">
                What's included
              </p>
              <h2 className="font-secondary font-extrabold text-[32px] md:text-[40px] text-[#0F0F0F] leading-[1.1]">
                Everything a designer needs to ship faster
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEATURES.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={f.title}
                    custom={i}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    className="flex flex-col gap-4 p-6 rounded-[18px] border border-[#EBEBEB] bg-[#F9F9F9]"
                  >
                    <div className="w-10 h-10 rounded-[10px] bg-purple-100 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <h3 className="font-secondary font-bold text-[15px] text-[#0F0F0F] leading-[1.35]">
                        {f.title}
                      </h3>
                      <p className="font-secondary text-[13px] text-[#777] leading-[1.7]">
                        {f.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Social proof ─────────────────────────────────────────────────── */}
      <section className="w-full bg-white py-20">
        <div className="w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[860px] flex flex-col gap-10">
            <div className="text-center">
              <p className="font-secondary text-[11px] font-semibold tracking-[0.14em] uppercase text-[#AEAEB2] mb-3">
                Designers love it
              </p>
              <h2 className="font-secondary font-extrabold text-[30px] md:text-[38px] text-[#0F0F0F] leading-[1.1]">
                What our members say
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  quote:
                    "I used to spend Sundays scrolling through apps just to find a reference. Now I open UIBite and it's all there.",
                  name: "Nadia R.",
                  role: "Product Designer",
                },
                {
                  quote:
                    "The Figma plugin alone is worth it — being able to paste any screen straight into my file saves me so much time.",
                  name: "Bram K.",
                  role: "UI Designer, Startup",
                },
                {
                  quote:
                    "Getting the full flow instead of a single screen changed how I do research. I finally see the whole journey, not just fragments.",
                  name: "Tira M.",
                  role: "Senior UX Designer",
                },
              ].map((t) => (
                <div
                  key={t.name}
                  className="flex flex-col gap-4 p-6 rounded-[18px] border border-[#EBEBEB] bg-[#F9F9F9]"
                >
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="font-secondary text-[13px] text-[#555] leading-[1.75] italic flex-1">
                    "{t.quote}"
                  </p>
                  <div>
                    <p className="font-secondary font-bold text-[13px] text-[#0F0F0F]">{t.name}</p>
                    <p className="font-secondary text-[12px] text-[#AEAEB2]">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section className="w-full bg-[#F7F7F7] py-20">
        <div className="w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[700px] flex flex-col gap-10">
            <div className="text-center">
              <p className="font-secondary text-[11px] font-semibold tracking-[0.14em] uppercase text-[#AEAEB2] mb-3">
                Questions
              </p>
              <h2 className="font-secondary font-extrabold text-[30px] md:text-[38px] text-[#0F0F0F] leading-[1.1]">
                Frequently asked
              </h2>
            </div>

            <div className="bg-white rounded-[20px] border border-[#EBEBEB] px-6 divide-y divide-[#F0F0F0]">
              {FAQS.map((faq) => (
                <FAQItem key={faq.q} q={faq.q} a={faq.a} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────── */}
      <section className="w-full bg-[#0C0C0C] py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[260px] bg-purple-600/20 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[640px] flex flex-col items-center text-center gap-6">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="font-secondary font-extrabold text-[36px] md:text-[48px] text-white leading-[1.08] tracking-tight"
            >
              Your next great design starts with the right reference.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="font-secondary text-[15px] text-white/40 leading-[1.7]"
            >
              Flexible pricing that fits your workflow. Tell us what you need and we'll take it from there.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="flex flex-col sm:flex-row items-center gap-3 mt-2"
            >
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-secondary font-bold text-[15px] transition-colors"
              >
                Request a Demo
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/15 hover:border-white/30 text-white/60 hover:text-white font-secondary font-semibold text-[15px] transition-colors"
              >
                Contact Sales
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />

      <AuthModal
        initialMode="login"
        isOpen={isOpenAuth}
        onClose={() => setIsOpenAuth(false)}
      />
      <PaymentComingSoonModal
        isOpen={isComingSoonOpen}
        onClose={() => setIsComingSoonOpen(false)}
      />
    </>
  );
};

export default PricingPage;
