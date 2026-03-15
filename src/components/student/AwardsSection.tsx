import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Award, Download, Medal, FileText, Star, Trophy, Send, Clock, CheckCircle2, XCircle, Eye } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AwardsSectionProps {
  courseName: string;
  courseId: string;
  teacherId: string;
  progress: number;
  level?: string;
  quizScores?: number[];
  assignmentGrades?: number[];
}

interface CertRequest {
  certificate_type: string;
  status: string;
  certificate_file_url?: string | null;
}

export const AwardsSection = ({ 
  courseName, courseId, teacherId, progress, level = "beginner", quizScores = [], assignmentGrades = []
}: AwardsSectionProps) => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<CertRequest[]>([]);
  const [requesting, setRequesting] = useState<string | null>(null);

  const currentDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const averageQuizScore = quizScores.length > 0 ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length) : 0;
  const averageAssignmentGrade = assignmentGrades.length > 0 ? Math.round(assignmentGrades.reduce((a, b) => a + b, 0) / assignmentGrades.length) : 0;

  useEffect(() => {
    const fetchRequests = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("certificate_requests")
        .select("certificate_type, status, certificate_file_url")
        .eq("student_id", user.id)
        .eq("course_id", courseId);
      setRequests((data as CertRequest[]) || []);
    };
    fetchRequests();
  }, [user, courseId]);

  const getRequestStatus = (certType: string) => requests.find((r) => r.certificate_type === certType);

  const handleRequestCertificate = async (certType: string) => {
    if (!user) {
      toast({ title: "Not logged in", description: "Please log in to request a certificate.", variant: "destructive" });
      return;
    }
    setRequesting(certType);
    try {
      // For re-requests after rejection, delete old record first
      const existingReq = getRequestStatus(certType);
      if (existingReq?.status === "rejected") {
        await supabase.from("certificate_requests")
          .delete()
          .eq("student_id", user.id)
          .eq("course_id", courseId)
          .eq("certificate_type", certType);
      }

      const { error: reqError } = await supabase.from("certificate_requests").insert({
        student_id: user.id, teacher_id: teacherId, course_id: courseId, certificate_type: certType,
      });
      if (reqError) {
        if (reqError.code === "23505") {
          toast({ title: "Already requested", description: "You've already submitted a request for this certificate." });
          return;
        }
        throw reqError;
      }
      // Notify teacher (may fail silently if RLS blocks it)
      await supabase.from("notifications").insert({
        user_id: teacherId, title: "Certificate Request 📜",
        message: `${profile?.full_name || "A student"} has requested a ${certType.replace("_", " ")} certificate for "${courseName}".`,
        type: "certificate_request", related_id: courseId,
      });
      setRequests([
        ...requests.filter(r => r.certificate_type !== certType),
        { certificate_type: certType, status: "pending" }
      ]);
      toast({ title: "Request sent! ✅", description: "Your teacher will review your certificate request." });
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to send request.", variant: "destructive" });
    } finally { setRequesting(null); }
  };

  const certificates = [
    { id: "completion", title: "Certificate of Completion", description: "Awarded upon completing 100% of the course materials", icon: Award, unlocked: progress >= 100, requirement: "Complete all course materials", color: "from-primary to-secondary", borderColor: "border-primary/30" },
    { id: "appreciation", title: "Certificate of Appreciation", description: "Awarded for consistent participation and engagement", icon: Medal, unlocked: progress >= 50 && averageQuizScore >= 60, requirement: "50% progress + 60% avg quiz score", color: "from-warning to-destructive", borderColor: "border-warning/30" },
    { id: "character", title: "Character Certificate", description: "Recognizes exemplary conduct and dedication", icon: Star, unlocked: progress >= 75 && (profile?.current_streak || 0) >= 7, requirement: "75% progress + 7-day streak", color: "from-accent to-success", borderColor: "border-accent/30" },
    { id: "recommendation", title: "Recommendation Letter", description: "Auto-generated letter highlighting your achievements", icon: FileText, unlocked: progress >= 80 && averageQuizScore >= 80, requirement: "80% progress + 80% avg quiz score", color: "from-secondary to-accent", borderColor: "border-secondary/30" },
  ];

  const generateCertificateHTML = (type: string) => {
    const studentName = profile?.full_name || "Student";
    const colorMap: Record<string, string> = {
      completion: "#6366f1", appreciation: "#f59e0b", character: "#10b981", recommendation: "#8b5cf6"
    };
    const accentColor = colorMap[type] || "#6366f1";
    
    let title = "", body = "";
    switch (type) {
      case "completion":
        title = "CERTIFICATE OF COMPLETION";
        body = `This is to certify that <strong>${studentName}</strong> has successfully completed the course <em>"${courseName}"</em> with a progress of <strong>${progress}%</strong>.`;
        break;
      case "appreciation":
        title = "CERTIFICATE OF APPRECIATION";
        body = `This Certificate of Appreciation is presented to <strong>${studentName}</strong> for outstanding participation in <em>"${courseName}"</em>.<br/><br/>Average Quiz Score: <strong>${averageQuizScore}%</strong>`;
        break;
      case "character":
        title = "CHARACTER CERTIFICATE";
        body = `This certifies that <strong>${studentName}</strong> has demonstrated exemplary character and dedication in <em>"${courseName}"</em>.<br/><br/>Learning Streak: <strong>${profile?.current_streak || 0} days</strong><br/>Progress: <strong>${progress}%</strong>`;
        break;
      case "recommendation":
        title = "LETTER OF RECOMMENDATION";
        body = `I am pleased to recommend <strong>${studentName}</strong> based on their outstanding performance in <em>"${courseName}"</em>.<br/><br/>
        <table style="margin:16px auto;text-align:left;border-collapse:collapse;">
          <tr><td style="padding:4px 12px;color:#666;">Progress</td><td style="padding:4px 12px;font-weight:600;">${progress}%</td></tr>
          <tr><td style="padding:4px 12px;color:#666;">Quiz Score</td><td style="padding:4px 12px;font-weight:600;">${averageQuizScore}%</td></tr>
          <tr><td style="padding:4px 12px;color:#666;">Level</td><td style="padding:4px 12px;font-weight:600;text-transform:capitalize;">${level}</td></tr>
          <tr><td style="padding:4px 12px;color:#666;">Points</td><td style="padding:4px 12px;font-weight:600;">${profile?.total_points || 0}</td></tr>
        </table>`;
        break;
    }

    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#f8fafc;padding:20px}
@media print{body{background:white;padding:0}@page{size:landscape;margin:0}}
.cert{width:800px;min-height:560px;background:white;border:3px solid ${accentColor};border-radius:12px;padding:60px 50px;position:relative;overflow:hidden;text-align:center}
.cert::before{content:'';position:absolute;top:0;left:0;right:0;height:8px;background:linear-gradient(90deg,${accentColor},${accentColor}88)}
.cert::after{content:'';position:absolute;bottom:0;left:0;right:0;height:8px;background:linear-gradient(90deg,${accentColor}88,${accentColor})}
.ornament{position:absolute;width:80px;height:80px;border:3px solid ${accentColor}33;border-radius:50%}
.ornament.tl{top:20px;left:20px}.ornament.tr{top:20px;right:20px}.ornament.bl{bottom:20px;left:20px}.ornament.br{bottom:20px;right:20px}
.logo{font-family:'Playfair Display',serif;font-size:14px;color:${accentColor};letter-spacing:3px;margin-bottom:30px}
h1{font-family:'Playfair Display',serif;font-size:32px;color:#1a1a2e;margin-bottom:8px;letter-spacing:2px}
.subtitle{color:#666;font-size:13px;letter-spacing:4px;margin-bottom:36px;text-transform:uppercase}
.body{font-size:16px;color:#333;line-height:1.8;max-width:600px;margin:0 auto 36px}
.date{color:#888;font-size:14px;margin-top:20px}
.sig{display:flex;justify-content:center;gap:80px;margin-top:30px}
.sig-item{text-align:center}.sig-line{width:150px;border-top:2px solid #ccc;margin-bottom:8px}.sig-label{font-size:12px;color:#888}
.seal{display:inline-block;width:60px;height:60px;border:3px solid ${accentColor};border-radius:50%;line-height:54px;font-size:10px;color:${accentColor};letter-spacing:1px;margin-top:20px;font-weight:600}
.print-btn{position:fixed;top:20px;right:20px;background:${accentColor};color:white;border:none;padding:12px 24px;border-radius:8px;font-size:14px;cursor:pointer;font-weight:600;box-shadow:0 4px 12px rgba(0,0,0,.15);z-index:999}
.print-btn:hover{opacity:.9}
@media print{.print-btn{display:none !important}}
</style></head><body>
<button class="print-btn" onclick="window.print()">📄 Save as PDF</button>
<div class="cert">
<div class="ornament tl"></div><div class="ornament tr"></div><div class="ornament bl"></div><div class="ornament br"></div>
<div class="logo">✦ CS JARGON ✦</div>
<h1>${title}</h1>
<div class="subtitle">Learning Platform</div>
<div class="body">${body}</div>
<div class="date">${currentDate}</div>
<div class="sig"><div class="sig-item"><div class="sig-line"></div><div class="sig-label">Instructor</div></div><div class="sig-item"><div class="sig-line"></div><div class="sig-label">Platform Director</div></div></div>
<div class="seal">VERIFIED</div>
</div></body></html>`;
  };

  const handleDownloadPDF = (certificateType: string) => {
    const html = generateCertificateHTML(certificateType);
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(html);
      newWindow.document.close();
      // Auto-trigger print dialog after fonts load
      newWindow.onload = () => {
        setTimeout(() => newWindow.print(), 500);
      };
    }
    toast({ title: "Certificate opened!", description: "Use the Print dialog → 'Save as PDF' to download as PDF." });
  };

  const handleDownloadFile = async (url: string, certType: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${certType}-certificate.${url.split('.').pop() || 'pdf'}`;
      a.click();
      URL.revokeObjectURL(blobUrl);
    } catch {
      toast({ title: "Download failed", description: "Could not download the file.", variant: "destructive" });
    }
  };

  const handlePreviewInNewTab = (certificateType: string) => {
    const html = generateCertificateHTML(certificateType);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const renderRequestStatus = (certId: string) => {
    const req = getRequestStatus(certId);
    if (!req) return null;
    if (req.status === "pending") return <Badge variant="secondary" className="gap-1"><Clock className="w-3 h-3" />Pending Approval</Badge>;
    if (req.status === "approved") return <Badge variant="default" className="gap-1 bg-success text-success-foreground"><CheckCircle2 className="w-3 h-3" />Approved ✓</Badge>;
    return <Badge variant="destructive" className="gap-1"><XCircle className="w-3 h-3" />Rejected</Badge>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2"><Trophy className="w-6 h-6 text-warning" />Awards & Certificates</h2>
        <p className="text-muted-foreground">Unlock certificates as you progress. Once unlocked, request teacher approval then download as PDF.</p>
      </div>

      {/* How it works */}
      <Card className="border-dashed border-muted-foreground/30">
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-3 text-sm">📋 How Certificate Flow Works:</h3>
          <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
            <li>Meet the requirements to <strong>unlock</strong> a certificate</li>
            <li>Click <strong>"Request Approval"</strong> — your teacher gets notified</li>
            <li>Teacher reviews and <strong>approves</strong> your request</li>
            <li>Click <strong>"Download PDF"</strong> — opens print dialog to save as PDF</li>
          </ol>
        </CardContent>
      </Card>

      {/* Progress Summary */}
      <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div><div className="text-2xl font-bold text-primary">{progress}%</div><div className="text-xs text-muted-foreground">Progress</div></div>
            <div><div className="text-2xl font-bold text-warning">{averageQuizScore}%</div><div className="text-xs text-muted-foreground">Avg Quiz</div></div>
            <div><div className="text-2xl font-bold text-accent">{profile?.current_streak || 0}</div><div className="text-xs text-muted-foreground">Day Streak</div></div>
            <div><div className="text-2xl font-bold text-success">{profile?.total_points || 0}</div><div className="text-xs text-muted-foreground">Total Points</div></div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {certificates.map((cert) => {
          const reqStatus = getRequestStatus(cert.id);
          const isApproved = reqStatus?.status === "approved";
          return (
            <Card key={cert.id} className={`relative overflow-hidden transition-all ${cert.unlocked ? `hover:shadow-lg ${cert.borderColor}` : 'opacity-60 grayscale'}`}>
              {cert.unlocked && <div className={`absolute inset-0 bg-gradient-to-br ${cert.color} opacity-5 pointer-events-none`} />}
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${cert.unlocked ? `bg-gradient-to-br ${cert.color} text-white shadow-lg` : 'bg-muted text-muted-foreground'}`}>
                      <cert.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{cert.title}</CardTitle>
                      <CardDescription className="text-xs mt-1">{cert.requirement}</CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={cert.unlocked ? "default" : "secondary"}>{cert.unlocked ? "✅ Unlocked" : "🔒 Locked"}</Badge>
                    {renderRequestStatus(cert.id)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{cert.description}</p>
                <div className="flex gap-2 flex-wrap">
                  {cert.unlocked && (
                    <Button variant="outline" size="sm" onClick={() => handlePreviewInNewTab(cert.id)}>
                      <Eye className="w-4 h-4 mr-1" />Preview
                    </Button>
                  )}
                  {cert.unlocked && isApproved && reqStatus?.certificate_file_url && (
                    <Button size="sm" className="bg-success hover:bg-success/90 text-success-foreground" onClick={() => handleDownloadFile(reqStatus.certificate_file_url!, cert.id)}>
                      <Download className="w-4 h-4 mr-1" />Download Certificate
                    </Button>
                  )}
                  {cert.unlocked && isApproved && (
                    <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(cert.id)}>
                      <Download className="w-4 h-4 mr-1" />Save as PDF
                    </Button>
                  )}
                  {cert.unlocked && !reqStatus && (
                    <Button size="sm" variant="secondary" disabled={requesting === cert.id} onClick={() => handleRequestCertificate(cert.id)}>
                      <Send className="w-4 h-4 mr-1" />{requesting === cert.id ? "Sending..." : "Request Approval"}
                    </Button>
                  )}
                  {cert.unlocked && reqStatus?.status === "pending" && (
                    <p className="text-xs text-muted-foreground italic self-center">Waiting for teacher approval...</p>
                  )}
                  {cert.unlocked && reqStatus?.status === "rejected" && (
                    <Button size="sm" variant="outline" disabled={requesting === cert.id} onClick={() => handleRequestCertificate(cert.id)}>
                      <Send className="w-4 h-4 mr-1" />Re-request
                    </Button>
                  )}
                  {!cert.unlocked && (
                    <p className="text-xs text-muted-foreground italic">Meet the requirements above to unlock</p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
