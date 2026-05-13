import { useState, useEffect, useCallback } from "react";
import { 
  fetchPendingTeachersApi, 
  approveTeacherApi, 
  rejectTeacherApi,
  fetchAdminCoursesApi,
  approveCourseApi,
  rejectCourseApi
} from "@/api/admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Check, X, ShieldAlert, Loader2, BookOpen, UserCheck } from "lucide-react";

export default function PendingApprovals() {
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [pendingCourses, setPendingCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadPending = useCallback(async () => {
    try {
      setLoading(true);
      const [teachers, courses] = await Promise.all([
        fetchPendingTeachersApi(),
        fetchAdminCoursesApi()
      ]);
      setPendingTeachers(teachers);
      // Assume courses returned from /admin/courses need approval or filter them if needed
      setPendingCourses(courses.filter(c => !c.isApproved)); 
    } catch (err) {
      console.error("Error loading pending approvals:", err);
      toast.error("Failed to load pending approvals.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const handleApproveTeacher = async (id) => {
    setProcessingId(id);
    try {
      await approveTeacherApi(id);
      toast.success("Teacher approved successfully!");
      loadPending();
    } catch (err) {
      console.error("Failed to approve teacher:", err);
      toast.error("Failed to approve teacher.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectTeacher = async (id) => {
    setProcessingId(id);
    try {
      await rejectTeacherApi(id);
      toast.success("Teacher application rejected.");
      loadPending();
    } catch (err) {
      console.error("Failed to reject teacher:", err);
      toast.error("Failed to reject teacher.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleApproveCourse = async (id) => {
    setProcessingId(id);
    try {
      await approveCourseApi(id);
      toast.success("Course approved successfully!");
      loadPending();
    } catch (err) {
      console.error("Failed to approve course:", err);
      toast.error("Failed to approve course.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectCourse = async (id) => {
    setProcessingId(id);
    try {
      await rejectCourseApi(id);
      toast.success("Course rejected.");
      loadPending();
    } catch (err) {
      console.error("Failed to reject course:", err);
      toast.error("Failed to reject course.");
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (dateString) => {
    const date = dateString ? new Date(dateString) : new Date();
    return date.toLocaleDateString();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pending Approvals</h1>
          <p className="text-muted-foreground">Review and approve new teacher registrations and courses.</p>
        </div>
      </div>

      <Tabs defaultValue="teachers" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="teachers" className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            Teachers ({pendingTeachers.length})
          </TabsTrigger>
          <TabsTrigger value="courses" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Courses ({pendingCourses.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teachers" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Teacher Applications</CardTitle>
              <CardDescription>Teachers must be approved before they can create courses.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Teacher Details</TableHead>
                    <TableHead>Subject/Category</TableHead>
                    <TableHead>Registration Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10">Checking for applications...</TableCell>
                    </TableRow>
                  ) : pendingTeachers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-20">
                        <div className="flex flex-col items-center text-muted-foreground">
                          <Check className="h-10 w-10 text-green-500 mb-2 opacity-20" />
                          <p>All caught up! No pending teachers.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pendingTeachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell>
                          <div>
                            <p className="font-semibold">{teacher.name || "Unknown Teacher"}</p>
                            <p className="text-xs text-muted-foreground">{teacher.email || "No Email"}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{teacher.subject || "N/A"}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatDate(teacher.createdAt)}
                        </TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => handleRejectTeacher(teacher.id)}
                            disabled={processingId === teacher.id}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => handleApproveTeacher(teacher.id)}
                            disabled={processingId === teacher.id}
                          >
                            {processingId === teacher.id ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Check className="h-4 w-4 mr-1" />}
                            Approve
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courses" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Submissions</CardTitle>
              <CardDescription>Review and approve new courses before they go public.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course Details</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Submission Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10">Checking for courses...</TableCell>
                    </TableRow>
                  ) : pendingCourses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-20">
                        <div className="flex flex-col items-center text-muted-foreground">
                          <Check className="h-10 w-10 text-green-500 mb-2 opacity-20" />
                          <p>All caught up! No pending courses.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pendingCourses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell>
                          <div>
                            <p className="font-semibold">{course.title}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1">{course.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{course.teacherName || "Unknown"}</p>
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatDate(course.createdAt)}
                        </TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => handleRejectCourse(course.id)}
                            disabled={processingId === course.id}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => handleApproveCourse(course.id)}
                            disabled={processingId === course.id}
                          >
                            {processingId === course.id ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Check className="h-4 w-4 mr-1" />}
                            Approve
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
