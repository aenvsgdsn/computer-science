import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export const CTA = () => {
  return (
    <section className="py-12 md:py-24 relative overflow-hidden">
      <div className="absolute inset-0 animated-gradient opacity-90" />
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center text-white px-2">
          <Sparkles className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-4 md:mb-6 animate-bounce-gentle" />
          <h2 className="text-3xl md:text-5xl font-bold mb-4 md:mb-6">Ready to Speak the Language of Tech?</h2>
          <p className="text-base md:text-xl opacity-90 mb-8 md:mb-10">
            Join thousands of CS students mastering technical vocabulary. Start your journey today — it&apos;s free to begin!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" variant="secondary" className="text-base md:text-lg px-6 md:px-8 py-5 md:py-6 bg-white text-primary hover:bg-white/90 w-full sm:w-auto">
              <Link to="/auth?mode=signup">Get Started Free<ArrowRight className="ml-2 w-5 h-5" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="text-base md:text-lg px-6 md:px-8 py-5 md:py-6 border-white bg-white/20 text-white font-semibold hover:bg-white/30 backdrop-blur-sm w-full sm:w-auto">
              <Link to="/auth?mode=signup&role=teacher">Register as Teacher</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
