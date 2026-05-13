import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { fetchMyStudentsApi, fetchTeacherDashboardApi, fetchInviteCodeApi } from "@/api/teacher";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { 
  Users, 
  BookOpen, 
  PlusCircle, 
  TrendingUp, 
  ArrowUpRight,
  ClipboardList,
  Calendar,
  Loader2
} from "lucide-react";
import { Link } from "react-router-dom";
import { getGradeLabel } from "../../lib/utils";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [studentsData, statsData, inviteData] = await Promise.all([
        fetchMyStudentsApi().catch(() => []),
        fetchTeacherDashboardApi().catch(() => null),
        fetchInviteCodeApi().catch(() => ({ inviteCode: user?.inviteCode || "" }))
      ]);
      setStudents(studentsData || []);
      setDashboardStats(statsData);
      setInviteCode(inviteData?.inviteCode || user?.inviteCode || "No code");
    } catch (err) {
      console.error("Error loading teacher data:", err);
      toast.error("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = [
    { label: "Total Students", value: dashboardStats?.totalStudents || students.length || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Active Courses", value: dashboardStats?.activeCourses || 0, icon: BookOpen, color: "text-green-600", bg: "bg-green-100" },
    { label: "Vouchers Used", value: dashboardStats?.usedCodes || 0, icon: ClipboardList, color: "text-purple-600", bg: "bg-purple-100" },
    { label: "Monthly Revenue", value: `${dashboardStats?.monthlyRevenue || 0} EGP`, icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-100" },
  ];

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teacher Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.fullName || user?.name}. Here's what's happening today.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/teacher/courses">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Course / Vouchers
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
              <div className={`${stat.bg} p-2 rounded-lg`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Students</CardTitle>
            <CardDescription>Recently joined students via your invite code.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : students.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">No students registered yet.</p>
            ) : (
              <div className="space-y-4">
                {students.slice(0, 5).map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {student.fullName?.charAt(0) || student.name?.charAt(0) || "S"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{student.fullName || student.name || "Unknown Student"}</p>
                        <p className="text-xs text-muted-foreground">Grade {getGradeLabel(student.gradeID) || "N/A"} • {student.email || "No Email"}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                       <Link to={`/teacher/students/${student.id}`}>View Profile</Link>
                    </Button>
                  </div>
                ))}
                {students.length > 5 && (
                  <Button variant="link" className="w-full text-sm" asChild>
                    <Link to="/teacher/students">View All Students</Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Your Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase">Your Invite Code</p>
              <div className="flex items-center justify-between p-3 rounded-md bg-muted font-mono font-bold tracking-wider text-primary">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : inviteCode}
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                   navigator.clipboard.writeText(inviteCode);
                   toast.success("Code copied!");
                }} disabled={loading || !inviteCode}>
                  <ClipboardList className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground">Give this code to your students for registration.</p>
            </div>
            
            <div className="pt-4 border-t space-y-4">
               <h4 className="text-sm font-semibold">Quick Actions</h4>
               <div className="grid grid-cols-1 gap-2">
                  <Button variant="outline" size="sm" className="justify-start" asChild>
                    <Link to="/teacher/courses">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Manage Courses & Vouchers
                    </Link>
                  </Button>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
