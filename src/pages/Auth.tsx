import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Code2, GraduationCap, Users, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { signUp, signIn, AppRole } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const emailSchema = z.string().email("Please enter a valid email address");
const passwordSchema = z.string().min(6, "Password must be at least 6 characters");
const nameSchema = z.string().min(2, "Name must be at least 2 characters");

export const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const initialRole = searchParams.get("role") as AppRole || "student";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<AppRole>(initialRole);
  const [errors, setErrors] = useState<{ email?: string; password?: string; name?: string }>({});

  const validateForm = () => {
    const newErrors: typeof errors = {};
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) newErrors.email = emailResult.error.errors[0].message;
    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) newErrors.password = passwordResult.error.errors[0].message;
    if (mode === "signup") {
      const nameResult = nameSchema.safeParse(fullName);
      if (!nameResult.success) newErrors.name = nameResult.error.errors[0].message;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
        toast({ title: "Welcome back!", description: "You have successfully logged in." });
      } else {
        await signUp(email, password, fullName, role);
        toast({ title: "Account created!", description: "Welcome to CS Jargon. Let's start learning!" });
      }
      const dashboardPath = role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";
      navigate(dashboardPath);
    } catch (error: any) {
      let errorMessage = "An error occurred. Please try again.";
      if (error.message?.includes("User already registered")) errorMessage = "This email is already registered. Please log in instead.";
      else if (error.message?.includes("Invalid login credentials")) errorMessage = "Invalid email or password. Please try again.";
      else if (error.message) errorMessage = error.message;
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="fixed inset-0 animated-gradient opacity-5 pointer-events-none" />
      <div className="fixed top-4 left-4 z-20">
        <Button variant="outline" size="sm" asChild>
          <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" />Back to Home</Link>
        </Button>
      </div>
      <Card className="w-full max-w-md relative z-10 shadow-xl">
        <CardHeader className="text-center pb-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Code2 className="w-7 h-7 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl">{mode === "login" ? "Welcome Back" : "Create Account"}</CardTitle>
          <CardDescription>{mode === "login" ? "Sign in to continue your learning journey" : "Join CS Jargon and master CS vocabulary"}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={mode} onValueChange={(v) => setMode(v as "login" | "signup")} className="mb-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Log In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
          </Tabs>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Enter your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={isLoading} />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
            </div>
            {mode === "signup" && (
              <div className="space-y-3">
                <Label>I am a...</Label>
                <RadioGroup value={role} onValueChange={(v) => setRole(v as AppRole)} className="grid grid-cols-2 gap-4">
                  <Label htmlFor="student" className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${role === "student" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                    <RadioGroupItem value="student" id="student" className="sr-only" />
                    <GraduationCap className={`w-8 h-8 ${role === "student" ? "text-primary" : "text-muted-foreground"}`} />
                    <span className={role === "student" ? "font-medium text-primary" : ""}>Student</span>
                  </Label>
                  <Label htmlFor="teacher" className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${role === "teacher" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                    <RadioGroupItem value="teacher" id="teacher" className="sr-only" />
                    <Users className={`w-8 h-8 ${role === "teacher" ? "text-primary" : "text-muted-foreground"}`} />
                    <span className={role === "teacher" ? "font-medium text-primary" : ""}>Teacher</span>
                  </Label>
                </RadioGroup>
              </div>
            )}
            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? "Please wait..." : mode === "login" ? "Log In" : "Create Account"}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <p>Don't have an account?{" "}<button onClick={() => setMode("signup")} className="text-primary hover:underline font-medium">Sign up</button></p>
            ) : (
              <p>Already have an account?{" "}<button onClick={() => setMode("login")} className="text-primary hover:underline font-medium">Log in</button></p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthPage;
