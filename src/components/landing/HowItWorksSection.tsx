import { FileInput, Sparkles, FileCheck } from "lucide-react";

const HowItWorksSection = () => {
  const steps = [
    {
      number: "01",
      icon: FileInput,
      title: "Upload CSV with SKUs",
      description: "Upload a spreadsheet of part numbers or manufacturer SKUs."
    },
    {
      number: "02",
      icon: Sparkles,
      title: "AI extracts and normalizes specifications",
      description: "Partly's AI finds, cleans, and structures all relevant product data."
    },
    {
      number: "03",
      icon: FileCheck,
      title: "Download ready-to-publish content",
      description: "Export distributor-ready descriptions, spec tables, and HTML in your preferred format."
    }
  ];

  return (
    <section id="how-it-works" className="section-padding bg-secondary/30" style={{ scrollMarginTop: '80px' }}>
      <div className="section-container">
        <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-16">
          <h2 className="headline-lg text-foreground mb-4">
            How Partly Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-16">
          {steps.map((step, index) => (
            <div key={step.number} className="relative">
              {/* Connector line - desktop only */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-1/2 w-full h-px bg-border" />
              )}
              
              <div className="relative text-center">
                <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl bg-card border border-border mx-auto mb-4 sm:mb-6 flex items-center justify-center">
                  <step.icon className="w-7 h-7 sm:w-10 sm:h-10 text-foreground" />
                </div>
                <span className="inline-block text-xs font-semibold text-muted-foreground tracking-wider mb-2">
                  STEP {step.number}
                </span>
                <h3 className="font-semibold text-base sm:text-lg text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default HowItWorksSection;
