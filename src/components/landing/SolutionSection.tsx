import { LayoutGrid, ShieldCheck, Download, Sparkles } from "lucide-react";

const SolutionSection = () => {
  const features = [
    {
      icon: LayoutGrid,
      title: "Batch Processing",
      description: "Move from \"one MPN at a time\" to enriching your entire catalog in minutes, not months."
    },
    {
      icon: ShieldCheck,
      title: "Source Verification",
      description: "Every data point is pulled from verified manufacturer documentation to ensure technical accuracy and reliability."
    },
    {
      icon: Download,
      title: "Format-Ready Exports",
      description: "Skip the manual process. Get clean, structured data ready to plug directly into your PIM, CMS, or ERP."
    },
    {
      icon: Sparkles,
      title: "Brand Voice Alignment",
      description: "Our LLM layer does not just scrape data. It rewrites product features to match your specific brand voice and technical documentation style."
    }
  ];

  return (
    <section id="solution" className="section-padding" style={{ scrollMarginTop: '80px' }}>
      <div className="section-container">
        <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-16">
          <h2 className="headline-lg text-foreground mb-4">
            Partly automates the entire content pipeline.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {features.map((feature, index) => (
            <div 
              key={feature.title}
              className="group p-5 sm:p-6 rounded-2xl border border-border bg-card hover:border-muted-foreground/20 transition-all duration-300"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/5 group-hover:bg-primary/10 flex items-center justify-center mb-3 sm:mb-4 transition-colors">
                <feature.icon className="w-5 h-5 sm:w-6 sm:h-6 text-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2 text-base sm:text-lg">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
