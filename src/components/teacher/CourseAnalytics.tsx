import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import { TrendingUp, Users, Trophy, Target, BookOpen, Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LevelType } from "@/lib/supabase-helpers";

interface CourseAnalyticsProps {
  courseId: string;
}

interface AnalyticsData {
  totalStudents: number;
  levelDistribution: { name: string; value: number; color: string }[];
  avgProgress: number;
  avgQuizScore: number;
  assignmentStats: { submitted: number; graded: number; pending: number };
  quizPerformance: { name: string; score: number }[];
  streakDistribution: { range: string; count: number }[];
  topPerformers: { name: string; points: number; streak: number }[];
}

const LEVEL_COLORS = {
  beginner: "hsl(var(--success))",
  intermediate: "hsl(var(--warning))",
  advanced: "hsl(var(--destructive))",
  pending: "hsl(var(--muted))",
};

export const CourseAnalytics = ({ courseId }: CourseAnalyticsProps) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [courseId]);

  const fetchAnalytics = async () => {
    try {
      // Get enrollments
      const { data: enrollments } = await supabase
        .from("course_enrollments")
        .select("*")
        .eq("course_id", courseId);

      const studentIds = (enrollments || []).map((e) => e.student_id);

      // Get student profiles
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, total_points, current_streak")
        .in("user_id", studentIds);

      // Level distribution
      const levelCounts = { beginner: 0, intermediate: 0, advanced: 0, pending: 0 };
      let totalProgress = 0;

      (enrollments || []).forEach((e) => {
        if (!e.entry_test_completed) {
          levelCounts.pending++;
        } else if (e.assigned_level) {
          levelCounts[e.assigned_level as LevelType]++;
        }
        totalProgress += e.progress_percentage || 0;
      });

      const levelDistribution = [
        { name: "Beginner", value: levelCounts.beginner, color: LEVEL_COLORS.beginner },
        { name: "Intermediate", value: levelCounts.intermediate, color: LEVEL_COLORS.intermediate },
        { name: "Advanced", value: levelCounts.advanced, color: LEVEL_COLORS.advanced },
        { name: "Pending", value: levelCounts.pending, color: LEVEL_COLORS.pending },
      ].filter((d) => d.value > 0);

      // Get quiz attempts
      const { data: quizzes } = await supabase
        .from("quizzes")
        .select("id, title")
        .eq("course_id", courseId);

      const quizPerformance: { name: string; score: number }[] = [];
      let totalQuizScore = 0;
      let quizAttemptCount = 0;

      for (const quiz of quizzes || []) {
        const { data: attempts } = await supabase
          .from("quiz_attempts")
          .select("score")
          .eq("quiz_id", quiz.id);

        if (attempts && attempts.length > 0) {
          const avgScore = Math.round(
            attempts.reduce((acc, a) => acc + (a.score || 0), 0) / attempts.length
          );
          quizPerformance.push({ name: quiz.title.slice(0, 15), score: avgScore });
          totalQuizScore += avgScore;
          quizAttemptCount++;
        }
      }

      // Get assignment stats
      const { data: assignments } = await supabase
        .from("assignments")
        .select("id")
        .eq("course_id", courseId);

      let submitted = 0;
      let graded = 0;

      for (const assignment of assignments || []) {
        const { count: submittedCount } = await supabase
          .from("assignment_submissions")
          .select("*", { count: "exact", head: true })
          .eq("assignment_id", assignment.id);

        const { count: gradedCount } = await supabase
          .from("assignment_submissions")
          .select("*", { count: "exact", head: true })
          .eq("assignment_id", assignment.id)
          .not("grade", "is", null);

        submitted += submittedCount || 0;
        graded += gradedCount || 0;
      }

      // Streak distribution
      const streakRanges = { "0": 0, "1-3": 0, "4-7": 0, "8-14": 0, "15+": 0 };
      (profiles || []).forEach((p) => {
        const streak = p.current_streak || 0;
        if (streak === 0) streakRanges["0"]++;
        else if (streak <= 3) streakRanges["1-3"]++;
        else if (streak <= 7) streakRanges["4-7"]++;
        else if (streak <= 14) streakRanges["8-14"]++;
        else streakRanges["15+"]++;
      });

      const streakDistribution = Object.entries(streakRanges).map(([range, count]) => ({
        range,
        count,
      }));

      // Top performers
      const topPerformers = (profiles || [])
        .sort((a, b) => (b.total_points || 0) - (a.total_points || 0))
        .slice(0, 5)
        .map((p) => ({
          name: p.full_name,
          points: p.total_points || 0,
          streak: p.current_streak || 0,
        }));

      setData({
        totalStudents: enrollments?.length || 0,
        levelDistribution,
        avgProgress: enrollments?.length ? Math.round(totalProgress / enrollments.length) : 0,
        avgQuizScore: quizAttemptCount > 0 ? Math.round(totalQuizScore / quizAttemptCount) : 0,
        assignmentStats: { submitted, graded, pending: submitted - graded },
        quizPerformance,
        streakDistribution,
        topPerformers,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  if (!data) {
    return <div className="text-center py-8">Failed to load analytics</div>;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.totalStudents}</div>
                <div className="text-xs text-muted-foreground">Total Students</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-success" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.avgProgress}%</div>
                <div className="text-xs text-muted-foreground">Avg Progress</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-warning" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.avgQuizScore}%</div>
                <div className="text-xs text-muted-foreground">Avg Quiz Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-accent" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.assignmentStats.graded}</div>
                <div className="text-xs text-muted-foreground">Graded Work</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Level Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Level Distribution</CardTitle>
            <CardDescription>Students by assigned level</CardDescription>
          </CardHeader>
          <CardContent>
            {data.levelDistribution.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.levelDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {data.levelDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No data available</p>
            )}
          </CardContent>
        </Card>

        {/* Quiz Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quiz Performance</CardTitle>
            <CardDescription>Average scores by quiz</CardDescription>
          </CardHeader>
          <CardContent>
            {data.quizPerformance.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.quizPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No quiz data yet</p>
            )}
          </CardContent>
        </Card>

        {/* Streak Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Flame className="w-4 h-4 text-warning" />
              Streak Distribution
            </CardTitle>
            <CardDescription>Learning consistency across students</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.streakDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-success" />
              Top Performers
            </CardTitle>
            <CardDescription>Students with highest points</CardDescription>
          </CardHeader>
          <CardContent>
            {data.topPerformers.length > 0 ? (
              <div className="space-y-4">
                {data.topPerformers.map((performer, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{performer.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{performer.points} pts</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Flame className="w-3 h-3 text-warning" />
                          {performer.streak}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <Progress 
                        value={Math.min((performer.points / (data.topPerformers[0]?.points || 1)) * 100, 100)} 
                        className="w-20 h-2" 
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assignment Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assignment Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-2xl font-bold">{data.assignmentStats.submitted}</div>
              <div className="text-sm text-muted-foreground">Total Submitted</div>
            </div>
            <div className="p-4 rounded-lg bg-success/10">
              <div className="text-2xl font-bold text-success">{data.assignmentStats.graded}</div>
              <div className="text-sm text-muted-foreground">Graded</div>
            </div>
            <div className="p-4 rounded-lg bg-warning/10">
              <div className="text-2xl font-bold text-warning">{data.assignmentStats.pending}</div>
              <div className="text-sm text-muted-foreground">Pending Review</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
