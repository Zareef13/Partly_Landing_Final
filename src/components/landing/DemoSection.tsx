const DemoSection = () => {
  return (
    <section id="demo" className="py-10 sm:py-12" style={{ backgroundColor: '#FAFAFA', scrollMarginTop: '80px' }}>
      <div className="section-container">
        {/* Heading & Subtitle */}
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="headline-lg text-foreground mb-3 sm:mb-4">
            Watch Our Demo
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            Here's what Partly generates from a single SKU and a few specs.
          </p>
        </div>

        {/* Demo Video Card - Responsive aspect ratio */}
        <div className="max-w-4xl mx-auto my-6 sm:my-10">
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <iframe
              src="https://drive.google.com/file/d/1VayP1uUrZFYrPTUd_sI9CRMPVyv47d5E/preview"
              allow="autoplay"
              className="absolute inset-0 w-full h-full"
              style={{ 
                borderRadius: '12px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.08)'
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default DemoSection;
