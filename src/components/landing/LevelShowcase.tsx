import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

const levels = [
  { name: "Beginner", subtitle: "A1-A2 Level", duration: "6 weeks", color: "bg-success", badgeVariant: "default" as const, description: "Build your foundation with core CS vocabulary and basic programming terms.", topics: ["Basic programming vocabulary", "Common acronyms (API, RAM, CPU)", "Simple data types", "Coding environment terms", "Error messages basics"] },
  { name: "Intermediate", subtitle: "B1-B2 Level", duration: "8 weeks", color: "bg-warning", badgeVariant: "secondary" as const, description: "Expand your vocabulary with contextual usage and professional terminology.", topics: ["Advanced programming concepts", "Software architecture terms", "Database terminology", "Networking vocabulary", "Documentation skills"] },
  { name: "Advanced", subtitle: "C1-C2 Level", duration: "14 weeks", color: "bg-secondary", badgeVariant: "outline" as const, description: "Master professional jargon for research papers and technical interviews.", topics: ["Research paper vocabulary", "System design terminology", "Cloud computing jargon", "AI/ML terminology", "Technical interview prep"] },
];

export const LevelShowcase = () => {
  return (
    <section className="py-12 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10 md:mb-16">
          <Badge variant="outline" className="mb-4 text-primary border-primary">Personalized Learning Path</Badge>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Three Levels to Mastery</h2>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto px-2">
            Start where you are, grow at your pace. Our placement test ensures you&apos;re always learning at the right level.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
          {levels.map((level, index) => (
            <Card key={level.name} className="relative overflow-hidden hover:shadow-xl transition-all duration-300 animate-fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
              <div className={`h-2 ${level.color}`} />
              <CardHeader className="text-center pb-4">
                <Badge variant={level.badgeVariant} className="w-fit mx-auto mb-2">{level.subtitle}</Badge>
                <CardTitle className="text-3xl">{level.name}</CardTitle>
                <p className="text-muted-foreground">{level.duration}</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-center text-muted-foreground">{level.description}</p>
                <ul className="space-y-3">
                  {level.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-3">
                      <Check className={`w-5 h-5 mt-0.5 ${level.color.replace('bg-', 'text-')}`} />
                      <span className="text-sm">{topic}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
