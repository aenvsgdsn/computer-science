import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export const Hero = () => {
  return (
    <section className="relative min-h-[80vh] md:min-h-[90vh] flex items-center overflow-hidden">
      {/* Dark background image with overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/hero-bg.jpg')" }}
      />
      {/* No overlay - clean 3D background */}

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-black/10 border border-black/20 mb-6 md:mb-8 animate-fade-in">
            <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-primary" />
            <span className="text-xs md:text-sm font-medium text-foreground">Master CS Jargon with AI-Powered Learning</span>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold mb-4 md:mb-6 text-foreground animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Welcome to
            <span className="block mt-1 md:mt-2 text-primary">CS Jargon</span>
          </h1>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-foreground mb-4 md:mb-6 animate-fade-in" style={{ animationDelay: "0.15s" }}>
            Learn Computer Science Vocabulary
          </h2>
          <p className="text-base md:text-xl text-muted-foreground mb-8 md:mb-10 max-w-2xl mx-auto px-2 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Confused about which course to take? We've got you covered! Browse courses and
            discover the best option for you. It's free! <strong className="text-foreground">CS Jargon</strong> is our effort to teach
            the basics and those CS terms in a short time that took years to master.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Button asChild size="lg" className="text-base md:text-lg px-6 md:px-8 py-5 md:py-6 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg transition-all w-full sm:w-auto">
              <Link to="/auth?mode=signup">Start Learning Free<ArrowRight className="ml-2 w-5 h-5" /></Link>
            </Button>
            <Button asChild size="lg" className="text-base md:text-lg px-6 md:px-8 py-5 md:py-6 bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 w-full sm:w-auto">
              <Link to="/auth?mode=login">I'm a Teacher</Link>
            </Button>
          </div>
          <div className="mt-10 md:mt-16 grid grid-cols-3 gap-4 md:gap-8 max-w-lg mx-auto animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <div className="text-center"><div className="text-2xl md:text-3xl font-bold text-foreground">500+</div><div className="text-xs md:text-sm text-muted-foreground">CS Terms</div></div>
            <div className="text-center"><div className="text-2xl md:text-3xl font-bold text-foreground">3</div><div className="text-xs md:text-sm text-muted-foreground">Skill Levels</div></div>
            <div className="text-center"><div className="text-2xl md:text-3xl font-bold text-foreground">∞</div><div className="text-xs md:text-sm text-muted-foreground">Practice</div></div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};
