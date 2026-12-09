import { Monitor, Users, Package, Download, ArrowRight } from "lucide-react";

const steps = [
  {
    number: "1",
    title: "Start",
    description: 'Visit the site and click "Create Free Invoice".',
    icon: Monitor,
  },
  {
    number: "2",
    title: "Business & Client",
    description: "Add your business details and upload your logo.",
    icon: Users,
  },
  {
    number: "3",
    title: "Add Items",
    description: "Add your services or products, quantity and price.",
    icon: Package,
  },
  {
    number: "4",
    title: "Preview & Download",
    description: "Review your invoice and download or print it instantly.",
    icon: Download,
  },
];

const HowItWorks = () => {
  return (
    <section className="relative overflow-hidden bg-white px-5 py-12 sm:px-8 sm:py-16 lg:px-16">

      <div className="relative z-10 mx-auto max-w-[1250px]">

        {/* Section Heading */}
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
            How It Works
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Create your professional invoice in four simple steps.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative" >
                {/* Step Card */}
                <div className="flex h-full items-start gap-4 rounded-2xl border border-gray-100 bg-[#FFFCFA] p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">

                  {/* Icon */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFF0E7] text-[#F15A24]">
                    <Icon size={21} strokeWidth={2.2} />
                  </div>

                  {/* Content */}
                  <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F15A24] text-xs font-bold text-white">
                        {step.number}
                      </span>

                      <h3 className="text-sm font-bold text-gray-950">
                        {step.title}
                      </h3>
                    </div>

                    <p className="text-xs leading-relaxed text-gray-600">
                      {step.description}
                    </p>
                  </div>

                </div>

                {/* Connecting Arrow - Desktop */}
                {index !== steps.length - 1 && (
                  <div className="absolute -right-6 top-1/2 z-10 hidden -translate-y-1/2 text-[#F15A24] lg:block">
                    <ArrowRight size={21} strokeWidth={2.5} />
                  </div>
                )}

              </div>
            );
          })}

        </div>

      </div>

    </section>
  );
};

export default HowItWorks;
