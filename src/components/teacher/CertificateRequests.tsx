import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Award, Check, X, Upload, FileImage } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface CertificateRequest {
  id: string;
  student_id: string;
  teacher_id: string;
  course_id: string;
  certificate_type: string;
  status: string;
  requested_at: string;
  responded_at: string | null;
  certificate_file_url: string | null;
  student_name?: string;
  student_email?: string;
}

interface CertificateRequestsProps {
  courseId: string;
}

export const CertificateRequests = ({ courseId }: CertificateRequestsProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<CertificateRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState<string | null>(null);
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ [key: string]: File }>({});
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const fetchRequests = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("certificate_requests")
      .select("*")
      .eq("course_id", courseId)
      .eq("teacher_id", user.id)
      .order("requested_at", { ascending: false });

    if (error) {
      console.error("Error fetching certificate requests:", error);
      setLoading(false);
      return;
    }

    const studentIds = (data || []).map((r: any) => r.student_id);
    if (studentIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, email")
        .in("user_id", studentIds);

      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));
      setRequests(
        (data || []).map((r: any) => ({
          ...r,
          student_name: profileMap.get(r.student_id)?.full_name || "Unknown",
          student_email: profileMap.get(r.student_id)?.email || "",
        }))
      );
    } else {
      setRequests([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, [user, courseId]);

  const handleFileSelect = (requestId: string, file: File) => {
    setSelectedFile(prev => ({ ...prev, [requestId]: file }));
  };

  const handleRespond = async (requestId: string, studentId: string, status: "approved" | "rejected", certType: string) => {
    if (!user) return;
    setResponding(requestId);

    try {
      let fileUrl: string | null = null;

      // Upload file if one is selected and approving
      if (status === "approved" && selectedFile[requestId]) {
        setUploadingFor(requestId);
        const file = selectedFile[requestId];
        const ext = file.name.split(".").pop() || "png";
        const filePath = `${courseId}/${requestId}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("certificates")
          .upload(filePath, file, { upsert: true });

        if (uploadError) {
          toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
          setResponding(null);
          setUploadingFor(null);
          return;
        }

        const { data: urlData } = supabase.storage.from("certificates").getPublicUrl(filePath);
        fileUrl = urlData.publicUrl;
        setUploadingFor(null);
      }

      const updatePayload: any = { status, responded_at: new Date().toISOString() };
      if (fileUrl) updatePayload.certificate_file_url = fileUrl;

      await supabase
        .from("certificate_requests")
        .update(updatePayload)
        .eq("id", requestId);

      await supabase.from("notifications").insert({
        user_id: studentId,
        title: status === "approved" ? "Certificate Approved! 🎉" : "Certificate Request Update",
        message: status === "approved"
          ? `Your ${certType} certificate has been approved by your teacher.${fileUrl ? " You can now download it." : ""}`
          : `Your ${certType} certificate request was not approved at this time.`,
        type: "certificate",
        related_id: requestId,
      });

      toast({
        title: status === "approved" ? "Certificate approved" : "Request rejected",
        description: `The ${certType} certificate has been ${status}.${fileUrl ? " File uploaded successfully." : ""}`,
      });

      setSelectedFile(prev => { const n = { ...prev }; delete n[requestId]; return n; });
      fetchRequests();
    } catch (error) {
      toast({ title: "Error", description: "Failed to respond.", variant: "destructive" });
    } finally {
      setResponding(null);
      setUploadingFor(null);
    }
  };

  const statusColor = (s: string) => {
    if (s === "approved") return "default";
    if (s === "rejected") return "destructive";
    return "secondary";
  };

  if (loading) return <div className="text-center py-8 text-muted-foreground">Loading requests...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          Certificate Requests
        </CardTitle>
        <CardDescription>Review and approve student certificate requests. You can attach a certificate file (image/PDF) when approving.</CardDescription>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <div className="text-center py-8">
            <Award className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No certificate requests yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div key={req.id} className="p-4 rounded-lg border border-border">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-medium">{req.student_name}</p>
                    <p className="text-sm text-muted-foreground">{req.student_email}</p>
                    <p className="text-sm mt-1 capitalize">
                      <span className="text-muted-foreground">Type:</span>{" "}
                      <span className="font-medium">{req.certificate_type.replace("_", " ")}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Requested {new Date(req.requested_at).toLocaleDateString()}
                    </p>
                    {req.certificate_file_url && (
                      <p className="text-xs text-success mt-1 flex items-center gap-1">
                        <FileImage className="w-3 h-3" /> Certificate file attached
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {req.status === "pending" ? (
                      <>
                        {/* File upload */}
                        <div className="flex items-center gap-2">
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            ref={el => { fileInputRefs.current[req.id] = el; }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileSelect(req.id, file);
                            }}
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => fileInputRefs.current[req.id]?.click()}
                            className="text-xs"
                          >
                            <Upload className="w-3 h-3 mr-1" />
                            {selectedFile[req.id] ? selectedFile[req.id].name.slice(0, 15) + "…" : "Attach File"}
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive"
                            disabled={responding === req.id}
                            onClick={() => handleRespond(req.id, req.student_id, "rejected", req.certificate_type)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            disabled={responding === req.id}
                            onClick={() => handleRespond(req.id, req.student_id, "approved", req.certificate_type)}
                          >
                            {uploadingFor === req.id ? (
                              "Uploading..."
                            ) : (
                              <>
                                <Check className="w-4 h-4 mr-1" />
                                {selectedFile[req.id] ? "Approve & Send" : "Approve"}
                              </>
                            )}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant={statusColor(req.status) as any} className="capitalize">
                          {req.status}
                        </Badge>
                        {req.status === "approved" && !req.certificate_file_url && (
                          <>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              className="hidden"
                              ref={el => { fileInputRefs.current[req.id] = el; }}
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingFor(req.id);
                                try {
                                  const ext = file.name.split(".").pop() || "png";
                                  const filePath = `${courseId}/${req.id}.${ext}`;
                                  const { error: uploadError } = await supabase.storage
                                    .from("certificates")
                                    .upload(filePath, file, { upsert: true });
                                  if (uploadError) throw uploadError;
                                  const { data: urlData } = supabase.storage.from("certificates").getPublicUrl(filePath);
                                  await supabase.from("certificate_requests").update({ certificate_file_url: urlData.publicUrl }).eq("id", req.id);
                                  await supabase.from("notifications").insert({
                                    user_id: req.student_id,
                                    title: "Certificate File Ready! 📄",
                                    message: `Your ${req.certificate_type.replace("_", " ")} certificate file is now available for download.`,
                                    type: "certificate",
                                    related_id: req.id,
                                  });
                                  toast({ title: "File uploaded!", description: "The student can now download the certificate." });
                                  fetchRequests();
                                } catch (err: any) {
                                  toast({ title: "Upload failed", description: err.message, variant: "destructive" });
                                } finally {
                                  setUploadingFor(null);
                                }
                              }}
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={uploadingFor === req.id}
                              onClick={() => fileInputRefs.current[req.id]?.click()}
                              className="text-xs"
                            >
                              <Upload className="w-3 h-3 mr-1" />
                              {uploadingFor === req.id ? "Uploading..." : "Attach File"}
                            </Button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
