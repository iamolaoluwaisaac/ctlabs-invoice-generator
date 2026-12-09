import { useState } from "react";
import { Menu, X } from "lucide-react";
import ctlabsLogo from "@/assets/ctlabs-logo-transparent.png";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="relative z-50 w-full overflow-hidden border-b border-gray-100 bg-white">
      {/* Decorative background */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-full w-32 bg-orange-50/70"
        style={{
          clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
        }}
      />

      <nav className="relative mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        
        {/* Logo and Navigation */}
        <div className="flex items-center gap-5 md:gap-7 lg:gap-9">

          {/* Logo */}
          <a href="#top" onClick={closeMenu} className="shrink-0">
            <img
              src={ctlabsLogo}
              alt="CTLabs Software Solutions"
              className="h-auto w-[125px] object-contain sm:w-[140px]"
            />
          </a>

          {/* Divider */}
          <div className="hidden h-7 w-px bg-gray-300 md:block" />

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-8 md:flex">
            <a href="#top" className="text-sm font-semibold text-[#EA5B25] transition-colors hover:text-orange-700" >
              Invoice Generator
            </a>

            <a href="#features" className="text-sm font-medium text-gray-800 transition-colors hover:text-[#EA5B25]" >
              Features
            </a>

            <a href="#faq" className="text-sm font-medium text-gray-800 transition-colors hover:text-[#EA5B25]" >
              FAQ
            </a>
          </div>
        </div>

        {/* Free Badge */}
        <div className="hidden rounded-full bg-[#FFF0E5] px-5 py-2.5 md:block">
          <span className="text-xs font-semibold text-gray-900 sm:text-sm">
            100% Free • No Sign Up
          </span>
        </div>

        {/* Mobile Menu Button */}
        <button type="button" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label={isMenuOpen ? "Close menu" : "Open menu"} aria-expanded={isMenuOpen} className="relative z-10 rounded-lg p-2 text-gray-800 transition-colors hover:bg-gray-100 md:hidden" >
          {isMenuOpen ? ( <X size={24} /> ) : ( <Menu size={24} /> )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="relative border-t border-gray-100 bg-white px-5 py-5 shadow-lg md:hidden">
          <div className="flex flex-col gap-5">

            <a href="#top" onClick={closeMenu} className="text-sm font-semibold text-[#EA5B25]" >
              Invoice Generator
            </a>

            <a href="#features" onClick={closeMenu} className="text-sm font-medium text-gray-800 hover:text-[#EA5B25]" >
              Features
            </a>

            <a href="#faq" onClick={closeMenu} className="text-sm font-medium text-gray-800 hover:text-[#EA5B25]" >
              FAQ
            </a>

            <div className="w-fit rounded-full bg-[#FFF0E5] px-4 py-2">
              <span className="text-xs font-semibold text-gray-900">
                100% Free • No Sign Up
              </span>
            </div>

          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
