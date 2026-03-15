import { Button } from "@/components/ui/button";
import { Code2, Menu, X } from "lucide-react";
import { useState, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardLink = () => {
    if (role === "teacher") return "/teacher/dashboard";
    return "/student/dashboard";
  };

  const scrollToSection = useCallback((sectionId: string) => {
    setIsOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.pathname, navigate]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl">
              CS <span className="gradient-text">Jargon</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
            <button onClick={() => scrollToSection("features")} className="text-muted-foreground hover:text-foreground transition-colors">Features</button>
            <button onClick={() => scrollToSection("levels")} className="text-muted-foreground hover:text-foreground transition-colors">Levels</button>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <Button asChild><Link to={getDashboardLink()}>Dashboard</Link></Button>
            ) : (
              <>
                <Button asChild variant="ghost"><Link to="/auth?mode=login">Log In</Link></Button>
                <Button asChild><Link to="/auth?mode=signup">Sign Up</Link></Button>
              </>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col gap-4">
              <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors" onClick={() => setIsOpen(false)}>Home</Link>
              <button className="text-muted-foreground hover:text-foreground transition-colors text-left" onClick={() => scrollToSection("features")}>Features</button>
              <button className="text-muted-foreground hover:text-foreground transition-colors text-left" onClick={() => scrollToSection("levels")}>Levels</button>
              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                {user ? (
                  <Button asChild onClick={() => setIsOpen(false)}><Link to={getDashboardLink()}>Dashboard</Link></Button>
                ) : (
                  <>
                    <Button asChild variant="ghost" onClick={() => setIsOpen(false)}><Link to="/auth?mode=login">Log In</Link></Button>
                    <Button asChild onClick={() => setIsOpen(false)}><Link to="/auth?mode=signup">Sign Up</Link></Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
