import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Code2, ArrowLeft, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CourseEnrollment, LevelType } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";
import { LevelBadge } from "@/components/shared/LevelBadge";

// Questions without correct answers (fetched securely from server)
interface SecureQuestion {
  question: string;
  options: string[];
}

const EntryTest = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [courseTitle, setCourseTitle] = useState<string>("");
  const [enrollment, setEnrollment] = useState<CourseEnrollment | null>(null);
  const [questions, setQuestions] = useState<SecureQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ score: number; level: LevelType } | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !courseId) return;

      try {
        // Fetch course title only (not entry_test_questions to avoid answer exposure)
        const { data: courseData } = await supabase
          .from("courses")
          .select("id, title")
          .eq("id", courseId)
          .single();

        if (courseData) {
          setCourseTitle(courseData.title);
        }

        // Fetch enrollment
        const { data: enrollmentData } = await supabase
          .from("course_enrollments")
          .select("*")
          .eq("course_id", courseId)
          .eq("student_id", user.id)
          .single();

        setEnrollment(enrollmentData as unknown as CourseEnrollment);

        // If test already completed, redirect
        if (enrollmentData?.entry_test_completed) {
          navigate(`/student/course/${courseId}`);
          return;
        }

        // Fetch questions securely using RPC (no correct answers exposed)
        const { data: questionsData, error: questionsError } = await supabase
          .rpc('get_entry_test_questions', { p_course_id: courseId });

        if (questionsError) {
          console.error("Error fetching questions:", questionsError);
        } else if (questionsData && Array.isArray(questionsData)) {
          setQuestions(questionsData as unknown as SecureQuestion[]);
        } else {
          setQuestions([]);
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
  }, [user, courseId, navigate]);

  const totalQuestions = questions.length;

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (!enrollment) return;

    setIsSubmitting(true);
    try {
      // Submit answers to server-side grading function
      const { data, error } = await supabase.rpc('submit_entry_test_answers', {
        p_enrollment_id: enrollment.id,
        p_answers: answers
      });

      if (error) throw error;

      const resultData = data as { score: number; level: LevelType; correct: number; total: number };
      
      setResult({ score: resultData.score, level: resultData.level });
      toast({
        title: "Test completed!",
        description: `You've been placed in the ${resultData.level} level.`,
      });
    } catch (error: any) {
      toast({
        title: "Submission failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || isLoadingData) {
    return <FullPageLoader />;
  }

  if (!courseTitle || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">
              No entry test available for this course yet.
            </p>
            <Button asChild>
              <Link to="/student/dashboard">Back to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show results
  if (result) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-success/20 flex items-center justify-center mb-4">
              <Trophy className="w-10 h-10 text-success" />
            </div>
            <CardTitle className="text-2xl">Test Completed!</CardTitle>
            <CardDescription>
              Your placement has been determined
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-5xl font-bold gradient-text mb-2">{result.score}%</div>
              <p className="text-muted-foreground">Your Score</p>
            </div>

            <div className="text-center p-6 bg-muted/30 rounded-xl">
              <p className="text-sm text-muted-foreground mb-2">You've been placed in</p>
              <LevelBadge level={result.level} size="lg" />
            </div>

            <div className="flex gap-4">
              <Button asChild variant="outline" className="flex-1">
                <Link to="/student/dashboard">Dashboard</Link>
              </Button>
              <Button asChild className="flex-1">
                <Link to={`/student/course/${courseId}`}>Start Learning</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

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
                Entry Test
              </span>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            {currentQuestion + 1} of {totalQuestions}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">Question {currentQuestion + 1}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg">{currentQ.question}</p>

            <RadioGroup
              value={answers[currentQuestion]?.toString()}
              onValueChange={(value) => handleAnswer(parseInt(value))}
            >
              {currentQ.options.map((option, index) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors ${
                    answers[currentQuestion] === index
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            Previous
          </Button>

          {currentQuestion === totalQuestions - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={answers.length !== totalQuestions || isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Test"}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={answers[currentQuestion] === undefined}
            >
              Next
            </Button>
          )}
        </div>

        {/* Question indicators */}
        <div className="flex flex-wrap gap-2 mt-8 justify-center">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                answers[index] !== undefined
                  ? "bg-success text-success-foreground"
                  : currentQuestion === index
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};

export default EntryTest;
