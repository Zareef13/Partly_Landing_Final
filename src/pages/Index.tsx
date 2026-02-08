import Header from "@/components/landing/Header";
import HeroSection from "@/components/landing/HeroSection";
import WhyPartlySection from "@/components/landing/WhyPartlySection";
import ProblemSection from "@/components/landing/ProblemSection";
import SolutionSection from "@/components/landing/SolutionSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import DemoSection from "@/components/landing/DemoSection";
import WaitlistSection from "@/components/landing/WaitlistSection";
import Footer from "@/components/landing/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <WhyPartlySection />
        <ProblemSection />
        <HowItWorksSection />
        <SolutionSection />
        {/* <DemoSection /> */} {/* HIDDEN: Uncomment this line to show the "Watch Our Demo" section */}
        <WaitlistSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
