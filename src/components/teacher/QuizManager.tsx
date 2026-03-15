import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { Plus, HelpCircle, Users, Trophy, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LevelType } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";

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
  attempts_count?: number;
  avg_score?: number;
}

interface QuizManagerProps {
  courseId: string;
}

export const QuizManager = ({ courseId }: QuizManagerProps) => {
  const { toast } = useToast();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newLevel, setNewLevel] = useState<LevelType>("beginner");
  const [newTimeLimit, setNewTimeLimit] = useState("10");
  const [questions, setQuestions] = useState<QuizQuestion[]>([
    { question: "", options: ["", "", "", ""], correctAnswer: 0 }
  ]);

  useEffect(() => {
    fetchQuizzes();
  }, [courseId]);

  const fetchQuizzes = async () => {
    try {
      const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .eq("course_id", courseId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get attempt stats for each quiz
      const quizzesWithStats = await Promise.all(
        (data || []).map(async (quiz) => {
          const { data: attempts } = await supabase
            .from("quiz_attempts")
            .select("score")
            .eq("quiz_id", quiz.id);

          const attemptsCount = attempts?.length || 0;
          const avgScore = attemptsCount > 0
            ? Math.round(attempts!.reduce((acc, a) => acc + (a.score || 0), 0) / attemptsCount)
            : 0;

          return {
            ...quiz,
            level: quiz.level as LevelType,
            questions: quiz.questions as unknown as QuizQuestion[],
            attempts_count: attemptsCount,
            avg_score: avgScore,
          };
        })
      );

      setQuizzes(quizzesWithStats);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: "", options: ["", "", "", ""], correctAnswer: 0 }]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    (updated[index] as any)[field] = value;
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleCreateQuiz = async () => {
    if (!newTitle.trim()) {
      toast({
        title: "Missing title",
        description: "Please enter a quiz title.",
        variant: "destructive",
      });
      return;
    }

    // Validate questions
    const validQuestions = questions.filter(
      (q) => q.question.trim() && q.options.every((o) => o.trim())
    );

    if (validQuestions.length === 0) {
      toast({
        title: "No valid questions",
        description: "Please add at least one complete question.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("quizzes").insert({
        course_id: courseId,
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        level: newLevel,
        questions: validQuestions as unknown as any,
        time_limit_minutes: parseInt(newTimeLimit) || null,
      });

      if (error) throw error;

      toast({
        title: "Quiz created!",
        description: "Students can now take this quiz.",
      });

      setIsCreateOpen(false);
      setNewTitle("");
      setNewDescription("");
      setNewLevel("beginner");
      setNewTimeLimit("10");
      setQuestions([{ question: "", options: ["", "", "", ""], correctAnswer: 0 }]);
      fetchQuizzes();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create quiz.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading quizzes...</div>;
  }

  const MAX_QUIZZES = 3;
  const quizCount = quizzes.length;
  const isAtLimit = quizCount >= MAX_QUIZZES;
  const isNearLimit = quizCount >= MAX_QUIZZES - 1 && !isAtLimit;

  return (
    <div className="space-y-6">
      {/* Warning banner for quiz limits */}
      {isNearLimit && (
        <div className="p-4 bg-warning/10 border border-warning/30 rounded-lg flex items-center gap-3">
          <HelpCircle className="w-5 h-5 text-warning flex-shrink-0" />
          <p className="text-sm text-warning">
            <strong>Warning:</strong> You have {quizCount} of {MAX_QUIZZES} quizzes. You can only create {MAX_QUIZZES - quizCount} more quiz(es) for this course.
          </p>
        </div>
      )}
      {isAtLimit && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-center gap-3">
          <HelpCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm text-destructive">
            <strong>Limit reached:</strong> You have reached the maximum of {MAX_QUIZZES} quizzes per course. Delete an existing quiz to create a new one.
          </p>
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Quizzes ({quizCount}/{MAX_QUIZZES})</h3>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button disabled={isAtLimit}>
              <Plus className="w-4 h-4 mr-2" />
              Create Quiz
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Quiz</DialogTitle>
              <DialogDescription>
                Create a quiz for students at a specific level
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Quiz title"
                  />
                </div>
                <div>
                  <Label>Level</Label>
                  <Select value={newLevel} onValueChange={(v) => setNewLevel(v as LevelType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Description (optional)</Label>
                <Textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe the quiz..."
                  rows={2}
                />
              </div>
              <div>
                <Label>Time Limit (minutes)</Label>
                <Input
                  type="number"
                  value={newTimeLimit}
                  onChange={(e) => setNewTimeLimit(e.target.value)}
                  className="w-32"
                />
              </div>

              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-base">Questions</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Question
                  </Button>
                </div>

                <div className="space-y-6">
                  {questions.map((q, qIndex) => (
                    <Card key={qIndex} className="relative">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-3">
                          <Label>Question {qIndex + 1}</Label>
                          {questions.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeQuestion(qIndex)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                        <Input
                          value={q.question}
                          onChange={(e) => updateQuestion(qIndex, "question", e.target.value)}
                          placeholder="Enter question"
                          className="mb-3"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          {q.options.map((opt, oIndex) => (
                            <div key={oIndex} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${qIndex}`}
                                checked={q.correctAnswer === oIndex}
                                onChange={() => updateQuestion(qIndex, "correctAnswer", oIndex)}
                                className="w-4 h-4"
                              />
                              <Input
                                value={opt}
                                onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                                placeholder={`Option ${oIndex + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Select the correct answer
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Button onClick={handleCreateQuiz} className="w-full">
                Create Quiz
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <HelpCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No quizzes yet</h3>
            <p className="text-muted-foreground">
              Create quizzes to test student knowledge
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz) => (
            <Card key={quiz.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{quiz.title}</CardTitle>
                  <LevelBadge level={quiz.level} />
                </div>
                {quiz.description && (
                  <CardDescription>{quiz.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <span>{quiz.questions.length} questions</span>
                  {quiz.time_limit_minutes && (
                    <span>{quiz.time_limit_minutes} min</span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded bg-muted text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Users className="w-4 h-4" />
                      <span className="font-semibold">{quiz.attempts_count}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Attempts</span>
                  </div>
                  <div className="p-2 rounded bg-muted text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Trophy className="w-4 h-4 text-warning" />
                      <span className="font-semibold">{quiz.avg_score}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Avg Score</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
