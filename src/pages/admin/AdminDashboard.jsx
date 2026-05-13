import { useState, useEffect, useCallback } from "react";
import { fetchAdminStatsApi } from "@/api/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  ShieldCheck, 
  BookOpen, 
  AlertTriangle,
  ArrowRight,
  Loader2
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAdminStatsApi();
      setStats(data);
    } catch (err) {
      console.error("Failed to load admin stats:", err);
      toast.error("Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const statCards = [
    { 
      label: "Total Users", 
      value: stats?.totalUsers || 0, 
      icon: Users, 
      color: "text-blue-600" 
    },
    { 
      label: "Active Teachers", 
      value: stats?.totalTeachers || 0, 
      icon: ShieldCheck, 
      color: "text-green-600" 
    },
    { 
      label: "Total Courses", 
      value: stats?.totalCourses || 0, 
      icon: BookOpen, 
      color: "text-purple-600" 
    },
    { 
      label: "Pending Approvals", 
      value: (stats?.pendingTeachers || 0) + (stats?.pendingCourses || 0), 
      icon: AlertTriangle, 
      color: "text-orange-600" 
    },
  ];

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Control Panel</h1>
          <p className="text-muted-foreground">Global system overview and user management.</p>
        </div>
        {loading && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? "..." : stat.value.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Management Links</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
            <Link to="/admin/users">
              <Button variant="outline" className="w-full justify-between h-14 text-lg">
                <div className="flex items-center">
                  <Users className="mr-3 h-5 w-5 text-primary" />
                  Manage All Users
                </div>
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/admin/approvals">
              <Button variant="outline" className="w-full justify-between h-14 text-lg">
                <div className="flex items-center">
                  <ShieldCheck className="mr-3 h-5 w-5 text-green-600" />
                  Teacher & Course Approvals
                </div>
                <div className="flex items-center gap-2">
                  {!loading && (stats?.pendingTeachers > 0 || stats?.pendingCourses > 0) && (
                    <span className="bg-orange-100 text-orange-600 text-xs px-2 py-1 rounded-full font-bold">
                      {(stats?.pendingTeachers || 0) + (stats?.pendingCourses || 0)} Pending
                    </span>
                  )}
                  <ArrowRight className="h-5 w-5" />
                </div>
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Announcements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg border bg-muted/50 border-primary/10">
               <p className="text-sm font-semibold">Scheduled Maintenance</p>
               <p className="text-xs text-muted-foreground mt-1">Tomorrow at 3:00 AM UTC. Estimated downtime: 1 hour.</p>
            </div>
            <div className="p-4 rounded-lg border bg-muted/50">
               <p className="text-sm font-semibold">New Feature Release</p>
               <p className="text-xs text-muted-foreground mt-1">Quiz analytics are now available for all teachers.</p>
            </div>
            <Button variant="ghost" className="w-full">Create Announcement</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
