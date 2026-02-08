import partlyLogoFull from "@/assets/partly-logo-full.png";

const Footer = () => {
  return (
    <footer className="py-8 sm:py-12 border-t border-border">
      <div className="section-container">
        <div className="flex flex-col items-center gap-4 sm:gap-6 md:flex-row md:justify-between">
          <a href="/" className="flex items-center">
            <img src={partlyLogoFull} alt="Partly" className="h-6 sm:h-7 w-auto object-contain" />
          </a>

          <p className="text-xs sm:text-sm text-muted-foreground order-3 md:order-2">
            © 2025 Partly. All rights reserved.
          </p>

          <a 
            href="mailto:info@partly.solutions" 
            className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors order-2 md:order-3"
          >
            info@partly.solutions
          </a>
        </div>

        <p 
          className="text-center mt-6 sm:mt-8 text-xs px-4"
          style={{ color: '#9CA3AF', fontWeight: 400 }}
        >
          Partly is currently being developed as part of an academic research project at Stanford University.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
