import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code2, ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
}

const CreateCourse = () => {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  
  // Course details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseCode, setCourseCode] = useState("");
  
  // Thresholds
  const [intermediateThreshold, setIntermediateThreshold] = useState(60);
  const [advancedThreshold, setAdvancedThreshold] = useState(85);
  
  // Entry test questions
  const [questions, setQuestions] = useState<Question[]>([
    { question: "", options: ["", "", "", ""], correctAnswer: 0 }
  ]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    } else if (!loading && role !== "teacher") {
      navigate("/student/dashboard");
    }
  }, [user, loading, role, navigate]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { question: "", options: ["", "", "", ""], correctAnswer: 0 }
    ]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setQuestions(newQuestions);
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const newQuestions = [...questions];
    newQuestions[questionIndex].options[optionIndex] = value;
    setQuestions(newQuestions);
  };

  const handleSubmit = async () => {
    if (!user) return;

    // Validation
    if (!title.trim()) {
      toast({
        title: "Missing title",
        description: "Please enter a course title.",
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
        description: "Please add at least one complete entry test question.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase
        .from("courses")
        .insert({
          teacher_id: user.id,
          title: title.trim(),
          description: description.trim(),
          course_code: courseCode.trim() || null,
          entry_test_questions: validQuestions as unknown as any,
          passing_thresholds: {
            intermediate: intermediateThreshold,
            advanced: advancedThreshold,
          } as unknown as any,
        } as any)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Course created!",
        description: "Your course has been created successfully.",
      });
      navigate("/teacher/dashboard");
    } catch (error: any) {
      toast({
        title: "Creation failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <FullPageLoader />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/teacher/dashboard">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Code2 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl hidden sm:block">
                Create Course
              </span>
            </div>
          </div>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            <Save className="w-4 h-4 mr-2" />
            {isSubmitting ? "Creating..." : "Create Course"}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="details">Course Details</TabsTrigger>
            <TabsTrigger value="test">Entry Test</TabsTrigger>
            <TabsTrigger value="thresholds">Level Thresholds</TabsTrigger>
          </TabsList>

          {/* Course Details */}
          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Course Information</CardTitle>
                <CardDescription>
                  Basic details about your course
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Course Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., CS Jargon Fundamentals"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe what students will learn..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="code">Course Code (Optional)</Label>
                  <Input
                    id="code"
                    placeholder="e.g., CS101-JARGON"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Students can use this code to find your course
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Entry Test */}
          <TabsContent value="test">
            <Card>
              <CardHeader>
                <CardTitle>Entry Test Questions</CardTitle>
                <CardDescription>
                  Create MCQ questions to assess student levels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {questions.map((q, qIndex) => (
                  <div
                    key={qIndex}
                    className="p-4 border border-border rounded-lg space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <Label className="font-medium">Question {qIndex + 1}</Label>
                      {questions.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeQuestion(qIndex)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>

                    <Input
                      placeholder="Enter your question..."
                      value={q.question}
                      onChange={(e) => updateQuestion(qIndex, "question", e.target.value)}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.options.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIndex}`}
                            checked={q.correctAnswer === oIndex}
                            onChange={() => updateQuestion(qIndex, "correctAnswer", oIndex)}
                            className="w-4 h-4 text-primary"
                          />
                          <Input
                            placeholder={`Option ${oIndex + 1}`}
                            value={option}
                            onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                            className="flex-1"
                          />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      ✓ Select the radio button next to the correct answer
                    </p>
                    {q.correctAnswer === 0 && q.options[0] === "" && (
                      <p className="text-xs text-warning mt-1">
                        ⚠ Don't forget to select the correct answer!
                      </p>
                    )}
                  </div>
                ))}

                <Button variant="outline" onClick={addQuestion} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Question
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Level Thresholds */}
          <TabsContent value="thresholds">
            <Card>
              <CardHeader>
                <CardTitle>Level Assignment Thresholds</CardTitle>
                <CardDescription>
                  Set score thresholds for each level placement
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-4 bg-success/10 rounded-lg border border-success/20">
                    <h4 className="font-medium text-success mb-2">Beginner</h4>
                    <p className="text-sm text-muted-foreground">
                      Score: 0% - {intermediateThreshold - 1}%
                    </p>
                  </div>

                  <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
                    <h4 className="font-medium text-warning mb-2">Intermediate</h4>
                    <div className="space-y-2">
                      <Label>Minimum Score (%)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={99}
                        value={intermediateThreshold}
                        onChange={(e) => setIntermediateThreshold(parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                    <h4 className="font-medium text-secondary mb-2">Advanced</h4>
                    <div className="space-y-2">
                      <Label>Minimum Score (%)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        value={advancedThreshold}
                        onChange={(e) => setAdvancedThreshold(parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2">Level Assignment Logic</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Beginner: Score below {intermediateThreshold}%</li>
                    <li>• Intermediate: Score {intermediateThreshold}% - {advancedThreshold - 1}%</li>
                    <li>• Advanced: Score {advancedThreshold}% or higher</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default CreateCourse;
