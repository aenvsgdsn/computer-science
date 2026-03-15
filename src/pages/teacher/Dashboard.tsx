import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { NotificationPopover } from "@/components/shared/NotificationPopover";
import { 
  Code2, LogOut, BookOpen, Users, ClipboardList, Plus, BarChart3, Calendar, UserCheck, GraduationCap, Check, X
} from "lucide-react";
import { signOut, getTeacherCourses, Course } from "@/lib/supabase-helpers";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ConnectionRequest {
  id: string;
  student_id: string;
  status: string;
  message: string | null;
  created_at: string;
  student_name?: string;
  student_email?: string;
}

const TeacherDashboard = () => {
  const { user, profile, role, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState({ totalStudents: 0, totalAssignments: 0, pendingConnections: 0, avgCompletion: 0, avgQuizScore: 0 });
  const [connectionRequests, setConnectionRequests] = useState<ConnectionRequest[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [respondingTo, setRespondingTo] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?mode=login");
    else if (!loading && role === "student") navigate("/student/dashboard");
  }, [user, loading, role, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const teacherCourses = await getTeacherCourses(user.id);
        setCourses(teacherCourses);
        const courseIds = teacherCourses.map((c) => c.id);

        if (courseIds.length > 0) {
          const [enrollmentsResult, assignmentsResult, quizAttemptsResult] = await Promise.all([
            supabase.from("course_enrollments").select("id, progress_percentage", { count: "exact" }).in("course_id", courseIds),
            supabase.from("assignments").select("id", { count: "exact" }).in("course_id", courseIds),
            supabase.from("quiz_attempts").select("score, quiz_id").in("quiz_id",
              (await supabase.from("quizzes").select("id").in("course_id", courseIds)).data?.map((q: any) => q.id) || []
            ),
          ]);

          const enrollments = enrollmentsResult.data || [];
          const avgCompletion = enrollments.length > 0
            ? Math.round(enrollments.reduce((a, e: any) => a + (e.progress_percentage || 0), 0) / enrollments.length) : 0;

          const attempts = quizAttemptsResult.data || [];
          const avgQuizScore = attempts.length > 0
            ? Math.round(attempts.reduce((a, q: any) => a + (q.score || 0), 0) / attempts.length) : 0;

          // Connection requests
          const { data: connData } = await supabase
            .from("connection_requests").select("*").eq("teacher_id", user.id).eq("status", "pending");
          
          let requests: ConnectionRequest[] = [];
          if (connData && connData.length > 0) {
            const studentIds = connData.map((c: any) => c.student_id);
            const { data: profiles } = await supabase.from("profiles").select("user_id, full_name, email").in("user_id", studentIds);
            const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));
            requests = connData.map((c: any) => ({
              ...c,
              student_name: profileMap.get(c.student_id)?.full_name || "Unknown",
              student_email: profileMap.get(c.student_id)?.email || "",
            }));
          }

          setConnectionRequests(requests);
          setStats({
            totalStudents: enrollmentsResult.count || 0,
            totalAssignments: assignmentsResult.count || 0,
            pendingConnections: connData?.length || 0,
            avgCompletion,
            avgQuizScore,
          });
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoadingData(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const handleConnectionResponse = async (requestId: string, status: "accepted" | "rejected") => {
    setRespondingTo(requestId);
    try {
      await supabase.from("connection_requests").update({ status, responded_at: new Date().toISOString() }).eq("id", requestId);
      setConnectionRequests((prev) => prev.filter((r) => r.id !== requestId));
      setStats((prev) => ({ ...prev, pendingConnections: prev.pendingConnections - 1 }));
      toast({ title: status === "accepted" ? "Request accepted" : "Request declined" });
    } catch {
      toast({ title: "Error", description: "Failed to respond.", variant: "destructive" });
    } finally {
      setRespondingTo(null);
    }
  };

  const handleLogout = async () => {
    try { await signOut(); navigate("/"); toast({ title: "Logged out", description: "See you next time!" }); }
    catch { toast({ title: "Error", description: "Failed to log out.", variant: "destructive" }); }
  };

  if (loading || isLoadingData) return <FullPageLoader />;

  const firstCourseId = courses[0]?.id;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Code2 className="w-6 h-6 text-white" /></div>
            <span className="font-bold text-xl hidden sm:block">CS <span className="gradient-text">Jargon</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <NotificationPopover />
            <Button variant="ghost" onClick={handleLogout}><LogOut className="w-5 h-5 mr-2" />Logout</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome, <span className="gradient-text">{profile?.full_name || "Teacher"}</span>!</h1>
          <p className="text-muted-foreground">Manage your courses and help students master CS vocabulary.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="pt-6"><div className="flex items-center gap-3"><div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center"><BookOpen className="w-6 h-6 text-primary" /></div><div><div className="text-2xl font-bold">{courses.length}</div><div className="text-sm text-muted-foreground">Active Courses</div></div></div></CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-accent/10 to-success/10 border-accent/20">
            <CardContent className="pt-6"><div className="flex items-center gap-3"><div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center"><GraduationCap className="w-6 h-6 text-accent" /></div><div><div className="text-2xl font-bold">{stats.totalStudents}</div><div className="text-sm text-muted-foreground">Total Students</div></div></div></CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6"><div className="flex items-center gap-3"><div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center"><ClipboardList className="w-6 h-6 text-warning" /></div><div><div className="text-2xl font-bold">{stats.totalAssignments}</div><div className="text-sm text-muted-foreground">Assignments</div></div></div></CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6"><div className="flex items-center gap-3"><div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center"><UserCheck className="w-6 h-6 text-secondary" /></div><div><div className="text-2xl font-bold">{stats.pendingConnections}</div><div className="text-sm text-muted-foreground">Connection Requests</div></div></div></CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Courses */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5" />My Courses</CardTitle><CardDescription>Manage your courses and content</CardDescription></div>
                <Button asChild><Link to="/teacher/courses/new"><Plus className="w-4 h-4 mr-2" />Create Course</Link></Button>
              </CardHeader>
              <CardContent>
                {courses.length === 0 ? (
                  <div className="text-center py-12"><BookOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4" /><h3 className="font-semibold mb-2">No courses yet</h3><p className="text-muted-foreground mb-4">Create your first course to start teaching</p><Button asChild><Link to="/teacher/courses/new">Create Course</Link></Button></div>
                ) : (
                  <div className="space-y-4">
                    {courses.map((course) => (
                      <div key={course.id} className="p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div><h4 className="font-semibold">{course.title}</h4><p className="text-sm text-muted-foreground mt-1">{course.description?.slice(0, 100)}...</p>
                            {course.course_code && <p className="text-xs text-muted-foreground mt-2">Code: <span className="font-mono font-medium">{course.course_code}</span></p>}
                          </div>
                          <Button variant="outline" size="sm" asChild><Link to={`/teacher/courses/${course.id}`}>Manage</Link></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions - now linked */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"><ClipboardList className="w-6 h-6 text-primary" /></div>
                    <div><div className="font-semibold">Assignments</div><div className="text-sm text-muted-foreground">Create & grade</div></div>
                  </div>
                  {courses.length > 0 ? (
                    <div className="space-y-1">
                      {courses.map((c) => (
                        <Link key={c.id} to={`/teacher/courses/${c.id}`} className="block text-sm text-primary hover:underline truncate">
                          → {c.title}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <Link to="/teacher/courses/new" className="text-sm text-primary hover:underline">Create a course</Link>
                  )}
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center"><Calendar className="w-6 h-6 text-accent" /></div>
                    <div><div className="font-semibold">Attendance</div><div className="text-sm text-muted-foreground">Manage sessions</div></div>
                  </div>
                  {courses.length > 0 ? (
                    <div className="space-y-1">
                      {courses.map((c) => (
                        <Link key={c.id} to={`/teacher/courses/${c.id}`} className="block text-sm text-accent hover:underline truncate">
                          → {c.title}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No courses yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Connection Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" />Connection Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {connectionRequests.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No pending requests</p>
                ) : (
                  <div className="space-y-3">
                    {connectionRequests.slice(0, 3).map((req) => (
                      <div key={req.id} className="p-3 rounded-lg border border-border">
                        <p className="font-medium text-sm">{req.student_name}</p>
                        <p className="text-xs text-muted-foreground">{req.student_email}</p>
                        {req.message && <p className="text-xs text-muted-foreground mt-1 italic">"{req.message}"</p>}
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" variant="outline" className="flex-1" disabled={respondingTo === req.id} onClick={() => handleConnectionResponse(req.id, "rejected")}>
                            <X className="w-3 h-3 mr-1" />Decline
                          </Button>
                          <Button size="sm" className="flex-1" disabled={respondingTo === req.id} onClick={() => handleConnectionResponse(req.id, "accepted")}>
                            <Check className="w-3 h-3 mr-1" />Accept
                          </Button>
                        </div>
                      </div>
                    ))}
                    {connectionRequests.length > 3 && (
                      <p className="text-xs text-muted-foreground text-center">+{connectionRequests.length - 3} more requests</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats - now with real data */}
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5" />Quick Stats</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Avg. Completion Rate</span>
                    <span className="font-semibold">{stats.avgCompletion}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Students</span>
                    <span className="font-semibold">{stats.totalStudents}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Avg. Quiz Score</span>
                    <span className="font-semibold">{stats.avgQuizScore}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
