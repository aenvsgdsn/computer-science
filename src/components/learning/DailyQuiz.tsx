import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { 
  CheckCircle, 
  XCircle, 
  Timer, 
  Sparkles, 
  Trophy,
  Flame,
  ArrowRight,
  RotateCcw
} from "lucide-react";
import { getFlashcardsByLevel } from "@/data/cs-jargon-content";
import { LevelType } from "@/lib/supabase-helpers";
import { updateStreak, awardPoints, checkAndAwardAchievementBadges } from "@/lib/streak-helpers";

interface DailyQuizProps {
  userId: string;
  level: LevelType;
  onComplete: (score: number, pointsEarned: number, newStreak: number) => void;
  questionCount?: number;
}

interface QuizQuestion {
  term: string;
  correctDefinition: string;
  options: string[];
  correctIndex: number;
}

export const DailyQuiz = ({ userId, level, onComplete, questionCount = 5 }: DailyQuizProps) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isTimerActive, setIsTimerActive] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // Generate quiz questions from flashcards
  const generateQuestions = useCallback(() => {
    const flashcards = getFlashcardsByLevel(level);
    const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));

    const quizQuestions: QuizQuestion[] = selected.map((card) => {
      // Get 3 wrong answers from other cards
      const wrongOptions = flashcards
        .filter((f) => f.id !== card.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((f) => f.definition);

      // Combine and shuffle options
      const allOptions = [...wrongOptions, card.definition].sort(() => Math.random() - 0.5);
      const correctIndex = allOptions.indexOf(card.definition);

      return {
        term: card.term,
        correctDefinition: card.definition,
        options: allOptions,
        correctIndex,
      };
    });

    setQuestions(quizQuestions);
  }, [level, questionCount]);

  useEffect(() => {
    generateQuestions();
  }, [generateQuestions]);

  // Timer countdown
  useEffect(() => {
    if (!isTimerActive || isAnswered || showResults) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerActive, isAnswered, showResults, currentIndex]);

  const handleTimeout = () => {
    if (!isAnswered) {
      setIsAnswered(true);
      setIsTimerActive(false);
      // Mark as wrong when time runs out
    }
  };

  const handleAnswerSelect = (index: number) => {
    if (isAnswered) return;

    setSelectedAnswer(index);
    setIsAnswered(true);
    setIsTimerActive(false);

    if (index === questions[currentIndex].correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setTimeLeft(15);
      setIsTimerActive(true);
    } else {
      handleQuizComplete();
    }
  };

  const handleQuizComplete = async () => {
    setShowResults(true);
    setIsProcessing(true);

    try {
      // Calculate final score
      const finalScore = score + (selectedAnswer === questions[currentIndex]?.correctIndex ? 1 : 0);
      const percentage = Math.round((finalScore / questions.length) * 100);

      // Update streak
      const { streak, pointsAwarded } = await updateStreak(userId);

      // Award bonus points based on score
      const bonusPoints = Math.round(percentage / 10) * 5;
      if (bonusPoints > 0) {
        await awardPoints(userId, bonusPoints, "Daily quiz bonus");
      }

      // Check for perfect score badge
      if (percentage === 100) {
        await checkAndAwardAchievementBadges(userId, "perfect_quiz");
      }

      // First activity badge
      await checkAndAwardAchievementBadges(userId, "first_lesson");

      onComplete(percentage, pointsAwarded + bonusPoints, streak);
    } catch (error) {
      console.error("Error completing quiz:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setShowResults(false);
    setTimeLeft(15);
    setIsTimerActive(true);
    generateQuestions();
  };

  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">Loading quiz...</p>
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100;

  if (showResults) {
    const finalScore = score;
    const percentage = Math.round((finalScore / questions.length) * 100);
    const isPerfect = percentage === 100;
    const isGood = percentage >= 70;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="overflow-hidden">
          <div 
            className={cn(
              "h-2",
              isPerfect ? "bg-success" : isGood ? "bg-primary" : "bg-warning"
            )}
          />
          <CardContent className="py-12 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mb-6"
            >
              {isPerfect ? (
                <div className="w-24 h-24 mx-auto rounded-full bg-success/20 flex items-center justify-center">
                  <Trophy className="w-12 h-12 text-success" />
                </div>
              ) : isGood ? (
                <div className="w-24 h-24 mx-auto rounded-full bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-primary" />
                </div>
              ) : (
                <div className="w-24 h-24 mx-auto rounded-full bg-warning/20 flex items-center justify-center">
                  <Flame className="w-12 h-12 text-warning" />
                </div>
              )}
            </motion.div>

            <h2 className="text-3xl font-bold mb-2">
              {isPerfect ? "Perfect Score!" : isGood ? "Great Job!" : "Keep Learning!"}
            </h2>
            <p className="text-muted-foreground mb-6">
              You answered {finalScore} out of {questions.length} questions correctly
            </p>

            <div className="text-5xl font-bold gradient-text mb-8">
              {percentage}%
            </div>

            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={handleRetry} disabled={isProcessing}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <Card className="overflow-hidden">
      {/* Progress bar */}
      <Progress value={progress} className="h-2 rounded-none" />

      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            Question {currentIndex + 1} of {questions.length}
          </CardTitle>
          <div 
            className={cn(
              "flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium",
              timeLeft <= 5 ? "bg-destructive/20 text-destructive" : "bg-muted"
            )}
          >
            <Timer className="w-4 h-4" />
            {timeLeft}s
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Question */}
            <div className="mb-6 p-6 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl">
              <p className="text-sm text-muted-foreground mb-2">What is the definition of:</p>
              <h3 className="text-2xl font-bold font-mono">{currentQuestion.term}</h3>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                const isCorrect = index === currentQuestion.correctIndex;
                const isSelected = selectedAnswer === index;

                return (
                  <motion.button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={isAnswered}
                    className={cn(
                      "w-full p-4 rounded-lg border text-left transition-all",
                      !isAnswered && "hover:border-primary/50 hover:bg-muted/50",
                      isAnswered && isCorrect && "border-success bg-success/10",
                      isAnswered && isSelected && !isCorrect && "border-destructive bg-destructive/10",
                      !isAnswered && isSelected && "border-primary bg-primary/10"
                    )}
                    whileHover={!isAnswered ? { scale: 1.01 } : {}}
                    whileTap={!isAnswered ? { scale: 0.99 } : {}}
                  >
                    <div className="flex items-start gap-3">
                      <div 
                        className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5",
                          isAnswered && isCorrect && "border-success bg-success text-success-foreground",
                          isAnswered && isSelected && !isCorrect && "border-destructive bg-destructive text-destructive-foreground",
                          !isAnswered && "border-muted-foreground/30"
                        )}
                      >
                        {isAnswered && isCorrect && <CheckCircle className="w-4 h-4" />}
                        {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4" />}
                      </div>
                      <span className="text-sm leading-relaxed">{option}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Next button */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                <Button onClick={handleNext} className="w-full">
                  {currentIndex < questions.length - 1 ? (
                    <>
                      Next Question
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  ) : (
                    <>
                      See Results
                      <Trophy className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};
