import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const scrollToScheduler = (e: React.MouseEvent<HTMLAnchorElement> | React.TouchEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const element = document.getElementById("book-demo");
  if (element) {
    const offsetPosition = element.getBoundingClientRect().top + window.scrollY - 60;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  }
};

const scrollToHowItWorks = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const howItWorksSection = document.getElementById("how-it-works");
  if (howItWorksSection) {
    const headerOffset = 60;
    const elementPosition = howItWorksSection.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  }
};

const HeroSection = () => {
  return (
    <section className="pt-24 sm:pt-32 pb-4 sm:pb-6 lg:pt-40 lg:pb-8 relative">
      {/* Soft radial background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 40%, #F8F9FA 0%, transparent 70%)",
        }}
      />
      <div className="section-container">
        <div className="max-w-4xl mx-auto text-center px-2 sm:px-0">
          <p
            className="text-3xl sm:text-5xl md:text-7xl lg:text-[96px] uppercase mb-3 sm:mb-4 fade-in-up"
            style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#0B0F14",
              transform: "scaleX(1.18)",
            }}
          >
            PARTLY
          </p>
          <h1
            className="text-lg sm:text-[24px] md:text-[32px] lg:text-[48px] max-w-[950px] mx-auto mb-8 sm:mb-10 fade-in-up px-2 sm:px-0"
            style={{
              fontWeight: 500,
              lineHeight: 1.4,
              color: "#374151",
            }}
          >
            Upload your list of SKUs to generate SEO-optimized descriptions in seconds.
          </h1>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 fade-in-up stagger-2">
            <Button variant="hero" size="xl" className="w-full sm:w-auto min-h-[48px] sm:min-h-0" asChild>
              <a href="#book-demo" onClick={scrollToScheduler}>
                Book a Demo
              </a>
            </Button>
            <Button variant="hero-secondary" size="xl" className="w-full sm:w-auto min-h-[48px] sm:min-h-0" asChild>
              <a href="#how-it-works" onClick={scrollToHowItWorks} className="flex items-center justify-center gap-2">
                How it Works
                <ArrowRight className="w-4 h-4" />
              </a>
            </Button>
          </div>

          {/* Vertical spacer to restore visual balance after removing "Watch our Demo" */}
          <div className="h-5 sm:h-6" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
