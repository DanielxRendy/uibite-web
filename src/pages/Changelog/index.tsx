import { Footer, Header } from "@/components/molecules";
import { motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";

/* ─────────────────────────────────────────
   CHANGELOG DATA
   Add new entries at the top of the array.
   Each entry = one release / update.
──────────────────────────────────────────── */
type ChangeType = "new" | "improved" | "fixed" | "removed";

interface ChangeEntry {
  version: string;   // e.g. "2.3.0"
  date: string;      // e.g. "May 2026"
  highlight?: boolean; // marks the latest / most important release
  changes: { type: ChangeType; text: string }[];
}

const CHANGELOG: ChangeEntry[] = [
  /* ── Latest release — add your real notes here ── */
  {
    version: "2.3.0",
    date: "May 2026",
    highlight: true,
    changes: [
      { type: "new", text: "Bookmark save now requires login — keeps your data safe and synced." },
      { type: "new", text: "Plugin intro page — learn how to use UIBite inside Figma." },
      { type: "new", text: "What's New page (you're looking at it!)." },
      { type: "improved", text: "Skeleton loading redesigned with shimmer animation for a smoother feel." },
      { type: "improved", text: "Footer cleaned up — removed legacy nav links." },
      { type: "fixed", text: "Auth modal now properly triggered when unauthenticated user clicks Save in lightbox." },
    ],
  },
  {
    version: "2.2.0",
    date: "April 2026",
    changes: [
      { type: "new", text: "Screen lightbox — horizontal slider with thumbnail strip." },
      { type: "new", text: "SavePanel — annotate, tag, and organise bookmarked screens." },
      { type: "improved", text: "App detail hero with cinematic blurred backdrop." },
      { type: "fixed", text: "Keyboard navigation (← →) in lightbox." },
    ],
  },
  {
    version: "2.1.0",
    date: "March 2026",
    changes: [
      { type: "new", text: "Figma plugin alpha — closed beta started." },
      { type: "new", text: "Module detail page with grouped screens by module." },
      { type: "improved", text: "Infinite scroll performance on the home feed." },
      { type: "improved", text: "Filter sidebar with category, sub-category, market, and sort options." },
    ],
  },
  {
    version: "2.0.0",
    date: "February 2026",
    changes: [
      { type: "new", text: "UIBite 2.0 — completely rebuilt with a dark design system." },
      { type: "new", text: "Top 10 apps strip on homepage." },
      { type: "new", text: "Compare mode — side-by-side screen comparison." },
      { type: "new", text: "Google OAuth login." },
      { type: "removed", text: "Old light-theme home page (archived)." },
    ],
  },
];

/* ─── Badge colour per type ─── */
const TYPE_STYLES: Record<ChangeType, { bg: string; text: string; label: string }> = {
  new:      { bg: "bg-blue-500/10 border border-blue-400/25",    text: "text-blue-400",   label: "New" },
  improved: { bg: "bg-purple-500/10 border border-purple-400/25", text: "text-purple-400", label: "Improved" },
  fixed:    { bg: "bg-green-500/10 border border-green-400/25",   text: "text-green-400",  label: "Fixed" },
  removed:  { bg: "bg-red-500/10 border border-red-400/25",       text: "text-red-400",    label: "Removed" },
};

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

export default function ChangelogPage() {
  return (
    <>
      <Header scrolled={false} onOpenAuthModal={() => {}} />

      <main className="min-h-screen bg-[#0C0C0C]">

        {/* ── HEADER ── */}
        <section className="relative pt-36 pb-16 px-4 md:px-0 overflow-hidden">
          <div className="absolute top-0 left-1/3 w-[480px] h-[480px] rounded-full bg-purple-600/12 blur-[130px] pointer-events-none" />
          <div className="flex w-full justify-center">
            <div className="w-full max-w-[760px] flex flex-col items-center gap-6 text-center">
              <motion.div
                {...fadeUp(0)}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-[12px] font-secondary font-medium text-white/60 tracking-wide">
                  Release Notes
                </span>
              </motion.div>

              <motion.h1
                {...fadeUp(0.08)}
                className="text-[40px] md:text-[64px] font-secondary font-extrabold leading-[1.05] text-white"
              >
                What's New
              </motion.h1>
              <motion.p
                {...fadeUp(0.16)}
                className="text-[16px] font-secondary text-white/45 max-w-[480px] leading-[1.7]"
              >
                Every update, improvement, and fix — in one place. The latest changes are always at the top.
              </motion.p>
            </div>
          </div>
        </section>

        {/* ── TIMELINE ── */}
        <section className="py-12 pb-28 px-4 md:px-0">
          <div className="flex w-full justify-center">
            <div className="w-full max-w-[760px] flex flex-col gap-0">
              {CHANGELOG.map((entry, i) => (
                <motion.div
                  key={entry.version}
                  {...fadeUp(i * 0.06)}
                  className="relative flex gap-8 pb-12"
                >
                  {/* Timeline line */}
                  {i < CHANGELOG.length - 1 && (
                    <div className="absolute left-[15px] top-[32px] w-px h-[calc(100%-12px)] bg-white/[0.07]" />
                  )}

                  {/* Timeline dot */}
                  <div className="shrink-0 mt-1">
                    <div
                      className={`w-[31px] h-[31px] rounded-full border-2 flex items-center justify-center ${
                        entry.highlight
                          ? "border-purple-500 bg-purple-500/20"
                          : "border-white/15 bg-[#111]"
                      }`}
                    >
                      {entry.highlight ? (
                        <Zap className="w-3.5 h-3.5 text-purple-400" />
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-white/25" />
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col gap-5">
                    {/* Version header */}
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-secondary font-extrabold text-[20px] text-white">
                        v{entry.version}
                      </span>
                      <span className="font-secondary text-[13px] text-white/30">
                        {entry.date}
                      </span>
                      {entry.highlight && (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/25 text-purple-300 text-[11px] font-secondary font-semibold">
                          <Sparkles className="w-2.5 h-2.5" />
                          Latest
                        </span>
                      )}
                    </div>

                    {/* Change list */}
                    <div
                      className={`flex flex-col gap-2.5 p-5 rounded-[18px] border ${
                        entry.highlight
                          ? "border-purple-400/15 bg-purple-500/[0.04]"
                          : "border-white/[0.07] bg-white/[0.02]"
                      }`}
                    >
                      {entry.changes.map((c, j) => {
                        const s = TYPE_STYLES[c.type];
                        return (
                          <div key={j} className="flex items-start gap-3">
                            <span
                              className={`shrink-0 mt-0.5 inline-flex items-center h-5 px-2 rounded-full text-[10px] font-secondary font-bold tracking-wide ${s.bg} ${s.text}`}
                            >
                              {s.label}
                            </span>
                            <span className="font-secondary text-[14px] text-white/65 leading-[1.6]">
                              {c.text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}
