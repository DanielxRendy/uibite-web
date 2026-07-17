import { AuthModal } from "@/components/AuthModal";
import SEO from "@/components/SEO";
import { Header, Footer } from "@/components/molecules";
import { motion } from "framer-motion";
import { ArrowRight, CreditCard, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: {
    delay,
    duration: 0.55,
    ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  },
});

const PaymentComingSoonPage: React.FC = () => {
  const [isOpenAuth, setIsOpenAuth] = useState(false);

  return (
    <>
      <SEO
        title="Upgrading Payments — Coming Soon – UIBite"
        description="UIBite is upgrading its payment system to a new provider. New subscriptions and purchases are temporarily paused — existing Pro members are unaffected."
      />

      <Header
        scrolled={false}
        transparentBg={true}
        onOpenAuthModal={() => setIsOpenAuth(true)}
      />

      <main className="min-h-screen bg-[#0C0C0C] flex items-center">
        <section className="relative w-full pt-40 pb-28 px-4 md:px-0 overflow-hidden">
          {/* Ambient glows */}
          <div className="absolute top-0 left-1/3 w-[500px] h-[500px] rounded-full bg-purple-600/15 blur-[140px] pointer-events-none" />
          <div className="absolute top-20 right-1/4 w-[380px] h-[380px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />

          <div className="relative flex w-full justify-center">
            <div className="w-full max-w-[720px] flex flex-col items-center gap-7 text-center">
              <motion.div
                {...fadeUp(0)}
                className="w-16 h-16 rounded-[20px] bg-purple-500/10 border border-purple-400/20 flex items-center justify-center"
              >
                <CreditCard className="w-7 h-7 text-purple-400" />
              </motion.div>

              <motion.div
                {...fadeUp(0.06)}
                className="inline-flex items-center gap-2 bg-purple-500/15 border border-purple-400/25 rounded-full px-4 py-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                <span className="font-secondary text-[11px] font-semibold tracking-[0.14em] uppercase text-purple-300">
                  Coming Soon
                </span>
              </motion.div>

              <motion.h1
                {...fadeUp(0.12)}
                className="font-secondary font-extrabold text-[36px] md:text-[56px] text-white leading-[1.1]"
              >
                We're upgrading
                <br />
                <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                  how you pay.
                </span>
              </motion.h1>

              <motion.p
                {...fadeUp(0.18)}
                className="font-secondary text-[15px] md:text-[16px] text-white/50 leading-[1.75] max-w-[480px]"
              >
                We're moving to a new, more reliable payment provider. New
                subscriptions and one-time purchases are paused for a short
                while — thanks for your patience.
              </motion.p>

              <motion.div
                {...fadeUp(0.22)}
                className="w-full max-w-[440px] rounded-[20px] border border-white/10 bg-white/[0.03] px-6 py-5 text-left"
              >
                <p className="font-secondary font-semibold text-[13px] text-white/80">
                  Already a Pro member?
                </p>
                <p className="font-secondary text-[13px] text-white/45 leading-[1.7] mt-1.5">
                  Your subscription, features, and billing continue to work
                  exactly as before. Manage your plan anytime from your
                  profile.
                </p>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 mt-3 font-secondary text-[13px] font-semibold text-purple-300 hover:text-purple-200 transition-colors"
                >
                  Go to Profile
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>

              <motion.div
                {...fadeUp(0.28)}
                className="flex flex-col sm:flex-row items-center gap-3 mt-2"
              >
                <Link
                  to="/"
                  className="flex items-center gap-2 h-12 px-8 rounded-[20px] bg-gradient-to-r from-purple-600 to-blue-600 text-white font-secondary font-bold text-[14px] shadow-lg shadow-purple-900/40 hover:shadow-purple-700/50 hover:scale-[1.03] transition-all duration-200"
                >
                  <Sparkles className="w-4 h-4" />
                  Explore Apps
                </Link>
                <a
                  href="mailto:support@uibite.xyz"
                  className="flex items-center gap-1.5 h-12 px-6 rounded-[20px] border border-white/15 text-white/60 font-secondary text-[14px] hover:border-white/30 hover:text-white transition-all"
                >
                  Contact Support
                </a>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <AuthModal isOpen={isOpenAuth} onClose={() => setIsOpenAuth(false)} />
    </>
  );
};

export default PaymentComingSoonPage;
