import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Check, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Session {
  id: string;
  title: string;
  session_date: string;
  start_time: string | null;
  end_time: string | null;
  marked?: boolean;
  marked_at?: string;
}

interface StudentAttendanceProps {
  courseId: string;
}

export const StudentAttendance = ({ courseId }: StudentAttendanceProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState<string | null>(null);

  const fetchSessions = async () => {
    if (!user) return;
    const { data: sessionsData, error } = await supabase
      .from("attendance_sessions")
      .select("*")
      .eq("course_id", courseId)
      .order("session_date", { ascending: false });

    if (error) { console.error(error); setLoading(false); return; }

    // Get student's attendance records
    const sessionIds = (sessionsData || []).map((s: any) => s.id);
    let markedMap = new Map<string, string>();
    if (sessionIds.length > 0) {
      const { data: records } = await supabase
        .from("attendance_records")
        .select("session_id, marked_at")
        .eq("student_id", user.id)
        .in("session_id", sessionIds);
      (records || []).forEach((r: any) => markedMap.set(r.session_id, r.marked_at));
    }

    setSessions(
      (sessionsData || []).map((s: any) => ({
        ...s,
        marked: markedMap.has(s.id),
        marked_at: markedMap.get(s.id),
      }))
    );
    setLoading(false);
  };

  useEffect(() => { fetchSessions(); }, [user, courseId]);

  const handleMarkAttendance = async (sessionId: string) => {
    if (!user) return;
    setMarking(sessionId);
    try {
      const { error } = await supabase.from("attendance_records").insert({
        session_id: sessionId,
        student_id: user.id,
      });
      if (error) {
        if (error.code === "23505") {
          toast({ title: "Already marked", description: "You've already marked attendance for this session." });
        } else throw error;
      } else {
        toast({ title: "Attendance marked! ✅", description: "Your attendance has been recorded." });
      }
      fetchSessions();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally { setMarking(null); }
  };

  const isToday = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateStr === today;
  };

  if (loading) return <div className="text-center py-8 text-muted-foreground">Loading sessions...</div>;

  const attended = sessions.filter(s => s.marked).length;
  const total = sessions.length;
  const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Calendar className="w-5 h-5" />Attendance</CardTitle>
        <CardDescription>
          {total > 0 ? `${attended}/${total} sessions attended (${percentage}%)` : "No sessions available yet"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No attendance sessions created yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div key={session.id} className={`p-4 rounded-lg border transition-colors ${session.marked ? 'border-success/30 bg-success/5' : isToday(session.session_date) ? 'border-warning/30 bg-warning/5' : 'border-border'}`}>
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
                  {session.marked ? (
                    <Badge variant="default" className="gap-1 bg-success text-success-foreground">
                      <Check className="w-3 h-3" />Present
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant={isToday(session.session_date) ? "default" : "outline"}
                      disabled={marking === session.id}
                      onClick={() => handleMarkAttendance(session.id)}
                    >
                      {marking === session.id ? "Marking..." : "Mark Present"}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
