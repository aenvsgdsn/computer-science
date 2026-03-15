import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { ClipboardList, Clock, CheckCircle, Send, FileText, AlertCircle, Upload, File, X, Download } from "lucide-react";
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
}

interface Submission {
  id: string;
  content: string | null;
  file_url: string | null;
  submitted_at: string;
  grade: number | null;
  feedback: string | null;
  graded_at: string | null;
}

interface StudentAssignmentsProps {
  courseId: string;
  studentId: string;
  studentLevel: LevelType;
}

export const StudentAssignments = ({ courseId, studentId, studentLevel }: StudentAssignmentsProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [assignments, setAssignments] = useState<(Assignment & { submission?: Submission })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissionContent, setSubmissionContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    fetchAssignments();
  }, [courseId, studentLevel]);

  const fetchAssignments = async () => {
    try {
      // Get assignments for student's level
      const { data: assignmentsData, error } = await supabase
        .from("assignments")
        .select("*")
        .eq("course_id", courseId)
        .eq("level", studentLevel)
        .order("due_date", { ascending: true, nullsFirst: false });

      if (error) throw error;

      // Get student's submissions
      const assignmentIds = (assignmentsData || []).map((a) => a.id);
      const { data: submissionsData } = await supabase
        .from("assignment_submissions")
        .select("*")
        .eq("student_id", studentId)
        .in("assignment_id", assignmentIds);

      const submissionMap = new Map(
        (submissionsData || []).map((s) => [s.assignment_id, s])
      );

      const assignmentsWithSubmissions = (assignmentsData || []).map((assignment) => ({
        ...assignment,
        level: assignment.level as LevelType,
        submission: submissionMap.get(assignment.id) as Submission | undefined,
      }));

      setAssignments(assignmentsWithSubmissions);
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check if file is PDF
      if (file.type !== "application/pdf") {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF file only.",
          variant: "destructive",
        });
        return;
      }
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Maximum file size is 10MB.",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadFile = async (file: File, assignmentId: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${studentId}/${assignmentId}_${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from("assignments")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      // Return the file path (not URL) - we'll generate signed URLs on-demand
      return fileName;
    } catch (error: any) {
      console.error("Error uploading file:", error);
      throw error;
    }
  };

  // Generate signed URL for viewing files
  const getSignedUrl = async (filePath: string): Promise<string | null> => {
    const { data, error } = await supabase.storage
      .from("assignments")
      .createSignedUrl(filePath, 3600); // 1 hour expiration
    
    if (error) {
      console.error("Error generating signed URL:", error);
      return null;
    }
    return data.signedUrl;
  };

  const handleViewPdf = async (filePath: string) => {
    const url = await getSignedUrl(filePath);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      toast({
        title: "Error",
        description: "Could not load the file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async () => {
    if (!selectedAssignment) return;
    
    if (!submissionContent.trim() && !selectedFile) {
      toast({
        title: "Empty submission",
        description: "Please enter your work or upload a PDF file.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      let fileUrl: string | null = null;

      // Upload PDF if selected
      if (selectedFile) {
        setUploadProgress(30);
        fileUrl = await uploadFile(selectedFile, selectedAssignment.id);
        setUploadProgress(70);
      }

      // Create submission
      const { error } = await supabase.from("assignment_submissions").insert({
        assignment_id: selectedAssignment.id,
        student_id: studentId,
        content: submissionContent.trim() || null,
        file_url: fileUrl,
      });

      if (error) throw error;

      setUploadProgress(100);

      toast({
        title: "Submitted!",
        description: "Your assignment has been submitted successfully.",
      });

      setIsSubmitOpen(false);
      setSelectedAssignment(null);
      setSubmissionContent("");
      setSelectedFile(null);
      fetchAssignments();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit assignment.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const getStatus = (assignment: Assignment & { submission?: Submission }) => {
    if (assignment.submission?.grade !== null && assignment.submission?.grade !== undefined) {
      return "graded";
    }
    if (assignment.submission) {
      return "submitted";
    }
    if (assignment.due_date && new Date(assignment.due_date) < new Date()) {
      return "overdue";
    }
    return "pending";
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading assignments...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <ClipboardList className="w-5 h-5" />
          Assignments
        </h3>
        <LevelBadge level={studentLevel} />
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <ClipboardList className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No assignments for your level yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {assignments.map((assignment) => {
            const status = getStatus(assignment);
            
            return (
              <Card key={assignment.id} className="overflow-hidden">
                <div className={`h-1 ${
                  status === "graded" ? "bg-success" :
                  status === "submitted" ? "bg-primary" :
                  status === "overdue" ? "bg-destructive" :
                  "bg-warning"
                }`} />
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{assignment.title}</h4>
                      {assignment.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {assignment.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        {assignment.due_date && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            Due: {new Date(assignment.due_date).toLocaleDateString()}
                          </span>
                        )}
                        <span>{assignment.max_points} pts</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {status === "graded" ? (
                        <div className="text-right">
                          <Badge className="bg-success">
                            {assignment.submission?.grade}/{assignment.max_points}
                          </Badge>
                          {assignment.submission?.feedback && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Has feedback
                            </p>
                          )}
                        </div>
                      ) : status === "submitted" ? (
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant="outline" className="text-primary">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Submitted
                          </Badge>
                          {assignment.submission?.file_url && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleViewPdf(assignment.submission!.file_url!)}
                            >
                              <Download className="w-3 h-3 mr-1" />
                              View PDF
                            </Button>
                          )}
                        </div>
                      ) : status === "overdue" ? (
                        <Badge variant="destructive">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Overdue
                        </Badge>
                      ) : (
                        <Dialog open={isSubmitOpen && selectedAssignment?.id === assignment.id} onOpenChange={(open) => {
                          setIsSubmitOpen(open);
                          if (open) {
                            setSelectedAssignment(assignment);
                          } else {
                            setSelectedFile(null);
                            setSubmissionContent("");
                          }
                        }}>
                          <DialogTrigger asChild>
                            <Button size="sm">
                              <Send className="w-4 h-4 mr-1" />
                              Submit
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-lg">
                            <DialogHeader>
                              <DialogTitle>Submit Assignment</DialogTitle>
                              <DialogDescription>
                                {assignment.title}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 mt-4">
                              <div className="p-4 bg-muted rounded-lg">
                                <h4 className="font-medium mb-2">Instructions</h4>
                                <p className="text-sm text-muted-foreground">
                                  {assignment.description || "No additional instructions provided."}
                                </p>
                              </div>

                              {/* Text submission */}
                              <div>
                                <label className="text-sm font-medium mb-2 block">
                                  Written Response (optional)
                                </label>
                                <Textarea
                                  value={submissionContent}
                                  onChange={(e) => setSubmissionContent(e.target.value)}
                                  placeholder="Enter your work here..."
                                  rows={6}
                                />
                              </div>

                              {/* PDF upload */}
                              <div>
                                <label className="text-sm font-medium mb-2 block">
                                  Upload PDF (optional)
                                </label>
                                <input
                                  ref={fileInputRef}
                                  type="file"
                                  accept=".pdf,application/pdf"
                                  onChange={handleFileSelect}
                                  className="hidden"
                                />
                                
                                {selectedFile ? (
                                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                    <File className="w-8 h-8 text-primary" />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium truncate">
                                        {selectedFile.name}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                      </p>
                                    </div>
                                    <Button 
                                      variant="ghost" 
                                      size="icon"
                                      onClick={removeFile}
                                    >
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full h-24 border-dashed"
                                    onClick={() => fileInputRef.current?.click()}
                                  >
                                    <div className="flex flex-col items-center gap-2">
                                      <Upload className="w-6 h-6 text-muted-foreground" />
                                      <span className="text-sm text-muted-foreground">
                                        Click to upload PDF (max 10MB)
                                      </span>
                                    </div>
                                  </Button>
                                )}
                              </div>

                              {/* Upload progress */}
                              {isSubmitting && uploadProgress > 0 && (
                                <div className="space-y-2">
                                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-primary transition-all duration-300"
                                      style={{ width: `${uploadProgress}%` }}
                                    />
                                  </div>
                                  <p className="text-xs text-center text-muted-foreground">
                                    Uploading... {uploadProgress}%
                                  </p>
                                </div>
                              )}

                              <Button 
                                onClick={handleSubmit} 
                                className="w-full"
                                disabled={isSubmitting || (!submissionContent.trim() && !selectedFile)}
                              >
                                {isSubmitting ? "Submitting..." : "Submit Assignment"}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  </div>

                  {assignment.submission?.feedback && status === "graded" && (
                    <div className="mt-3 p-3 bg-muted rounded-lg">
                      <p className="text-xs font-medium mb-1">Teacher Feedback:</p>
                      <p className="text-sm">{assignment.submission.feedback}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
