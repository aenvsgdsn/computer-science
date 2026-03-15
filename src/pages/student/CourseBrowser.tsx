import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code2, ArrowLeft, Search, BookOpen, X } from "lucide-react";
import { getCourses, enrollInCourse, getStudentEnrollments, Course, CourseEnrollment } from "@/lib/supabase-helpers";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const CourseBrowser = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [filteredByTeacher, setFilteredByTeacher] = useState<Course[] | null>(null);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?mode=login");
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [courses, studentEnrollments] = await Promise.all([getCourses(), getStudentEnrollments(user.id)]);
        setAllCourses(courses);
        setEnrollments(studentEnrollments);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setIsLoadingData(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const handleEnroll = async (courseId: string) => {
    if (!user) return;
    setIsEnrolling(courseId);
    try {
      await enrollInCourse(courseId, user.id);
      setEnrollments([...enrollments, { course_id: courseId, student_id: user.id } as CourseEnrollment]);
      toast({ title: "Enrolled successfully!", description: "You can now take the entry test to get started." });
    } catch (error: any) {
      toast({ title: "Enrollment failed", description: error.message || "Please try again.", variant: "destructive" });
    } finally {
      setIsEnrolling(null);
    }
  };

  const handleSearchByEmail = async () => {
    if (!teacherEmail.trim()) return;
    try {
      const { data: teacherProfile } = await supabase
        .from("profiles").select("user_id").eq("email", teacherEmail.trim()).maybeSingle();
      if (!teacherProfile) {
        toast({ title: "Teacher not found", description: "No teacher with that email address was found.", variant: "destructive" });
        return;
      }
      const teacherCourses = allCourses.filter((c) => c.teacher_id === teacherProfile.user_id);
      setFilteredByTeacher(teacherCourses);
      if (teacherCourses.length === 0) {
        toast({ title: "No courses found", description: "This teacher has no active courses yet." });
      }
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  const clearTeacherFilter = () => {
    setFilteredByTeacher(null);
    setTeacherEmail("");
  };

  if (loading || isLoadingData) return <FullPageLoader />;

  const baseCourses = filteredByTeacher ?? allCourses;
  const enrolledCourseIds = enrollments.map((e) => e.course_id);
  const filteredCourses = baseCourses.filter(
    (course) => course.title.toLowerCase().includes(searchQuery.toLowerCase()) || course.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild><Link to="/student/dashboard"><ArrowLeft className="w-5 h-5" /></Link></Button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Code2 className="w-6 h-6 text-white" /></div>
              <span className="font-bold text-xl hidden sm:block">Browse Courses</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 space-y-4">
          <h1 className="text-3xl font-bold">Find Your Course</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input placeholder="Search by course title..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
            <div className="flex gap-2">
              <Input placeholder="Enter teacher's email..." value={teacherEmail} onChange={(e) => setTeacherEmail(e.target.value)} type="email" />
              <Button onClick={handleSearchByEmail} variant="secondary">Find</Button>
              {filteredByTeacher && (
                <Button onClick={clearTeacherFilter} variant="outline" size="icon"><X className="w-4 h-4" /></Button>
              )}
            </div>
          </div>
          {filteredByTeacher && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Filtered by teacher: <strong>{teacherEmail}</strong></span>
              <Button variant="link" size="sm" className="h-auto p-0" onClick={clearTeacherFilter}>Clear filter</Button>
            </div>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No courses found</h3>
            <p className="text-muted-foreground">Try a different search or check back later for new courses.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const isEnrolled = enrolledCourseIds.includes(course.id);
              return (
                <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="h-40 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center"><BookOpen className="w-12 h-12 text-primary/50" /></div>
                  <CardHeader><CardTitle className="line-clamp-2">{course.title}</CardTitle><CardDescription className="line-clamp-2">{course.description}</CardDescription></CardHeader>
                  <CardContent>
                    {course.course_code && <p className="text-xs text-muted-foreground mb-4">Code: <span className="font-mono font-medium">{course.course_code}</span></p>}
                    {isEnrolled ? (
                      <Button asChild className="w-full" variant="secondary"><Link to={`/student/course/${course.id}`}>Continue Learning</Link></Button>
                    ) : (
                      <Button className="w-full" onClick={() => handleEnroll(course.id)} disabled={isEnrolling === course.id}>
                        {isEnrolling === course.id ? "Enrolling..." : "Enroll Now"}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default CourseBrowser;
