import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { cn } from "@/lib/utils";
import { 
  Timer, 
  CheckCircle, 
  XCircle, 
  Trophy, 
  ArrowRight, 
  RotateCcw,
  HelpCircle,
  Clock,
  Target
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LevelType } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";
import { awardPoints, checkAndAwardAchievementBadges } from "@/lib/streak-helpers";

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface Quiz {
  id: string;
  title: string;
  description: string | null;
  level: LevelType;
  questions: QuizQuestion[];
  time_limit_minutes: number | null;
  created_at: string;
}

interface QuizAttempt {
  id: string;
  score: number;
  completed_at: string;
}

interface StudentQuizzesProps {
  courseId: string;
  studentId: string;
  studentLevel: LevelType;
}

export const StudentQuizzes = ({ courseId, studentId, studentLevel }: StudentQuizzesProps) => {
  const { toast } = useToast();
  const [quizzes, setQuizzes] = useState<(Quiz & { attempts: QuizAttempt[] })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  useEffect(() => {
    fetchQuizzes();
  }, [courseId, studentLevel]);

  const fetchQuizzes = async () => {
    try {
      const { data: quizzesData, error } = await supabase
        .from("quizzes")
        .select("*")
        .eq("course_id", courseId)
        .eq("level", studentLevel)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get student's attempts
      const quizIds = (quizzesData || []).map((q) => q.id);
      const { data: attemptsData } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("student_id", studentId)
        .in("quiz_id", quizIds)
        .order("completed_at", { ascending: false });

      const attemptsByQuiz = new Map<string, QuizAttempt[]>();
      (attemptsData || []).forEach((attempt) => {
        const existing = attemptsByQuiz.get(attempt.quiz_id) || [];
        existing.push(attempt as QuizAttempt);
        attemptsByQuiz.set(attempt.quiz_id, existing);
      });

      const quizzesWithAttempts = (quizzesData || []).map((quiz) => ({
        ...quiz,
        level: quiz.level as LevelType,
        questions: quiz.questions as unknown as QuizQuestion[],
        attempts: attemptsByQuiz.get(quiz.id) || [],
      }));

      setQuizzes(quizzesWithAttempts);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Timer
  useEffect(() => {
    if (!activeQuiz || showResults || !activeQuiz.time_limit_minutes) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleQuizComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeQuiz, showResults]);

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setShowResults(false);
    setAnswers([]);
    setTimeLeft((quiz.time_limit_minutes || 10) * 60);
  };

  const handleAnswerSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedAnswer(index);
    setIsAnswered(true);

    const isCorrect = index === activeQuiz!.questions[currentQuestion].correctAnswer;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
    setAnswers([...answers, index]);
  };

  const handleNext = () => {
    if (currentQuestion < activeQuiz!.questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      handleQuizComplete();
    }
  };

  const handleQuizComplete = async () => {
    setShowResults(true);

    if (!activeQuiz) return;

    const finalScore = Math.round((score / activeQuiz.questions.length) * 100);

    try {
      // Save attempt
      await supabase.from("quiz_attempts").insert({
        quiz_id: activeQuiz.id,
        student_id: studentId,
        score: finalScore,
        answers: answers as unknown as any,
      });

      // Award points
      const pointsEarned = Math.round(finalScore / 10) * 5;
      await awardPoints(studentId, pointsEarned, "Quiz completion");

      // Check for perfect score badge
      if (finalScore === 100) {
        await checkAndAwardAchievementBadges(studentId, "perfect_quiz");
      }

      toast({
        title: "Quiz completed!",
        description: `You scored ${finalScore}% and earned ${pointsEarned} points!`,
      });

      fetchQuizzes();
    } catch (error) {
      console.error("Error saving quiz attempt:", error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading quizzes...</div>;
  }

  // Active quiz view
  if (activeQuiz && !showResults) {
    const question = activeQuiz.questions[currentQuestion];
    const progress = ((currentQuestion + (isAnswered ? 1 : 0)) / activeQuiz.questions.length) * 100;

    return (
      <Card className="overflow-hidden">
        <Progress value={progress} className="h-2 rounded-none" />
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              Question {currentQuestion + 1} of {activeQuiz.questions.length}
            </CardTitle>
            {activeQuiz.time_limit_minutes && (
              <Badge variant={timeLeft < 60 ? "destructive" : "outline"} className="flex items-center gap-1">
                <Timer className="w-4 h-4" />
                {formatTime(timeLeft)}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="mb-6 p-4 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl">
                <p className="font-medium">{question.question}</p>
              </div>

              <div className="space-y-2">
                {question.options.map((option, index) => {
                  const isCorrect = index === question.correctAnswer;
                  const isSelected = selectedAnswer === index;

                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      disabled={isAnswered}
                      className={cn(
                        "w-full p-4 rounded-lg border text-left transition-all",
                        !isAnswered && "hover:border-primary/50 hover:bg-muted/50",
                        isAnswered && isCorrect && "border-success bg-success/10",
                        isAnswered && isSelected && !isCorrect && "border-destructive bg-destructive/10"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                          isAnswered && isCorrect && "border-success bg-success text-white",
                          isAnswered && isSelected && !isCorrect && "border-destructive bg-destructive text-white"
                        )}>
                          {isAnswered && isCorrect && <CheckCircle className="w-4 h-4" />}
                          {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4" />}
                        </div>
                        <span>{option}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6"
                >
                  <Button onClick={handleNext} className="w-full">
                    {currentQuestion < activeQuiz.questions.length - 1 ? (
                      <>Next <ArrowRight className="w-4 h-4 ml-2" /></>
                    ) : (
                      <>See Results <Trophy className="w-4 h-4 ml-2" /></>
                    )}
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>
    );
  }

  // Results view
  if (activeQuiz && showResults) {
    const percentage = Math.round((score / activeQuiz.questions.length) * 100);
    const isPerfect = percentage === 100;
    const isGood = percentage >= 70;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card>
          <CardContent className="py-12 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="mb-6"
            >
              <div className={cn(
                "w-24 h-24 mx-auto rounded-full flex items-center justify-center",
                isPerfect ? "bg-success/20" : isGood ? "bg-primary/20" : "bg-warning/20"
              )}>
                <Trophy className={cn(
                  "w-12 h-12",
                  isPerfect ? "text-success" : isGood ? "text-primary" : "text-warning"
                )} />
              </div>
            </motion.div>

            <h2 className="text-2xl font-bold mb-2">
              {isPerfect ? "Perfect!" : isGood ? "Great Job!" : "Keep Learning!"}
            </h2>
            <p className="text-muted-foreground mb-6">
              You answered {score} out of {activeQuiz.questions.length} correctly
            </p>

            <div className="text-5xl font-bold gradient-text mb-8">{percentage}%</div>

            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => startQuiz(activeQuiz)}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button onClick={() => setActiveQuiz(null)}>
                Back to Quizzes
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Quiz list view
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <HelpCircle className="w-5 h-5" />
          Quizzes
        </h3>
        <LevelBadge level={studentLevel} />
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <HelpCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No quizzes for your level yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {quizzes.map((quiz) => {
            const bestAttempt = quiz.attempts.length > 0
              ? Math.max(...quiz.attempts.map((a) => a.score))
              : null;

            return (
              <Card key={quiz.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{quiz.title}</h4>
                      {quiz.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {quiz.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Target className="w-4 h-4" />
                          {quiz.questions.length} questions
                        </span>
                        {quiz.time_limit_minutes && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {quiz.time_limit_minutes} min
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {bestAttempt !== null && (
                        <div className="text-right">
                          <Badge className={bestAttempt >= 70 ? "bg-success" : "bg-warning"}>
                            Best: {bestAttempt}%
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {quiz.attempts.length} attempt{quiz.attempts.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                      )}
                      <Button onClick={() => startQuiz(quiz)}>
                        {quiz.attempts.length > 0 ? "Retry" : "Start"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
