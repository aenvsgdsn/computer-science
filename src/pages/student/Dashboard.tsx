import { useEffect, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { StreakDisplay } from "@/components/shared/StreakDisplay";
import { ProgressRing } from "@/components/shared/ProgressRing";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { BadgeCard } from "@/components/shared/BadgeCard";
import { NotificationPopover } from "@/components/shared/NotificationPopover";
import { 
  Code2, LogOut, BookOpen, Trophy, ClipboardList, Calendar, Plus, Target, Sparkles, Zap, Flame, Trash2
} from "lucide-react";
import { signOut, getCourses, getStudentEnrollments, getUserBadges, getAllBadges, Course, CourseEnrollment, Badge, UserBadge } from "@/lib/supabase-helpers";
import { supabase } from "@/integrations/supabase/client";
import { getDailyQuizStatus } from "@/lib/streak-helpers";
import { useToast } from "@/hooks/use-toast";

const StudentDashboard = () => {
  const { user, profile, role, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [enrollments, setEnrollments] = useState<(CourseEnrollment & { course?: Course })[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [hasCompletedDailyQuiz, setHasCompletedDailyQuiz] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?mode=login");
    else if (!loading && role === "teacher") navigate("/teacher/dashboard");
  }, [user, loading, role, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [allCourses, studentEnrollments, allBadges, earnedBadges, quizStatus] = await Promise.all([
          getCourses(), getStudentEnrollments(user.id), getAllBadges(), getUserBadges(user.id), getDailyQuizStatus(user.id),
        ]);
        const enrollmentsWithCourses = studentEnrollments.map((enrollment) => ({
          ...enrollment, course: allCourses.find((c) => c.id === enrollment.course_id),
        }));
        const enrolledCourseIds = studentEnrollments.map((e) => e.course_id);
        setEnrollments(enrollmentsWithCourses);
        setAvailableCourses(allCourses.filter((c) => !enrolledCourseIds.includes(c.id)));
        setBadges(allBadges);
        setUserBadges(earnedBadges);
        setHasCompletedDailyQuiz(quizStatus);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoadingData(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/");
      toast({ title: "Logged out", description: "See you next time!" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to log out.", variant: "destructive" });
    }
  };

  if (loading || isLoadingData) return <FullPageLoader />;

  const earnedBadgeIds = userBadges.map((ub) => ub.badge_id);
  const overallProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((acc, e) => acc + e.progress_percentage, 0) / enrollments.length) : 0;

  const firstCourseId = enrollments[0]?.course_id;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl hidden sm:block">CS <span className="gradient-text">Jargon</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <NotificationPopover />
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="w-5 h-5 mr-2" />Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Welcome back, <span className="gradient-text">{profile?.full_name || "Student"}</span>!
          </h1>
          <p className="text-muted-foreground">Continue your learning journey and master CS vocabulary.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-8">
          <Card className="bg-gradient-to-br from-warning/10 to-destructive/10 border-warning/20">
            <CardContent className="pt-6"><StreakDisplay streak={profile?.current_streak || 0} /></CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 flex items-center gap-4">
              <ProgressRing progress={overallProgress} size={80} strokeWidth={6} />
              <div>
                <div className="text-sm text-muted-foreground">Overall Progress</div>
                <div className="font-semibold">{enrollments.length} courses</div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center"><Sparkles className="w-6 h-6 text-primary" /></div>
                <div><div className="text-2xl font-bold">{profile?.total_points || 0}</div><div className="text-sm text-muted-foreground">Total Points</div></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-accent/10 to-success/10 border-accent/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center"><Trophy className="w-6 h-6 text-accent" /></div>
                <div><div className="text-2xl font-bold">{userBadges.length}</div><div className="text-sm text-muted-foreground">Badges Earned</div></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* My Courses */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5" />My Courses</CardTitle>
                  <CardDescription>Your enrolled courses and progress</CardDescription>
                </div>
                <Button asChild><Link to="/student/courses"><Plus className="w-4 h-4 mr-2" />Enroll</Link></Button>
              </CardHeader>
              <CardContent>
                {enrollments.length === 0 ? (
                  <div className="text-center py-12">
                    <Target className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold mb-2">No courses yet</h3>
                    <p className="text-muted-foreground mb-4">Start your learning journey by enrolling in a course</p>
                    <Button asChild><Link to="/student/courses">Browse Courses</Link></Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {enrollments.map((enrollment) => (
                      <div key={enrollment.id} className="p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold">{enrollment.course?.title}</h4>
                            <p className="text-sm text-muted-foreground">{enrollment.course?.description?.slice(0, 80)}...</p>
                          </div>
                          {enrollment.assigned_level && <LevelBadge level={enrollment.assigned_level} />}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">{enrollment.progress_percentage}%</span>
                          </div>
                          <Progress value={enrollment.progress_percentage} className="h-2" />
                        </div>
                        <div className="flex gap-2 mt-3">
                          {!enrollment.entry_test_completed ? (
                            <Button asChild className="flex-1" variant="outline">
                              <Link to={`/student/course/${enrollment.course_id}/entry-test`}>Take Entry Test</Link>
                            </Button>
                          ) : (
                            <Button asChild className="flex-1">
                              <Link to={`/student/course/${enrollment.course_id}`}>Continue Learning</Link>
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>De-enroll from "{enrollment.course?.title}"?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will remove your enrollment, progress, and all submissions. This cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={async () => {
                                    try {
                                      await supabase.from("course_enrollments").delete().eq("id", enrollment.id);
                                      setEnrollments(prev => prev.filter(e => e.id !== enrollment.id));
                                      toast({ title: "De-enrolled", description: `You have been removed from "${enrollment.course?.title}".` });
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
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Daily Quiz CTA */}
            <Card className={`overflow-hidden ${!hasCompletedDailyQuiz ? 'bg-gradient-to-r from-warning/20 to-destructive/20 border-warning/30' : 'bg-success/10 border-success/30'}`}>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${!hasCompletedDailyQuiz ? 'bg-warning/20' : 'bg-success/20'}`}>
                      {hasCompletedDailyQuiz ? <Sparkles className="w-7 h-7 text-success" /> : <Flame className="w-7 h-7 text-warning animate-pulse" />}
                    </div>
                    <div>
                      <div className="font-bold text-lg">Daily Quiz</div>
                      <div className="text-sm text-muted-foreground">{hasCompletedDailyQuiz ? "Completed! Come back tomorrow" : "Keep your streak alive!"}</div>
                    </div>
                  </div>
                  {!hasCompletedDailyQuiz && (
                    <Button asChild className="bg-warning hover:bg-warning/90 text-warning-foreground">
                      <Link to="/student/daily-quiz"><Zap className="w-4 h-4 mr-2" />Start Quiz</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions - Redesigned */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="overflow-hidden border-primary/20 hover:shadow-xl transition-all">
                <div className="h-2 bg-gradient-to-r from-primary to-secondary" />
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center shadow-sm">
                      <ClipboardList className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <div className="font-bold text-lg">Assignments</div>
                      <div className="text-sm text-muted-foreground">View & submit your tasks</div>
                    </div>
                  </div>
                  {enrollments.length > 0 ? (
                    <div className="space-y-2">
                      {enrollments.map((e) => (
                        <Link
                          key={e.course_id}
                          to={`/student/course/${e.course_id}?tab=assignments`}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-primary/5 hover:bg-primary/10 transition-colors group"
                        >
                          <span className="text-sm font-medium truncate">{e.course?.title || "Course"}</span>
                          <span className="text-xs text-primary font-semibold group-hover:translate-x-0.5 transition-transform">Go →</span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <Link to="/student/courses" className="text-sm text-primary hover:underline font-medium">Browse courses →</Link>
                  )}
                </CardContent>
              </Card>
              <Card className="overflow-hidden border-accent/20 hover:shadow-xl transition-all">
                <div className="h-2 bg-gradient-to-r from-accent to-success" />
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/20 to-success/20 flex items-center justify-center shadow-sm">
                      <Calendar className="w-7 h-7 text-accent" />
                    </div>
                    <div>
                      <div className="font-bold text-lg">Attendance</div>
                      <div className="text-sm text-muted-foreground">Mark your presence</div>
                    </div>
                  </div>
                  {enrollments.length > 0 ? (
                    <div className="space-y-2">
                      {enrollments.map((e) => (
                        <Link
                          key={e.course_id}
                          to={`/student/course/${e.course_id}?tab=attendance`}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-accent/5 hover:bg-accent/10 transition-colors group"
                        >
                          <span className="text-sm font-medium truncate">{e.course?.title || "Course"}</span>
                          <span className="text-xs text-accent font-semibold group-hover:translate-x-0.5 transition-transform">Go →</span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No courses enrolled</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar - Badges */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Trophy className="w-5 h-5" />Badges</CardTitle>
                <CardDescription>Your achievements and awards</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {badges.slice(0, 6).map((badge) => (
                    <BadgeCard key={badge.id} badge={badge} earned={earnedBadgeIds.includes(badge.id)} />
                  ))}
                </div>
                {badges.length > 6 && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" className="w-full mt-4">View All Badges</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader><DialogTitle>All Badges</DialogTitle></DialogHeader>
                      <div className="grid grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                        {badges.map((badge) => (
                          <BadgeCard key={badge.id} badge={badge} earned={earnedBadgeIds.includes(badge.id)} />
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </CardContent>
            </Card>

            {availableCourses.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-lg">Recommended Courses</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {availableCourses.slice(0, 3).map((course) => (
                    <div key={course.id} className="p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <h4 className="font-medium text-sm">{course.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{course.description?.slice(0, 50)}...</p>
                    </div>
                  ))}
                  <Button asChild variant="outline" className="w-full"><Link to="/student/courses">View All</Link></Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
