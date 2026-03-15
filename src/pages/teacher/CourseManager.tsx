import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { AssignmentManager } from "@/components/teacher/AssignmentManager";
import { QuizManager } from "@/components/teacher/QuizManager";
import { CourseAnalytics } from "@/components/teacher/CourseAnalytics";
import { MaterialsManager } from "@/components/teacher/MaterialsManager";
import { CertificateRequests } from "@/components/teacher/CertificateRequests";
import { AttendanceManager } from "@/components/teacher/AttendanceManager";
import { 
  Code2, ArrowLeft, Users, BookOpen, ClipboardList, BarChart3, GraduationCap, Trophy, Edit, HelpCircle, Award, Calendar
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Course, LevelType } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";

interface EnrolledStudent {
  id: string;
  student_id: string;
  assigned_level: LevelType | null;
  entry_test_score: number | null;
  entry_test_completed: boolean;
  progress_percentage: number;
  enrolled_at: string;
  profile?: { full_name: string; email: string; avatar_url?: string; current_streak: number; total_points: number; };
}

const CourseManager = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState("students");

  useEffect(() => {
    if (!loading && !user) navigate("/auth?mode=login");
    else if (!loading && role !== "teacher") navigate("/student/dashboard");
  }, [user, loading, role, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !courseId) return;
      try {
        const { data: courseData, error: courseError } = await supabase.from("courses").select("*").eq("id", courseId).eq("teacher_id", user.id).maybeSingle();
        if (courseError) throw courseError;
        if (!courseData) { navigate("/teacher/dashboard"); return; }
        setCourse(courseData as unknown as Course);

        const { data: enrollmentData, error: enrollmentError } = await supabase.from("course_enrollments").select("*").eq("course_id", courseId);
        if (enrollmentError) throw enrollmentError;

        if (enrollmentData && enrollmentData.length > 0) {
          const studentIds = enrollmentData.map((e) => e.student_id);
          const { data: profilesData } = await supabase.from("profiles").select("user_id, full_name, email, avatar_url, current_streak, total_points").in("user_id", studentIds);
          const profileMap = new Map((profilesData || []).map((p) => [p.user_id, p]));
          setStudents(enrollmentData.map((enrollment) => ({
            ...enrollment, assigned_level: enrollment.assigned_level as LevelType | null,
            profile: profileMap.get(enrollment.student_id) as EnrolledStudent["profile"],
          })));
        }
      } catch (error) {
        console.error("Error fetching course data:", error);
        toast({ title: "Error", description: "Failed to load course data.", variant: "destructive" });
      } finally {
        setIsLoadingData(false);
      }
    };
    if (user && courseId) fetchData();
  }, [user, courseId, navigate, toast]);

  const getLevelStats = () => {
    const stats = { beginner: 0, intermediate: 0, advanced: 0, pending: 0 };
    students.forEach((s) => { if (!s.entry_test_completed) stats.pending++; else if (s.assigned_level) stats[s.assigned_level]++; });
    return stats;
  };

  const getAverageProgress = () => {
    if (students.length === 0) return 0;
    return Math.round(students.reduce((acc, s) => acc + (s.progress_percentage || 0), 0) / students.length);
  };

  if (loading || isLoadingData || !course) return <FullPageLoader />;

  const levelStats = getLevelStats();
  const averageProgress = getAverageProgress();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild><Link to="/teacher/dashboard"><ArrowLeft className="w-5 h-5" /></Link></Button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Code2 className="w-6 h-6 text-white" /></div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-lg leading-tight">{course.title}</h1>
                {course.course_code && <p className="text-xs text-muted-foreground font-mono">{course.course_code}</p>}
              </div>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild><Link to={`/teacher/courses/${courseId}/edit`}><Edit className="w-4 h-4 mr-2" />Edit Course</Link></Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold gradient-text">{students.length}</div><div className="text-sm text-muted-foreground">Total Students</div></CardContent></Card>
          <Card className="bg-success/10 border-success/20"><CardContent className="pt-6 text-center"><div className="text-3xl font-bold text-success">{levelStats.beginner}</div><div className="text-sm text-muted-foreground">Beginner</div></CardContent></Card>
          <Card className="bg-warning/10 border-warning/20"><CardContent className="pt-6 text-center"><div className="text-3xl font-bold text-warning">{levelStats.intermediate}</div><div className="text-sm text-muted-foreground">Intermediate</div></CardContent></Card>
          <Card className="bg-destructive/10 border-destructive/20"><CardContent className="pt-6 text-center"><div className="text-3xl font-bold text-destructive">{levelStats.advanced}</div><div className="text-sm text-muted-foreground">Advanced</div></CardContent></Card>
          <Card className="bg-muted"><CardContent className="pt-6 text-center"><div className="text-3xl font-bold">{levelStats.pending}</div><div className="text-sm text-muted-foreground">Pending Test</div></CardContent></Card>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">Average Class Progress</span><span className="text-sm font-bold">{averageProgress}%</span></div>
            <Progress value={averageProgress} className="h-3" />
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-7 w-full max-w-3xl">
            <TabsTrigger value="students" className="flex items-center gap-2"><Users className="w-4 h-4" /><span className="hidden sm:inline">Students</span></TabsTrigger>
            <TabsTrigger value="assignments" className="flex items-center gap-2"><ClipboardList className="w-4 h-4" /><span className="hidden sm:inline">Assignments</span></TabsTrigger>
            <TabsTrigger value="quizzes" className="flex items-center gap-2"><HelpCircle className="w-4 h-4" /><span className="hidden sm:inline">Quizzes</span></TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2"><Calendar className="w-4 h-4" /><span className="hidden sm:inline">Attendance</span></TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2"><BookOpen className="w-4 h-4" /><span className="hidden sm:inline">Content</span></TabsTrigger>
            <TabsTrigger value="certificates" className="flex items-center gap-2"><Award className="w-4 h-4" /><span className="hidden sm:inline">Certificates</span></TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2"><BarChart3 className="w-4 h-4" /><span className="hidden sm:inline">Analytics</span></TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="mt-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><GraduationCap className="w-5 h-5" />Enrolled Students</CardTitle><CardDescription>View and manage students in this course</CardDescription></CardHeader>
              <CardContent>
                {students.length === 0 ? (
                  <div className="text-center py-12"><Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" /><h3 className="font-semibold mb-2">No students yet</h3><p className="text-muted-foreground">Students can enroll using the course code: <span className="font-mono font-bold">{course.course_code || "N/A"}</span></p></div>
                ) : (
                  <div className="space-y-3">
                    {students.map((student) => (
                      <div key={student.id} className="p-4 rounded-lg border border-border hover:border-primary/30 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">{student.profile?.full_name?.charAt(0) || "?"}</div>
                            <div><div className="font-medium">{student.profile?.full_name || "Unknown"}</div><div className="text-sm text-muted-foreground">{student.profile?.email}</div></div>
                          </div>
                          <div className="flex items-center gap-4">
                            {student.entry_test_completed ? (
                              <>{student.assigned_level && <LevelBadge level={student.assigned_level} />}<div className="text-right"><div className="text-sm font-medium">{student.progress_percentage}%</div><div className="text-xs text-muted-foreground">Progress</div></div></>
                            ) : (<Badge variant="outline">Test Pending</Badge>)}
                            <div className="flex items-center gap-1 text-sm"><Trophy className="w-4 h-4 text-warning" />{student.profile?.total_points || 0}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="mt-6">
            <MaterialsManager courseId={courseId!} beginnerMaterials={(course.beginner_materials as any[]) || []} intermediateMaterials={(course.intermediate_materials as any[]) || []} advancedMaterials={(course.advanced_materials as any[]) || []}
              onUpdate={() => { supabase.from("courses").select("*").eq("id", courseId).eq("teacher_id", user!.id).single().then(({ data }) => { if (data) setCourse(data as unknown as Course); }); }} />
          </TabsContent>

          <TabsContent value="assignments" className="mt-6"><AssignmentManager courseId={courseId!} teacherId={user!.id} /></TabsContent>
          <TabsContent value="quizzes" className="mt-6"><QuizManager courseId={courseId!} /></TabsContent>
          <TabsContent value="attendance" className="mt-6"><AttendanceManager courseId={courseId!} /></TabsContent>
          <TabsContent value="certificates" className="mt-6"><CertificateRequests courseId={courseId!} /></TabsContent>
          <TabsContent value="analytics" className="mt-6"><CourseAnalytics courseId={courseId!} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default CourseManager;
