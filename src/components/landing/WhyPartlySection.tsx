const WhyPartlySection = () => {
  return (
    <section id="why-partly" className="py-8 sm:py-10 lg:py-12" style={{ scrollMarginTop: '80px' }}>
      <div className="section-container">
        <div className="max-w-3xl mx-auto text-center mb-6 sm:mb-10">
          <h2 className="headline-lg text-foreground mb-4">
            Why Partly Exists
          </h2>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <iframe
              src="https://drive.google.com/file/d/1sshyrCX2D0NU5dP9sioHCxVgy_x4tyuF/preview"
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

export default WhyPartlySection;
