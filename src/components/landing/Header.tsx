import { Button } from "@/components/ui/button";
import partlyLogoFull from "@/assets/partly-logo-full.png";

const scrollToScheduler = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const element = document.getElementById("book-demo");
  if (element) {
    const offsetPosition = element.getBoundingClientRect().top + window.pageYOffset - 60;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  }
};

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="section-container">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo - maintains aspect ratio on mobile */}
          <a href="/" className="flex items-center flex-shrink-0 cursor-pointer">
            <img
              src={partlyLogoFull}
              alt="Partly"
              className="h-6 sm:h-7 md:h-9 w-auto object-contain max-w-[100px] sm:max-w-none"
            />
          </a>

          {/* Navigation */}
          <div className="flex items-center gap-3 sm:gap-8">
            {/* Hide text links on mobile, show only CTA */}
            <a
              href="#how-it-works"
              className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              How it Works
            </a>
            <Button size="sm" className="h-9 sm:h-10 px-3 sm:px-4 text-xs sm:text-sm" asChild>
              <a href="#book-demo" onClick={scrollToScheduler}>
                Book a Demo
              </a>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
