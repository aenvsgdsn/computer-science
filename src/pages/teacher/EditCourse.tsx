import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Code2, ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Course } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";

const EditCourse = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [intermediateThreshold, setIntermediateThreshold] = useState(60);
  const [advancedThreshold, setAdvancedThreshold] = useState(85);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    } else if (!loading && role !== "teacher") {
      navigate("/student/dashboard");
    }
  }, [user, loading, role, navigate]);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!user || !courseId) return;

      try {
        const { data, error } = await supabase
          .from("courses")
          .select("*")
          .eq("id", courseId)
          .eq("teacher_id", user.id)
          .maybeSingle();

        if (error) throw error;
        if (!data) {
          navigate("/teacher/dashboard");
          return;
        }

        const courseData = data as unknown as Course;
        setCourse(courseData);
        
        // Populate form
        setTitle(courseData.title);
        setDescription(courseData.description || "");
        setCourseCode(courseData.course_code || "");
        setIsActive(courseData.is_active ?? true);
        
        const thresholds = courseData.passing_thresholds as { intermediate?: number; advanced?: number } | null;
        setIntermediateThreshold(thresholds?.intermediate || 60);
        setAdvancedThreshold(thresholds?.advanced || 85);
      } catch (error) {
        console.error("Error fetching course:", error);
        toast({
          title: "Error",
          description: "Failed to load course data.",
          variant: "destructive",
        });
      } finally {
        setIsLoadingData(false);
      }
    };

    if (user && courseId) {
      fetchCourse();
    }
  }, [user, courseId, navigate, toast]);

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Validation Error",
        description: "Course title is required.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("courses")
        .update({
          title: title.trim(),
          description: description.trim() || null,
          course_code: courseCode.trim() || null,
          is_active: isActive,
          passing_thresholds: {
            intermediate: intermediateThreshold,
            advanced: advancedThreshold,
          },
        })
        .eq("id", courseId);

      if (error) throw error;

      toast({
        title: "Saved!",
        description: "Course updated successfully.",
      });

      navigate(`/teacher/courses/${courseId}`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save course.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || isLoadingData) {
    return <FullPageLoader />;
  }

  if (!course) {
    return <FullPageLoader />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to={`/teacher/courses/${courseId}`}>
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Code2 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl hidden sm:block">
                Edit Course
              </span>
            </div>
          </div>

          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Course Details</CardTitle>
            <CardDescription>
              Update your course information and settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Course Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter course title"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your course..."
                rows={4}
              />
            </div>

            {/* Course Code */}
            <div className="space-y-2">
              <Label htmlFor="courseCode">Course Code</Label>
              <Input
                id="courseCode"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                placeholder="e.g., CS101"
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Students can use this code to find and enroll in your course
              </p>
            </div>

            {/* Active Status */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <Label htmlFor="isActive" className="font-medium">Course Active</Label>
                <p className="text-sm text-muted-foreground">
                  Inactive courses are hidden from students
                </p>
              </div>
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>

            {/* Passing Thresholds */}
            <Card className="border-dashed">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Level Thresholds</CardTitle>
                <CardDescription>
                  Entry test score thresholds for level assignment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="intermediate">Intermediate (min %)</Label>
                    <Input
                      id="intermediate"
                      type="number"
                      min="0"
                      max="100"
                      value={intermediateThreshold}
                      onChange={(e) => setIntermediateThreshold(Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Score needed for intermediate level
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="advanced">Advanced (min %)</Label>
                    <Input
                      id="advanced"
                      type="number"
                      min="0"
                      max="100"
                      value={advancedThreshold}
                      onChange={(e) => setAdvancedThreshold(Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Score needed for advanced level
                    </p>
                  </div>
                </div>
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <p><strong>Level Assignment:</strong></p>
                  <ul className="list-disc list-inside text-muted-foreground mt-1">
                    <li>Below {intermediateThreshold}% → Beginner</li>
                    <li>{intermediateThreshold}% - {advancedThreshold - 1}% → Intermediate</li>
                    <li>{advancedThreshold}%+ → Advanced</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Save Button (mobile) */}
            <div className="pt-4 sm:hidden">
              <Button onClick={handleSave} disabled={isSaving} className="w-full">
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default EditCourse;
