import { useState, useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Loader2, Calendar, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SCHEDULER_URL, SCHEDULER_CONFIG } from "@/config/scheduler";

const WaitlistSection = () => {
  const { toast } = useToast();
  const [schedulerVisible, setSchedulerVisible] = useState(true);
  const [iframeReady, setIframeReady] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [showFallbackForm, setShowFallbackForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    message: ""
  });

  // Preconnect to scheduler domain on mount for faster loading
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = 'https://calendar.google.com';
    document.head.appendChild(link);
    
    const dnsPrefetch = document.createElement('link');
    dnsPrefetch.rel = 'dns-prefetch';
    dnsPrefetch.href = 'https://calendar.google.com';
    document.head.appendChild(dnsPrefetch);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(dnsPrefetch);
    };
  }, []);

  // Auto-load scheduler when navigating via #book-demo (high-intent path)
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#book-demo') {
        setSchedulerVisible(true);
        // Redirect to #waitlist so the browser scrolls to the scheduler section
        window.location.hash = 'waitlist';
      }
    };

    // Check on mount
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Auto-load scheduler when section scrolls into view
  useEffect(() => {
    if (schedulerVisible) return; // Already visible, no need to observe

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setSchedulerVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 } // Trigger when 10% of section is visible
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [schedulerVisible]);

  // Lazy load the scheduler on first interaction (fallback)
  const handleLoadScheduler = useCallback(() => {
    if (!schedulerVisible) {
      setSchedulerVisible(true);
    }
  }, [schedulerVisible]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name.trim() || !formData.email.trim()) {
      toast({
        title: "Please fill in required fields",
        description: "Name and email are required.",
        variant: "destructive"
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke("waitlist", {
        body: {
          name: formData.name,
          email: formData.email,
          company: formData.company,
          role: "", // Not collected in fallback form
          bottleneck: formData.message,
          requestType: "different_time" // Flag to indicate this is a fallback request
        },
      });

      if (error) throw error;
      
      setIsSubmitted(true);
      toast({
        title: "Request received!",
        description: "We'll reach out to find a time that works for you."
      });
    } catch (error: any) {
      console.error("Fallback form submission error:", error);
      toast({
        title: "Something went wrong",
        description: "Please try again later.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section ref={sectionRef} id="book-demo" className="section-padding bg-secondary/30" style={{ scrollMarginTop: '80px' }}>
      <div className="section-container">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-6 sm:mb-10">
            <h2 className="headline-lg text-foreground mb-3 sm:mb-4">
              See Partly in Action
            </h2>
            <p className="subheadline max-w-2xl mx-auto">
              Schedule a personalized demo to see how Partly can transform your product content workflow.
            </p>
          </div>

          {/* Two-column layout: Overview + Scheduler - Currently single column with Overview commented out */}
          <div className="max-w-4xl mx-auto">
            {/* Overview Panel - COMMENTED OUT FOR NOW */}
            {/*
            <div 
              className="bg-background p-6 sm:p-8 lg:p-10 flex flex-col justify-center mb-6 lg:mb-8"
              style={{ 
                borderRadius: `${SCHEDULER_CONFIG.borderRadius}px`,
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                border: '1px solid hsl(var(--border))'
              }}
            >
              <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-6">
                Overview
              </h3>
              <div className="space-y-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
                <p>
                  A brief conversation to understand your product content workflow and evaluate whether Partly is a good fit.
                </p>
                <p>
                  We will review your current catalog process, discuss key bottlenecks, and show how Partly helps teams generate accurate, SEO-optimized product content at scale.
                </p>
                <p>
                  No preparation is required.
                </p>
              </div>
              <p className="mt-8 text-base font-medium text-foreground">
                Team Partly
              </p>
            </div>
            */}

            {/* Scheduler Embed Container */}
            <div 
              className="relative w-full bg-background overflow-hidden scheduler-container"
              style={{ 
                borderRadius: `${SCHEDULER_CONFIG.borderRadius}px`,
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                border: '1px solid hsl(var(--border))'
              }}
            >
              {!schedulerVisible ? (
                // Polished placeholder before scheduler loads - click to load
                <button
                  onClick={handleLoadScheduler}
                  className="group w-full flex flex-col items-center justify-center py-20 sm:py-24 cursor-pointer transition-all duration-300 scheduler-placeholder hover:bg-secondary/40"
                  aria-label="Load scheduler to choose a time"
                >
                  {/* Google Calendar-inspired icon */}
                  <div className="relative mb-6 transition-transform duration-300 group-hover:scale-105">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 border border-border/60 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:border-primary/30 transition-all duration-300">
                      <Calendar className="w-10 h-10 sm:w-12 sm:h-12 text-primary/80 group-hover:text-primary transition-colors duration-300" />
                    </div>
                    {/* Decorative accent */}
                    <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[hsl(var(--partly-accent))] opacity-80" />
                  </div>
                  
                  <p className="text-xl sm:text-2xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                    Choose a time that works for you
                  </p>
                  <p className="text-sm sm:text-base text-muted-foreground group-hover:text-foreground/70 transition-colors duration-300">
                    Click to load scheduler
                  </p>
                </button>
              ) : (
                // Scheduler iframe - provider agnostic, eager loading once triggered
                <iframe
                  src={SCHEDULER_URL}
                  className="w-full border-0 scheduler-iframe"
                  title="Schedule a demo"
                  allow="payment"
                  onLoad={() => setIframeReady(true)}
                />
              )}
            </div>
          </div>

          {/* Fallback Option - More Prominent */}
          <div className="mt-12 sm:mt-16 pt-8 sm:pt-10 border-t border-border/50 max-w-4xl mx-auto">
            <div className="text-center max-w-2xl mx-auto px-4">
              <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-2">
                Need a different time?
              </h3>
              <p className="text-base sm:text-lg text-muted-foreground mb-6">
                Just leave your details and we'll reach out to you ASAP.
              </p>
              
              {!showFallbackForm && !isSubmitted && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setShowFallbackForm(true)}
                  className="text-foreground/80 hover:text-foreground border-border hover:border-primary/50 hover:bg-secondary/60 px-8 h-12 text-base transition-all duration-300"
                >
                  Request a different time
                  <ChevronDown className="w-5 h-5 ml-2" />
                </Button>
              )}
            </div>

            {/* Fallback Form */}
            {showFallbackForm && !isSubmitted && (
              <div className="mt-8 max-w-2xl mx-auto">
                <form onSubmit={handleFallbackSubmit} className="card-elevated">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="fallback-name" className="block text-sm font-medium text-foreground mb-2">
                          Name <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="fallback-name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="John Smith"
                          className="h-12 sm:h-11"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="fallback-email" className="block text-sm font-medium text-foreground mb-2">
                          Work Email <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="fallback-email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="john@company.com"
                          className="h-12 sm:h-11"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="fallback-company" className="block text-sm font-medium text-foreground mb-2">
                        Company
                      </label>
                      <Input
                        id="fallback-company"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Acme Electronics"
                        className="h-12 sm:h-11"
                      />
                    </div>

                    <div>
                      <label htmlFor="fallback-message" className="block text-sm font-medium text-foreground mb-2">
                        Preferred time or message
                      </label>
                      <Textarea
                        id="fallback-message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="e.g., I'm available Tuesday afternoons PST, or anytime next week..."
                        className="min-h-[100px] resize-none"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      variant="secondary" 
                      size="lg" 
                      className="w-full min-h-[48px]"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Sending...
                        </>
                      ) : (
                        "Request a different time"
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Success State for Fallback Form */}
            {isSubmitted && (
              <div className="mt-8 max-w-2xl mx-auto">
                <div className="card-elevated text-center py-8">
                  <div className="w-14 h-14 rounded-full bg-partly-accent/10 mx-auto mb-4 flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-partly-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Request received!
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    We'll reach out soon to find a time that works for you.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Social Proof */}
          <p className="text-center text-xs sm:text-sm text-muted-foreground mt-8 sm:mt-10 px-2">
            Over <span className="font-medium text-foreground">100+ interviews</span> with distributors, suppliers, and engineering teams helped shape Partly.
          </p>
        </div>
      </div>
    </section>
  );
};

export default WaitlistSection;
