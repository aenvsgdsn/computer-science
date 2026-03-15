import { useEffect, useState } from "react";
import { useNavigate, useParams, Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Code2, ArrowLeft, BookOpen, FileText, PlayCircle, ExternalLink, Layers, GraduationCap, ClipboardList, HelpCircle, Library as LibraryIcon, Trophy, LogOut, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Course, CourseEnrollment, Material, LevelType } from "@/lib/supabase-helpers";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { ProgressRing } from "@/components/shared/ProgressRing";
import { FlashcardDeck } from "@/components/learning/FlashcardDeck";
import { VocabularyModule } from "@/components/learning/VocabularyModule";
import { StudentAssignments } from "@/components/student/StudentAssignments";
import { StudentQuizzes } from "@/components/student/StudentQuizzes";
import { Library } from "@/components/student/Library";
import { AwardsSection } from "@/components/student/AwardsSection";
import { StudentAttendance } from "@/components/student/StudentAttendance";
import { getFlashcardsByLevel, getVocabularyByLevel } from "@/data/cs-jargon-content";
import { useToast } from "@/hooks/use-toast";

const CourseView = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const tabParam = searchParams.get("tab");

  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<CourseEnrollment | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState(tabParam || "materials");
  const [quizScores, setQuizScores] = useState<number[]>([]);
  const [assignmentGrades, setAssignmentGrades] = useState<number[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !courseId) return;

      try {
        const [courseResult, enrollmentResult] = await Promise.all([
          supabase.from("courses").select("*").eq("id", courseId).single(),
          supabase
            .from("course_enrollments")
            .select("*")
            .eq("course_id", courseId)
            .eq("student_id", user.id)
            .single(),
        ]);

        setCourse(courseResult.data as unknown as Course);
        setEnrollment(enrollmentResult.data as unknown as CourseEnrollment);

        // Redirect to entry test if not completed
        if (enrollmentResult.data && !enrollmentResult.data.entry_test_completed) {
          navigate(`/student/course/${courseId}/entry-test`);
        }

        // Fetch quiz scores for awards
        const { data: quizzes } = await supabase
          .from("quizzes")
          .select("id")
          .eq("course_id", courseId);

        if (quizzes && quizzes.length > 0) {
          const quizIds = quizzes.map(q => q.id);
          const { data: attempts } = await supabase
            .from("quiz_attempts")
            .select("score")
            .eq("student_id", user.id)
            .in("quiz_id", quizIds);

          if (attempts) {
            setQuizScores(attempts.map(a => a.score || 0));
          }
        }

        // Fetch assignment grades for awards
        const { data: assignments } = await supabase
          .from("assignments")
          .select("id, max_points")
          .eq("course_id", courseId);

        if (assignments && assignments.length > 0) {
          const assignmentIds = assignments.map(a => a.id);
          const { data: submissions } = await supabase
            .from("assignment_submissions")
            .select("grade, assignment_id")
            .eq("student_id", user.id)
            .in("assignment_id", assignmentIds)
            .not("grade", "is", null);

          if (submissions) {
            const grades = submissions.map(s => {
              const assignment = assignments.find(a => a.id === s.assignment_id);
              const maxPoints = assignment?.max_points || 100;
              return Math.round(((s.grade || 0) / maxPoints) * 100);
            });
            setAssignmentGrades(grades);
          }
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

  if (loading || isLoadingData) {
    return <FullPageLoader />;
  }

  if (!course || !enrollment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Course not found.</p>
            <Button asChild>
              <Link to="/student/dashboard">Back to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const level = enrollment.assigned_level;
  const materials: Material[] = 
    level === "beginner" ? (course.beginner_materials || []) :
    level === "intermediate" ? (course.intermediate_materials || []) :
    (course.advanced_materials || []);

  // Get CS jargon content for the assigned level
  const flashcards = level ? getFlashcardsByLevel(level) : [];
  const vocabulary = level ? getVocabularyByLevel(level) : [];
  
  const levelNames: Record<LevelType, string> = {
    beginner: "Beginner (A1-A2)",
    intermediate: "Intermediate (B1-B2)",
    advanced: "Advanced (C1-C2)"
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case "video":
        return <PlayCircle className="w-5 h-5 text-destructive" />;
      case "document":
        return <FileText className="w-5 h-5 text-primary" />;
      case "link":
        return <ExternalLink className="w-5 h-5 text-accent" />;
      default:
        return <BookOpen className="w-5 h-5 text-success" />;
    }
  };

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
              <span className="font-bold text-xl hidden sm:block truncate max-w-xs">
                {course.title}
              </span>
            </div>
          </div>
          {level && <LevelBadge level={level} />}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Header */}
            <Card>
              <CardHeader>
                <CardTitle>{course.title}</CardTitle>
                <CardDescription>{course.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <ProgressRing progress={enrollment.progress_percentage} size={80} strokeWidth={6} />
                  <div>
                    <p className="font-medium">Your Progress</p>
                    <p className="text-sm text-muted-foreground">
                      Entry test score: {enrollment.entry_test_score}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabbed Content */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-8">
                <TabsTrigger value="materials" className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  <span className="hidden md:inline">Materials</span>
                </TabsTrigger>
                <TabsTrigger value="flashcards" className="flex items-center gap-1">
                  <Layers className="w-4 h-4" />
                  <span className="hidden md:inline">Cards</span>
                </TabsTrigger>
                <TabsTrigger value="vocabulary" className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  <span className="hidden md:inline">Vocab</span>
                </TabsTrigger>
                <TabsTrigger value="assignments" className="flex items-center gap-1">
                  <ClipboardList className="w-4 h-4" />
                  <span className="hidden md:inline">Tasks</span>
                </TabsTrigger>
                <TabsTrigger value="quizzes" className="flex items-center gap-1">
                  <HelpCircle className="w-4 h-4" />
                  <span className="hidden md:inline">Quiz</span>
                </TabsTrigger>
                <TabsTrigger value="attendance" className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span className="hidden md:inline">Attend</span>
                </TabsTrigger>
                <TabsTrigger value="library" className="flex items-center gap-1">
                  <LibraryIcon className="w-4 h-4" />
                  <span className="hidden md:inline">Library</span>
                </TabsTrigger>
                <TabsTrigger value="awards" className="flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  <span className="hidden md:inline">Awards</span>
                </TabsTrigger>
              </TabsList>

              {/* Materials Tab */}
              <TabsContent value="materials" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Course Materials</CardTitle>
                    <CardDescription>
                      Content tailored for your {level} level
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {materials.length === 0 ? (
                      <div className="text-center py-8">
                        <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">
                          No materials available yet. Check back soon!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {materials.map((material, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer"
                          >
                            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                              {getMaterialIcon(material.type)}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium">{material.title}</h4>
                              <p className="text-sm text-muted-foreground capitalize">
                                {material.type}
                              </p>
                            </div>
                            {material.url && (
                              <Button variant="ghost" size="sm" asChild>
                                <a href={material.url} target="_blank" rel="noopener noreferrer">
                                  Open
                                </a>
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Flashcards Tab */}
              <TabsContent value="flashcards" className="mt-6">
                {level && (
                  <FlashcardDeck 
                    cards={flashcards} 
                    levelName={levelNames[level]} 
                  />
                )}
              </TabsContent>

              {/* Vocabulary Tab */}
              <TabsContent value="vocabulary" className="mt-6">
                {level && (
                  <VocabularyModule 
                    categories={vocabulary} 
                    levelName={levelNames[level]} 
                  />
                )}
              </TabsContent>

              {/* Assignments Tab */}
              <TabsContent value="assignments" className="mt-6">
                {level && (
                  <StudentAssignments 
                    courseId={courseId!} 
                    studentId={user!.id} 
                    studentLevel={level} 
                  />
                )}
              </TabsContent>

              {/* Quizzes Tab */}
              <TabsContent value="quizzes" className="mt-6">
                {level && (
                  <StudentQuizzes 
                    courseId={courseId!} 
                    studentId={user!.id} 
                    studentLevel={level} 
                  />
                )}
              </TabsContent>

              {/* Attendance Tab */}
              <TabsContent value="attendance" className="mt-6">
                <StudentAttendance courseId={courseId!} />
              </TabsContent>

              {/* Library Tab */}
              <TabsContent value="library" className="mt-6">
                <Library />
              </TabsContent>

              {/* Awards Tab */}
              <TabsContent value="awards" className="mt-6">
                <AwardsSection 
                  courseName={course.title}
                  courseId={course.id}
                  teacherId={course.teacher_id}
                  progress={enrollment.progress_percentage || 0}
                  level={level}
                  quizScores={quizScores}
                  assignmentGrades={assignmentGrades}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Level</span>
                  {level && <LevelBadge level={level} size="sm" />}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Entry Score</span>
                  <span className="font-medium">{enrollment.entry_test_score}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Progress</span>
                  <span className="font-medium">{enrollment.progress_percentage}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Enrolled</span>
                  <span className="font-medium">
                    {new Date(enrollment.enrolled_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Flashcards</span>
                  <span className="font-medium">{flashcards.length} cards</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Vocabulary</span>
                  <span className="font-medium">
                    {vocabulary.reduce((acc, cat) => acc + cat.terms.length, 0)} terms
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Level Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Level Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  {level === "beginner" && (
                    <>
                      <p>Duration: <span className="font-medium">6 weeks</span></p>
                      <p className="text-muted-foreground">
                        Focus on core CS vocabulary, basic programming terms, and fundamental concepts. Build recognition and recall of essential technical jargon.
                      </p>
                    </>
                  )}
                  {level === "intermediate" && (
                    <>
                      <p>Duration: <span className="font-medium">8 weeks</span></p>
                      <p className="text-muted-foreground">
                        Expand vocabulary with contextual usage, version control, documentation reading, and professional terminology in real CS situations.
                      </p>
                    </>
                  )}
                  {level === "advanced" && (
                    <>
                      <p>Duration: <span className="font-medium">14 weeks</span></p>
                      <p className="text-muted-foreground">
                        Master professional jargon for research papers, technical interviews, system architecture, and advanced programming concepts.
                      </p>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* De-enroll */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <LogOut className="w-4 h-4 mr-2" />De-enroll from Course
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>De-enroll from this course?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove your enrollment, progress, and all submissions for this course. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={async () => {
                      try {
                        await supabase.from("course_enrollments").delete().eq("id", enrollment.id);
                        toast({ title: "De-enrolled", description: "You have been removed from this course." });
                        navigate("/student/dashboard");
                      } catch {
                        toast({ title: "Error", description: "Failed to de-enroll.", variant: "destructive" });
                      }
                    }}
                  >
                    De-enroll
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CourseView;
