import { ArrowRight, Zap, ShieldCheck, Layers } from "lucide-react";
import InvoicePreview from "./InvoicePreview";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#FFFCFA]">

      {/* Main Hero */}
      <div className="relative z-10 mx-auto grid max-w-[1440px] items-center gap-4 px-5 pb-20 pt-12 sm:px-10 sm:pt-16 lg:grid-cols-2 lg:gap-10 lg:px-16 lg:pb-32 lg:pt-16">

        {/* Left Content */}
        <div className="relative z-20 mx-auto w-full max-w-xl text-center lg:mx-0 lg:text-left">

          {/* Badge */}
          <div className="mb-5 inline-flex rounded-full bg-[#FFE7DA] px-3 py-1.5">
            <span className="text-xs font-bold text-[#A83D19]">
              Free Invoice Generator
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-[34px] font-extrabold leading-[1.12] tracking-tight text-[#111111] sm:text-5xl lg:text-[54px]">
            Create Professional
            <br className="hidden sm:block" />
            {" "}Invoices in{" "}
            <span className="text-[#F15A24]">
              Seconds
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-gray-700 sm:text-base lg:mx-0">
            A fast, simple and free invoice generator for
            businesses, freelancers and entrepreneurs.
          </p>

          {/* CTA */}
          <div className="mt-6">
            <Link to="/create-invoice" className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#F15A24] px-8 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#DF4B19] hover:shadow-lg" >
                Create Free Invoice
                <ArrowRight size={19} />
            </Link>
          </div>

          {/* Benefits */}
          <div id="features" className="mx-auto mt-9 grid max-w-md grid-cols-3 divide-x divide-gray-200 lg:mx-0" >
            <div className="flex flex-col items-center gap-2 py-2">
              <Zap size={23} strokeWidth={2} />
              <span className="text-xs font-semibold text-gray-900">
                Fast
              </span>
            </div>

            <div className="flex flex-col items-center gap-2 py-2">
              <ShieldCheck size={23} strokeWidth={2} />
              <span className="text-xs font-semibold text-gray-900">
                Professional
              </span>
            </div>

            <div className="flex flex-col items-center gap-2 py-2">
              <Layers size={23} strokeWidth={2} />
              <span className="text-xs font-semibold text-gray-900">
                100% Free
              </span>
            </div>
          </div>

        </div>

        {/* Right Invoice Preview - Desktop */}
        <div className="hidden lg:flex lg:items-center lg:justify-center">
          <InvoicePreview />
        </div>

        {/* Decorative bottom waves */}
        <div className="pointer-events-none absolute bottom-0 left-0 z-0 w-full">
          <svg
            viewBox="0 0 1440 150"
            preserveAspectRatio="none"
            className="h-20 w-full sm:h-28"
          >
            <path
              d="M0 45 C170 110 280 10 480 45 S760 120 960 65 S1250 5 1440 35 L1440 150 L0 150 Z"
              fill="#FFE4D4"
            />

            <path
              d="M0 85 C220 15 350 130 560 85 S900 15 1100 65 S1320 115 1440 30 L1440 150 L0 150 Z"
              fill="#FFD0B4"
            />

            <path
              d="M700 150 C950 90 1170 35 1440 0 L1440 150 Z"
              fill="#FF9A60"
              opacity="0.75"
            />

            <path
              d="M0 115 C200 65 380 145 580 105 S1000 55 1200 110 S1360 120 1440 80 L1440 150 L0 150 Z"
              fill="#FFB17F"
              opacity="0.5"
            />
          </svg>
        </div>

      </div>

      {/* Mobile Invoice Preview */}
      <div className="relative z-10 mx-auto -mt-6 max-w-sm px-5 pb-12 lg:hidden">
        <div className="rounded-2xl bg-white p-3 shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
          <InvoicePreview />
        </div>
      </div>

    </section>
  );
};

export default Hero;
