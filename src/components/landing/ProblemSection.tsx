import { FileSpreadsheet, Search, Upload } from "lucide-react";

const ProblemSection = () => {
  const problems = [
    {
      icon: FileSpreadsheet,
      title: "Scattered Product Information",
      description: "Product information is scattered across manufacturer websites, PDFs, emails, and distributor portals. Teams waste hours stitching together SKUs, specs, and images using spreadsheets and manual lookups."
    },
    {
      icon: Upload,
      title: "Painfully Manual Content Creation",
      description: "Marketing teams rely on slow, manual workflows to create SKU-level content. They rewrite descriptions, reformat everything into HTML, and upload it into their CMS one product at a time."
    }
  ];

  return (
    <section id="problem" className="section-padding bg-secondary/30" style={{ scrollMarginTop: '80px' }}>
      <div className="section-container">
        <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-16">
          <h2 className="headline-lg text-foreground mb-4">
            The current process is painfully manual.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 max-w-4xl mx-auto">
          {problems.map((problem, index) => (
            <div 
              key={problem.title}
              className="card-elevated"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-secondary flex items-center justify-center mb-3 sm:mb-4">
                <problem.icon className="w-5 h-5 sm:w-6 sm:h-6 text-foreground" />
              </div>
              <h3 className="font-semibold text-base sm:text-lg text-foreground mb-2">
                {problem.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {problem.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
