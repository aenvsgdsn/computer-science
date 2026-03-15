import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar, Plus, Users, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface AttendanceSession {
  id: string;
  title: string;
  session_date: string;
  start_time: string | null;
  end_time: string | null;
  has_quiz: boolean;
  created_at: string;
  record_count?: number;
}

interface AttendanceManagerProps {
  courseId: string;
}

export const AttendanceManager = ({ courseId }: AttendanceManagerProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form
  const [title, setTitle] = useState("");
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split("T")[0]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");

  const fetchSessions = async () => {
    const { data, error } = await supabase
      .from("attendance_sessions")
      .select("*")
      .eq("course_id", courseId)
      .order("session_date", { ascending: false });

    if (error) { console.error(error); setLoading(false); return; }

    // Get attendance counts
    const sessionIds = (data || []).map((s: any) => s.id);
    let countMap = new Map<string, number>();
    if (sessionIds.length > 0) {
      const { data: records } = await supabase
        .from("attendance_records")
        .select("session_id")
        .in("session_id", sessionIds);
      (records || []).forEach((r: any) => {
        countMap.set(r.session_id, (countMap.get(r.session_id) || 0) + 1);
      });
    }

    setSessions((data || []).map((s: any) => ({ ...s, record_count: countMap.get(s.id) || 0 })));
    setLoading(false);
  };

  useEffect(() => { fetchSessions(); }, [courseId]);

  const handleCreate = async () => {
    if (!title.trim()) { toast({ title: "Error", description: "Title is required.", variant: "destructive" }); return; }
    setCreating(true);
    try {
      const { error } = await supabase.from("attendance_sessions").insert({
        course_id: courseId,
        title: title.trim(),
        session_date: sessionDate,
        start_time: startTime || null,
        end_time: endTime || null,
      });
      if (error) throw error;
      toast({ title: "Session created", description: "Students can now mark attendance." });
      setTitle(""); setDialogOpen(false);
      fetchSessions();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally { setCreating(false); }
  };

  if (loading) return <div className="text-center py-8 text-muted-foreground">Loading sessions...</div>;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2"><Calendar className="w-5 h-5" />Attendance Sessions</CardTitle>
          <CardDescription>Create and track attendance for your classes</CardDescription>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="w-4 h-4 mr-2" />New Session</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Attendance Session</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Session Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Lecture 5 - Data Structures" />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Time</Label>
                  <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>End Time</Label>
                  <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </div>
              </div>
              <Button onClick={handleCreate} disabled={creating} className="w-full">
                {creating ? "Creating..." : "Create Session"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No attendance sessions yet</p>
            <p className="text-sm text-muted-foreground">Create a session for students to mark attendance</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div key={session.id} className="p-4 rounded-lg border border-border hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{session.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(session.session_date).toLocaleDateString()}
                      </span>
                      {session.start_time && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {session.start_time} – {session.end_time}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    <Users className="w-3 h-3" />
                    {session.record_count} present
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
