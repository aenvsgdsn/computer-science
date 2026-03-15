import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { Plus, ClipboardList, Clock, Users, CheckCircle, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LevelType } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";

interface Assignment {
  id: string;
  title: string;
  description: string | null;
  level: LevelType;
  due_date: string | null;
  max_points: number | null;
  created_at: string;
  submissions_count?: number;
  graded_count?: number;
}

interface Submission {
  id: string;
  student_id: string;
  content: string | null;
  file_url: string | null;
  submitted_at: string;
  grade: number | null;
  feedback: string | null;
  graded_at: string | null;
  student?: {
    full_name: string;
    email: string;
  };
}

interface AssignmentManagerProps {
  courseId: string;
  teacherId: string;
}

export const AssignmentManager = ({ courseId, teacherId }: AssignmentManagerProps) => {
  const { toast } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isGradeOpen, setIsGradeOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // Form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newLevel, setNewLevel] = useState<LevelType>("beginner");
  const [newDueDate, setNewDueDate] = useState("");
  const [newMaxPoints, setNewMaxPoints] = useState("100");

  // Grading state
  const [gradeValue, setGradeValue] = useState("");
  const [feedbackValue, setFeedbackValue] = useState("");

  useEffect(() => {
    fetchAssignments();
  }, [courseId]);

  const fetchAssignments = async () => {
    try {
      const { data, error } = await supabase
        .from("assignments")
        .select("*")
        .eq("course_id", courseId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get submission counts for each assignment
      const assignmentsWithCounts = await Promise.all(
        (data || []).map(async (assignment) => {
          const { count: submissionsCount } = await supabase
            .from("assignment_submissions")
            .select("*", { count: "exact", head: true })
            .eq("assignment_id", assignment.id);

          const { count: gradedCount } = await supabase
            .from("assignment_submissions")
            .select("*", { count: "exact", head: true })
            .eq("assignment_id", assignment.id)
            .not("grade", "is", null);

          return {
            ...assignment,
            level: assignment.level as LevelType,
            submissions_count: submissionsCount || 0,
            graded_count: gradedCount || 0,
          };
        })
      );

      setAssignments(assignmentsWithCounts);
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSubmissions = async (assignmentId: string) => {
    try {
      const { data: submissionsData, error } = await supabase
        .from("assignment_submissions")
        .select("*")
        .eq("assignment_id", assignmentId)
        .order("submitted_at", { ascending: false });

      if (error) throw error;

      // Get student profiles
      if (submissionsData && submissionsData.length > 0) {
        const studentIds = submissionsData.map((s) => s.student_id);
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id, full_name, email")
          .in("user_id", studentIds);

        const profileMap = new Map(
          (profiles || []).map((p) => [p.user_id, p])
        );

        const submissionsWithStudents = submissionsData.map((submission) => ({
          ...submission,
          student: profileMap.get(submission.student_id) as Submission["student"],
        }));

        setSubmissions(submissionsWithStudents);
      } else {
        setSubmissions([]);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
    }
  };

  const handleCreateAssignment = async () => {
    if (!newTitle.trim()) {
      toast({
        title: "Missing title",
        description: "Please enter an assignment title.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("assignments").insert({
        course_id: courseId,
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        level: newLevel,
        due_date: newDueDate || null,
        max_points: parseInt(newMaxPoints) || 100,
      });

      if (error) throw error;

      toast({
        title: "Assignment created!",
        description: "Students can now view and submit this assignment.",
      });

      setIsCreateOpen(false);
      setNewTitle("");
      setNewDescription("");
      setNewLevel("beginner");
      setNewDueDate("");
      setNewMaxPoints("100");
      fetchAssignments();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create assignment.",
        variant: "destructive",
      });
    }
  };

  const handleGradeSubmission = async () => {
    if (!selectedSubmission || !gradeValue) return;

    try {
      const { error } = await supabase
        .from("assignment_submissions")
        .update({
          grade: parseInt(gradeValue),
          feedback: feedbackValue.trim() || null,
          graded_at: new Date().toISOString(),
        })
        .eq("id", selectedSubmission.id);

      if (error) throw error;

      toast({
        title: "Submission graded!",
        description: "The student will be notified of their grade.",
      });

      setIsGradeOpen(false);
      setSelectedSubmission(null);
      setGradeValue("");
      setFeedbackValue("");
      
      if (selectedAssignment) {
        fetchSubmissions(selectedAssignment.id);
        fetchAssignments();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to grade submission.",
        variant: "destructive",
      });
    }
  };

  const handleSelectAssignment = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    fetchSubmissions(assignment.id);
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading assignments...</div>;
  }

  const MAX_ASSIGNMENTS = 5;
  const assignmentCount = assignments.length;
  const isAtLimit = assignmentCount >= MAX_ASSIGNMENTS;
  const isNearLimit = assignmentCount >= MAX_ASSIGNMENTS - 1 && !isAtLimit;

  return (
    <div className="space-y-6">
      {/* Warning banner for assignment limits */}
      {isNearLimit && (
        <div className="p-4 bg-warning/10 border border-warning/30 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-warning flex-shrink-0" />
          <p className="text-sm text-warning">
            <strong>Warning:</strong> You have {assignmentCount} of {MAX_ASSIGNMENTS} assignments. You can only create {MAX_ASSIGNMENTS - assignmentCount} more assignment(s) for this course.
          </p>
        </div>
      )}
      {isAtLimit && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm text-destructive">
            <strong>Limit reached:</strong> You have reached the maximum of {MAX_ASSIGNMENTS} assignments per course. Delete an existing assignment to create a new one.
          </p>
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Assignments ({assignmentCount}/{MAX_ASSIGNMENTS})</h3>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button disabled={isAtLimit}>
              <Plus className="w-4 h-4 mr-2" />
              Create Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
              <DialogDescription>
                Create an assignment for students at a specific level
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Assignment title"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe the assignment..."
                  rows={3}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Due Date</Label>
                  <Input
                    type="datetime-local"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Max Points</Label>
                  <Input
                    type="number"
                    value={newMaxPoints}
                    onChange={(e) => setNewMaxPoints(e.target.value)}
                  />
                </div>
              </div>
              <Button onClick={handleCreateAssignment} className="w-full">
                Create Assignment
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assignments List */}
        <div className="space-y-3">
          {assignments.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <ClipboardList className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No assignments yet</p>
              </CardContent>
            </Card>
          ) : (
            assignments.map((assignment) => (
              <Card
                key={assignment.id}
                className={`cursor-pointer transition-colors ${
                  selectedAssignment?.id === assignment.id
                    ? "border-primary"
                    : "hover:border-primary/50"
                }`}
                onClick={() => handleSelectAssignment(assignment)}
              >
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium">{assignment.title}</h4>
                    <LevelBadge level={assignment.level} />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {assignment.submissions_count} submitted
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      {assignment.graded_count} graded
                    </span>
                  </div>
                  {assignment.due_date && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                      <Clock className="w-3 h-3" />
                      Due: {new Date(assignment.due_date).toLocaleDateString()}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Submissions Panel */}
        <div className="lg:col-span-2">
          {selectedAssignment ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{selectedAssignment.title}</span>
                  <Badge variant="outline">{selectedAssignment.max_points} pts</Badge>
                </CardTitle>
                <CardDescription>{selectedAssignment.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <h4 className="font-medium mb-4">Submissions ({submissions.length})</h4>
                {submissions.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No submissions yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {submissions.map((submission) => (
                      <div
                        key={submission.id}
                        className="p-4 rounded-lg border border-border"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">
                              {submission.student?.full_name || "Unknown"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Submitted: {new Date(submission.submitted_at).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {submission.grade !== null ? (
                              <Badge className="bg-success">
                                {submission.grade}/{selectedAssignment.max_points}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-warning">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Pending
                              </Badge>
                            )}
                            <Dialog open={isGradeOpen && selectedSubmission?.id === submission.id} onOpenChange={(open) => {
                              setIsGradeOpen(open);
                              if (open) {
                                setSelectedSubmission(submission);
                                setGradeValue(submission.grade?.toString() || "");
                                setFeedbackValue(submission.feedback || "");
                              }
                            }}>
                              <DialogTrigger asChild>
                                <Button size="sm" variant="outline">
                                  {submission.grade !== null ? "Edit Grade" : "Grade"}
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Grade Submission</DialogTitle>
                                  <DialogDescription>
                                    {submission.student?.full_name}'s submission
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 mt-4">
                                  <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-sm whitespace-pre-wrap">
                                      {submission.content || "No text content"}
                                    </p>
                                    {submission.file_url && (
                                      <a
                                        href={submission.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary text-sm underline mt-2 block"
                                      >
                                        View Attached File
                                      </a>
                                    )}
                                  </div>
                                  <div>
                                    <Label>Grade (out of {selectedAssignment?.max_points})</Label>
                                    <Input
                                      type="number"
                                      value={gradeValue}
                                      onChange={(e) => setGradeValue(e.target.value)}
                                      max={selectedAssignment?.max_points || 100}
                                      min={0}
                                    />
                                  </div>
                                  <div>
                                    <Label>Feedback (optional)</Label>
                                    <Textarea
                                      value={feedbackValue}
                                      onChange={(e) => setFeedbackValue(e.target.value)}
                                      placeholder="Provide feedback..."
                                      rows={3}
                                    />
                                  </div>
                                  <Button onClick={handleGradeSubmission} className="w-full">
                                    Save Grade
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                        {submission.content && (
                          <p className="text-sm mt-2 p-2 bg-muted rounded">
                            {submission.content.slice(0, 100)}
                            {submission.content.length > 100 && "..."}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <ClipboardList className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Select an assignment to view submissions
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
