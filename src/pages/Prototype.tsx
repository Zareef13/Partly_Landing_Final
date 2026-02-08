import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Prototype = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="section-container py-8">
        <Button variant="ghost" size="sm" asChild className="mb-8">
          <a href="/" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>
        </Button>

        <div className="max-w-4xl mx-auto text-center">
          <h1 className="headline-lg text-foreground mb-4">
            Prototype Demo
          </h1>
          <p className="subheadline mb-12">
            This page will showcase the Partly prototype. Coming soon.
          </p>

          <div className="aspect-video rounded-2xl bg-muted border border-border flex items-center justify-center">
            <div className="text-center p-8">
              <div className="w-20 h-20 rounded-2xl bg-secondary mx-auto mb-6 flex items-center justify-center">
                <span className="text-4xl">🚧</span>
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Under Construction
              </h2>
              <p className="text-muted-foreground">
                The interactive prototype will be available here soon.
              </p>
            </div>
          </div>

          <div className="mt-12">
            <Button variant="hero" size="lg" asChild>
              <a href="/#waitlist">Book a Demo</a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Prototype;
