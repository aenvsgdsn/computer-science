import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DailyQuiz } from "@/components/learning/DailyQuiz";
import { StreakDisplay } from "@/components/shared/StreakDisplay";
import { Code2, ArrowLeft, Flame, Sparkles, CheckCircle } from "lucide-react";
import { getStudentEnrollments, LevelType } from "@/lib/supabase-helpers";
import { getDailyQuizStatus } from "@/lib/streak-helpers";
import { useToast } from "@/hooks/use-toast";

const DailyQuizPage = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [studentLevel, setStudentLevel] = useState<LevelType>("beginner");
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [hasCompletedToday, setHasCompletedToday] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizResults, setQuizResults] = useState<{
    score: number;
    points: number;
    streak: number;
  } | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Check if already completed today
        const completed = await getDailyQuizStatus(user.id);
        setHasCompletedToday(completed);

        // Get student's level from first enrollment
        const enrollments = await getStudentEnrollments(user.id);
        const completedEnrollment = enrollments.find((e) => e.assigned_level);
        if (completedEnrollment?.assigned_level) {
          setStudentLevel(completedEnrollment.assigned_level as LevelType);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoadingData(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const handleQuizComplete = (score: number, pointsEarned: number, newStreak: number) => {
    setQuizCompleted(true);
    setQuizResults({ score, points: pointsEarned, streak: newStreak });

    toast({
      title: "🎉 Quiz Complete!",
      description: `You scored ${score}% and earned ${pointsEarned} points!`,
    });
  };

  if (loading || isLoadingData) {
    return <FullPageLoader />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/student/dashboard">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Code2 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl hidden sm:block">
                Daily <span className="gradient-text">Quiz</span>
              </span>
            </div>
          </div>

          {profile && (
            <StreakDisplay streak={quizResults?.streak || profile.current_streak || 0} />
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {hasCompletedToday && !quizCompleted ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-success/20 flex items-center justify-center mb-6">
                <CheckCircle className="w-10 h-10 text-success" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Quiz Already Completed!</h2>
              <p className="text-muted-foreground mb-6">
                Great job! You've already completed today's quiz. Come back tomorrow for a new challenge!
              </p>
              <div className="flex items-center justify-center gap-2 text-lg font-semibold mb-6">
                <Flame className="w-6 h-6 text-warning" />
                <span>{profile?.current_streak || 0} day streak</span>
              </div>
              <Button asChild>
                <Link to="/student/dashboard">Back to Dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        ) : quizCompleted && quizResults ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-success/20 flex items-center justify-center mb-6">
                <Sparkles className="w-10 h-10 text-success" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Streak Updated!</h2>
              <p className="text-muted-foreground mb-6">
                Your daily quiz is complete. Keep up the great work!
              </p>
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 rounded-xl bg-muted">
                  <div className="text-2xl font-bold gradient-text">{quizResults.score}%</div>
                  <div className="text-xs text-muted-foreground">Score</div>
                </div>
                <div className="p-4 rounded-xl bg-muted">
                  <div className="text-2xl font-bold text-primary">+{quizResults.points}</div>
                  <div className="text-xs text-muted-foreground">Points</div>
                </div>
                <div className="p-4 rounded-xl bg-warning/10">
                  <div className="text-2xl font-bold text-warning flex items-center justify-center gap-1">
                    <Flame className="w-5 h-5" />
                    {quizResults.streak}
                  </div>
                  <div className="text-xs text-muted-foreground">Streak</div>
                </div>
              </div>
              <Button asChild>
                <Link to="/student/dashboard">Back to Dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">
                Daily <span className="gradient-text">Quiz</span>
              </h1>
              <p className="text-muted-foreground">
                Complete today's quiz to maintain your streak and earn points!
              </p>
            </div>

            <DailyQuiz
              userId={user!.id}
              level={studentLevel}
              onComplete={handleQuizComplete}
              questionCount={5}
            />
          </>
        )}
      </main>
    </div>
  );
};

export default DailyQuizPage;
