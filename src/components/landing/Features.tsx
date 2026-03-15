import { 
  Brain, Target, Trophy, Users, BookOpen, BarChart3, Flame, Award
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  { icon: Target, title: "Placement Test", description: "Take our intelligent assessment to find your level - Beginner, Intermediate, or Advanced.", gradient: "from-primary to-secondary" },
  { icon: Brain, title: "Personalized Learning", description: "Content tailored to your skill level with flashcards, quizzes, and real-world examples.", gradient: "from-secondary to-accent" },
  { icon: Flame, title: "Streaks & Motivation", description: "Build daily learning habits with streak tracking and motivational badges.", gradient: "from-warning to-destructive" },
  { icon: BookOpen, title: "Rich Content Library", description: "Access curated books, articles, and resources from IEEE, ACM, and more.", gradient: "from-accent to-success" },
  { icon: Users, title: "Teacher Connection", description: "Connect with expert teachers for guidance and personalized feedback.", gradient: "from-primary to-accent" },
  { icon: Award, title: "Certificates & Awards", description: "Earn certificates, recommendation letters, and build your learning portfolio.", gradient: "from-success to-primary" },
  { icon: BarChart3, title: "Progress Tracking", description: "Visualize your journey with detailed analytics and progress reports.", gradient: "from-secondary to-warning" },
  { icon: Trophy, title: "Gamification", description: "Compete on leaderboards, earn badges, and celebrate achievements.", gradient: "from-warning to-accent" },
];

export const Features = () => {
  return (
    <section className="py-12 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10 md:mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Everything You Need to
            <span className="gradient-text block">Master CS Vocabulary</span>
          </h2>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto px-2">
            A comprehensive platform designed specifically for Computer Science students to master technical terminology.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          {features.map((feature, index) => (
            <Card 
              key={feature.title}
              className="group hover:shadow-lg transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader className="p-4 md:p-6">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-2 md:mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <CardTitle className="text-base md:text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 md:px-6 md:pb-6 pt-0">
                <p className="text-xs md:text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
