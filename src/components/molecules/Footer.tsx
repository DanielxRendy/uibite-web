import { Link } from "react-router-dom";

const NAV_LINKS = [
  { label: "Plugin (coming soon)", to: "/plugin/coming-soon" },
  { label: "What's New", to: "/changelog" },
  { label: "Request a Screenshot", to: "/request" },
  { label: "Pricing", to: "/pricing" },
];

export const Footer = () => {
  return (
    <footer className="w-full bg-[#0C0C0C] text-white">
      <div className="w-full flex justify-center px-4 md:px-0">
        <div className="w-full max-w-[1200px] py-14 flex flex-col gap-10">
          {/* Top row */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            {/* Brand */}
            <div className="flex flex-col gap-3 max-w-[280px]">
              <div className="flex items-center gap-2">
                <img
                  src="/assets/images/logo.png"
                  alt="UIBite logo"
                  className="w-8 h-8 object-contain"
                />
                <span className="font-belanosima text-[22px] text-purple-400 leading-none">
                  UIBite
                </span>
              </div>
              <p className="font-secondary text-[13px] text-white/50 leading-[1.65]">
                Discover inspiring mobile app designs. Browse hundreds of real
                screenshots and UI patterns, organized by category.
              </p>
            </div>

            {/* Nav links */}
            <div className="flex flex-col gap-3">
              <p className="font-secondary text-[11px] font-semibold tracking-[0.14em] uppercase text-white/30">
                Explore
              </p>
              <ul className="flex flex-col gap-2.5">
                {NAV_LINKS.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="font-secondary text-[14px] text-white/60 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Legal */}
            <div className="flex flex-col gap-3">
              <p className="font-secondary text-[11px] font-semibold tracking-[0.14em] uppercase text-white/30">
                Legal
              </p>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link
                    to="/privacy-policy"
                    className="font-secondary text-[14px] text-white/60 hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="font-secondary text-[14px] text-white/60 hover:text-white transition-colors"
                  >
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="font-secondary text-[14px] text-white/60 hover:text-white transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-white/10" />

          {/* Bottom row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <p className="font-secondary text-[12px] text-white/30">
              © {new Date().getFullYear()} UIBite. All rights reserved.
            </p>

          </div>
        </div>
      </div>
    </footer>
  );
};
