import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { fetchTeacherCoursesApi, createTeacherCourseApi, generateCodesApi, updateTeacherCourseApi, deleteTeacherCourseApi, fetchTeacherCourseDetailsApi, fetchActiveCodesApi } from "@/api/teacher";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  PlusCircle, 
  Search, 
  MoreVertical, 
  Edit, 
  Trash, 
  Play, 
  Users,
  Layout,
  Ticket,
  Loader2,
  Copy,
  CheckCircle2,
  HelpCircle
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { getGradeLabel } from "../../lib/utils"
import { fetchCourseEnrollmentsApi } from "@/api/enrollments";

import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

const GRADE_OPTIONS = [
  "First Secondary",
  "Second Secondary",
  "Third Secondary",
  "First Preparatory",
  "Second Preparatory",
  "Third Preparatory"
];

const fromGradeLabel = (label) => {
  switch(label) {
    case "First Secondary": return 1;
    case "Second Secondary": return 2;
    case "Third Secondary": return 3;
    case "First Preparatory": return 4;
    case "Second Preparatory": return 5;
    case "Third Preparatory": return 6;
    default: return label;
  }
};

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isVoucherOpen, setIsVoucherOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isActiveCodesOpen, setIsActiveCodesOpen] = useState(false);
  const [activeCodes, setActiveCodes] = useState([]);
  const [loadingCodes, setLoadingCodes] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState({
    title: "",
    description: "",
    price: "",
    gradeId: "",
    videoUrl: "",
    documentUrl: "",
    assignmentUrl: "",
    durationInDays: 30,
    subjectId: 1
  });
  const [voucherCount, setVoucherCount] = useState(1);
  const [generating, setGenerating] = useState(false);
  
  const [newCourse, setNewCourse] = useState({
    title: "",
    description: "",
    price: "",
    gradeId: "",
    videoUrl: "",
    documentUrl: "",
    assignmentUrl: "",
    durationInDays: 30,
    subjectId: 1
  });

  const handleViewActiveCodes = async (course) => {
    setSelectedCourse(course);
    setIsActiveCodesOpen(true);
    setLoadingCodes(true);
    try {
      const codes = await fetchActiveCodesApi(course.id);
      setActiveCodes(codes || []);
    } catch (err) {
      console.error("Failed to fetch active codes:", err);
      toast.error("Failed to load active codes.");
    } finally {
      setLoadingCodes(false);
    }
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success("Code copied to clipboard!");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      const coursesData = await fetchTeacherCoursesApi();
      if (!coursesData || coursesData.length === 0) {
        setCourses([]);
        return;
      }

      // Normalize course data to ensure consistent field names (handling API case differences)
      const normalizedCourses = coursesData.map(c => {
        let gradeLabel = c.gradeId || c.GradeID || c.gradeID;
        // If it's a number, translate it using getGradeLabel
        if (typeof gradeLabel === "number") {
          gradeLabel = getGradeLabel(gradeLabel);
        }

        return {
          ...c,
          id: c.id || c.Id,
          title: c.title || c.Title,
          description: c.description || c.Description,
          price: c.price || c.Price || c.priceEGP,
          gradeId: gradeLabel,
          videoUrl: c.videoUrl || c.VideoUrl,
          documentUrl: c.documentUrl || c.DocumentUrl || c.pdfUrl || c.PdfUrl,
          assignmentUrl: c.assignmentUrl || c.AssignmentUrl,
          isApproved: c.isApproved ?? c.IsApproved
        };
      });

      const coursesWithStudentCounts = await Promise.all(
        normalizedCourses.map(async (course) => {
          try {
            const enrollments = await fetchCourseEnrollmentsApi(course.id);
            return {
              ...course,
              studentCount: enrollments ? enrollments.length : 0, 
            };
          } catch (err) {
            console.error(`Failed to fetch enrollments for course ${course.id}:`, err);
            return {
              ...course,
              studentCount: 0,
            };
          }
        })
      );
      setCourses(coursesWithStudentCounts);

    } catch (err) {
      console.error("Error loading courses:", err);
      toast.error("Failed to load your courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await createTeacherCourseApi({ 
        ...newCourse, 
        gradeId: fromGradeLabel(newCourse.gradeId),
        price: Number(newCourse.price), 
        durationInDays: Number(newCourse.durationInDays),
        subjectId: Number(newCourse.subjectId),
        content: "Course content" // Providing a default if still required by API but hidden from UI
      });
      toast.success("Course created successfully!");
      setIsCreateOpen(false);
      setNewCourse({ 
        title: "", 
        description: "", 
        price: "", 
        gradeId: "", 
        videoUrl: "", 
        documentUrl: "", 
        assignmentUrl: "",
        durationInDays: 30,
        subjectId: 1
      });
      loadCourses();
    } catch (err) {
      console.error("Failed to create course:", err);
      toast.error("Failed to create course.");
    }
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    try {
      await updateTeacherCourseApi(editingCourse.id, {
        ...editingCourse,
        gradeId: fromGradeLabel(editingCourse.gradeId),
        price: Number(editingCourse.price),
        durationInDays: Number(editingCourse.durationInDays),
        subjectId: Number(editingCourse.subjectId),
        content: editingCourse.content || "Course content"
      });
      toast.success("Course updated successfully!");
      setIsEditOpen(false);
      loadCourses();
    } catch (err) {
      console.error("Failed to update course:", err);
      toast.error("Failed to update course.");
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      await deleteTeacherCourseApi(id);
      toast.success("Course deleted successfully!");
      loadCourses();
    } catch (err) {
      console.error("Failed to delete course:", err);
      toast.error("Failed to delete course.");
    }
  };

  const handleGenerateVouchers = async (e) => {
    e.preventDefault();
    if (!selectedCourse) return;
    
    setGenerating(true);
    try {
      await generateCodesApi({ courseId: Number(selectedCourse.id), count: Number(voucherCount) });
      toast.success(`Successfully generated ${voucherCount} vouchers for ${selectedCourse.title}!`);
      setIsVoucherOpen(false);
    } catch (err) {
      console.error("Failed to generate vouchers:", err);
      toast.error("Failed to generate vouchers.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Manage Courses</h1>
        
        {/* Create Course Dialog */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create New Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleCreateCourse}>
              <DialogHeader>
                <DialogTitle>Create Course</DialogTitle>
                <DialogDescription>
                  Fill in the details to create a new course for your students.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Course Title</Label>
                  <Input 
                    id="title" 
                    placeholder="e.g. Newton's Laws of Motion" 
                    required 
                    value={newCourse.title}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (EGP)</Label>
                    <Input 
                      id="price" 
                      type="number" 
                      placeholder="150" 
                      required 
                      value={newCourse.price}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="grade">Grade Level</Label>
                    <Select 
                      value={newCourse.gradeId} 
                      onValueChange={(value) => setNewCourse(prev => ({ ...prev, gradeId: value }))}
                    >
                      <SelectTrigger id="grade">
                        <SelectValue placeholder="Select Grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_OPTIONS.map(option => (
                          <SelectItem key={option} value={option}>{option}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Course Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Provide a detailed overview of the course content" 
                    required 
                    className="min-h-[100px]"
                    value={newCourse.description}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="videoUrl">Video URL (YouTube)</Label>
                  <Input 
                    id="videoUrl" 
                    placeholder="https://www.youtube.com/watch?v=..." 
                    required 
                    value={newCourse.videoUrl}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, videoUrl: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="documentUrl">PDF Material URL</Label>
                    <Input 
                      id="documentUrl" 
                      placeholder="Link to PDF" 
                      value={newCourse.documentUrl}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, documentUrl: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="assignmentUrl">Assignment URL</Label>
                    <Input 
                      id="assignmentUrl" 
                      placeholder="Link to Assignment" 
                      value={newCourse.assignmentUrl}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, assignmentUrl: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button type="submit">Create Course</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 max-w-sm mb-6">
        <Search className="h-4 w-4 text-muted-foreground ml-3 absolute" />
        <Input placeholder="Search courses..." className="pl-9" />
      </div>

      {/* Edit Course Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleUpdateCourse}>
            <DialogHeader>
              <DialogTitle>Edit Course Details</DialogTitle>
              <DialogDescription>
                Update the information for your course.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Course Title</Label>
                <Input 
                  id="edit-title" 
                  required 
                  value={editingCourse.title}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-price">Price (EGP)</Label>
                  <Input 
                    id="edit-price" 
                    type="number" 
                    required 
                    value={editingCourse.price}
                    onChange={(e) => setEditingCourse(prev => ({ ...prev, price: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-grade">Grade Level</Label>
                  <Select 
                    value={editingCourse.gradeId} 
                    onValueChange={(value) => setEditingCourse(prev => ({ ...prev, gradeId: value }))}
                  >
                    <SelectTrigger id="edit-grade">
                      <SelectValue placeholder="Select Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADE_OPTIONS.map(option => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Course Description</Label>
                <Textarea 
                  id="edit-description" 
                  required 
                  className="min-h-[100px]"
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-videoUrl">Video URL (YouTube)</Label>
                <Input 
                  id="edit-videoUrl" 
                  required 
                  value={editingCourse.videoUrl}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, videoUrl: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-documentUrl">PDF Material URL</Label>
                  <Input 
                    id="edit-documentUrl" 
                    value={editingCourse.documentUrl}
                    onChange={(e) => setEditingCourse(prev => ({ ...prev, documentUrl: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-assignmentUrl">Assignment URL</Label>
                  <Input 
                    id="edit-assignmentUrl" 
                    value={editingCourse.assignmentUrl}
                    onChange={(e) => setEditingCourse(prev => ({ ...prev, assignmentUrl: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Voucher Generation Dialog */}
      <Dialog open={isVoucherOpen} onOpenChange={setIsVoucherOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleGenerateVouchers}>
            <DialogHeader>
              <DialogTitle>Generate Vouchers</DialogTitle>
              <DialogDescription>
                Create new enrollment codes for <strong>{selectedCourse?.title}</strong>.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="voucherCount">Number of Vouchers</Label>
                <Input 
                  id="voucherCount" 
                  type="number" 
                  min="1"
                  max="100"
                  required 
                  value={voucherCount}
                  onChange={(e) => setVoucherCount(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsVoucherOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={generating}>
                {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Active Codes Dialog */}
      <Dialog open={isActiveCodesOpen} onOpenChange={setIsActiveCodesOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Active Enrollment Codes</DialogTitle>
            <DialogDescription>
              Available codes for <strong>{selectedCourse?.title}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[300px] overflow-y-auto">
            {loadingCodes ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : activeCodes.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No active codes found. Generate some first!</p>
            ) : (
              <div className="space-y-2">
                {activeCodes.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg border">
                    <code className="font-mono font-bold text-lg">{item.code || item}</code>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(item.code || item)}
                    >
                      {copiedCode === (item.code || item) ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsActiveCodesOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : courses.length === 0 ? (
        <Card className="border-dashed py-12 text-center">
          <CardContent className="flex flex-col items-center">
            <Layout className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
            <h3 className="text-lg font-semibold">No courses yet</h3>
            <p className="text-muted-foreground mb-6">Start by creating your first course catalog.</p>
            <Button variant="outline" onClick={() => setIsCreateOpen(true)}>Create Course</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (

            <Card key={course.id} className="overflow-hidden flex flex-col">
              <div className="aspect-video bg-muted relative">

                 <img src={`https://img.youtube.com/vi/${new URL(course.videoUrl).searchParams.get("v")}/hqdefault.jpg`} alt={course.title} className="w-full h-full object-cover" />
                 <div className="absolute top-2 left-2">
                    <Badge variant={course.isApproved ? "default" : "secondary"} className="shadow-sm">
                      {course.isApproved ? "Approved" : "Pending"}
                    </Badge>
                 </div>
                 <div className="absolute top-2 right-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full shadow-lg">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => {
                          setSelectedCourse(course);
                          setVoucherCount(1);
                          setIsVoucherOpen(true);
                        }}>
                          <Ticket className="mr-2 h-4 w-4" /> Generate Vouchers
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleViewActiveCodes(course)}>
                          <Ticket className="mr-2 h-4 w-4" /> View Active Codes
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={`/teacher/courses/${course.id}/quizzes`}>
                            <HelpCircle className="mr-2 h-4 w-4" /> Manage Quizzes
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={async () => {
                          try {
                            const fullCourse = await fetchTeacherCourseDetailsApi(course.id);
                            setEditingCourse({
                              id: fullCourse.id || fullCourse.Id,
                              title: fullCourse.title || fullCourse.Title,
                              description: fullCourse.description || fullCourse.Description,
                              price: fullCourse.price || fullCourse.Price || fullCourse.priceEGP,
                              gradeId: fullCourse.gradeId || fullCourse.GradeID || fullCourse.gradeId,
                              videoUrl: fullCourse.videoUrl || fullCourse.VideoUrl || "",
                              documentUrl: fullCourse.documentUrl || fullCourse.DocumentUrl || fullCourse.pdfUrl || fullCourse.PdfUrl || "",
                              assignmentUrl: fullCourse.assignmentUrl || fullCourse.AssignmentUrl || "",
                              content: fullCourse.content || fullCourse.Content || "Main Course Content",
                              durationInDays: fullCourse.durationInDays || fullCourse.DurationInDays || 30,
                              subjectId: fullCourse.subjectId || fullCourse.SubjectId || 1
                            });
                            setIsEditOpen(true);
                          } catch (err) {
                            console.error("Failed to fetch course details:", err);
                            toast.error("Failed to fetch course details.");
                          }
                        }}>
                          <Edit className="mr-2 h-4 w-4" /> Edit Details
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteCourse(course.id)}>
                          <Trash className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                 </div>
              </div>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg line-clamp-1">{course.title}</CardTitle>
                </div>
                <div className="flex gap-2">
                   <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded uppercase">
                     Grade {getGradeLabel(course.gradeId) || course.gradeName}
                   </span>
                   <span className="text-[10px] font-bold bg-secondary text-secondary-foreground px-2 py-0.5 rounded uppercase">
                     {course.price || 0} EGP
                   </span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4 pt-2">
                 <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                       <Users className="h-3 w-3" />
                       <span>{course.studentCount || 0} Students</span>
                    </div>
                 </div>
                 <div className="flex flex-wrap gap-2">
                    <Button variant="outline" className="flex-1 text-[10px] h-8 px-2" asChild>
                      <Link to={`/teacher/courses/${course.id}/grades`}>Grades</Link>
                    </Button>
                    <Button variant="outline" className="flex-1 text-[10px] h-8 px-2" asChild>
                      <Link to={`/teacher/courses/${course.id}/quizzes`}>Quizzes</Link>
                    </Button>
                    <Button className="flex-1 text-[10px] h-8 px-2" asChild>
                       <Link to={`/courses/${course.id}`}>Content</Link>
                    </Button>
                 </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
