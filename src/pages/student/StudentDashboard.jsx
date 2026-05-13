import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { fetchTeacherCoursesApi } from "@/api/courses";
import { fetchMyEnrollmentsApi } from "@/api/enrollments";
import { fetchMyTeacherApi } from "@/api/users";
import { fetchCourseReviewsApi } from "@/api/reviews";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, PlayCircle, Trophy, Clock, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import StarRating from "@/components/common/StarRating";

import { getGradeLabel } from "../../lib/utils";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("my-courses");
  const [ratings, setRatings] = useState({});

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch teacher and enrollments first
        const [myEnrollments, teacherProfile] = await Promise.all([
          fetchMyEnrollmentsApi(),
          fetchMyTeacherApi().catch(err => {
            console.error("Error fetching teacher profile:", err);
            return null;
          })
        ]);
        
        setTeacher(teacherProfile);

        // 2. Fetch catalog using teacher ID if available
        let rawTeacherCourses = [];
        const teacherId = teacherProfile?.id || teacherProfile?.Id;
        
        if (teacherId) {
          try {
            rawTeacherCourses = await fetchTeacherCoursesApi(teacherId);
          } catch (err) {
            console.error("Error fetching teacher catalog:", err);
          }
        }

        const rawEnrollments = Array.isArray(myEnrollments) ? myEnrollments : (myEnrollments?.data || myEnrollments?.courses || []);
        const normalizedEnrollments = rawEnrollments.map(e => {
          const courseData = e.course || e.Course || ( (e.title || e.Title) ? e : null );
          const cId = e.courseId || e.CourseId || (courseData ? (courseData.id || courseData.Id) : null);
          
          return {
            ...e,
            courseId: cId,
            course: courseData ? {
              ...courseData,
              id: courseData.id || courseData.Id,
              title: courseData.title || courseData.Title
            } : null
          };
        });
        setEnrollments(normalizedEnrollments);

        const rawTeacherCoursesData = Array.isArray(rawTeacherCourses) ? rawTeacherCourses : (rawTeacherCourses?.data || rawTeacherCourses?.courses || []);
        const normalizedCourses = rawTeacherCoursesData.map(c => ({
          ...c,
          id: c.id || c.Id,
          title: c.title || c.Title
        }));
        setCourses(normalizedCourses);

        // Fetch ratings for all courses
        const allCourseIds = [
          ...normalizedEnrollments.filter(e => e.courseId).map(e => e.courseId),
          ...normalizedCourses.map(c => c.id)
        ];
        const uniqueIds = [...new Set(allCourseIds)];
        
        const ratingsMap = {};
        await Promise.all(uniqueIds.map(async (id) => {
          try {
            const reviews = await fetchCourseReviewsApi(id);
            if (reviews && reviews.length > 0) {
              const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
              ratingsMap[id] = sum / reviews.length;
            } else {
              ratingsMap[id] = 0;
            }
          } catch (e) {
            ratingsMap[id] = 0;
          }
        }));
        setRatings(ratingsMap);

      } catch (error) {
        console.error("Error loading dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === "Student") {
      loadDashboardData();
    }
  }, [user]);

  const enrolledCourseIds = new Set(enrollments.map(e => e.courseId).filter(id => id !== null && id !== undefined));

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-8">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 flex-1">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.fullName || user?.name}!</h1>
          <p className="text-muted-foreground">Continue your learning journey in {typeof user?.gradeId === 'number' ? getGradeLabel(user.gradeId) : (user?.grade || user?.gradeId)}.</p>
        </div>
        <div className="flex gap-4">
          {teacher && (
            <Card className="px-4 py-2 flex items-center gap-2 bg-primary/5 border-primary/20">
              <GraduationCap className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground font-medium">Teacher</p>
                <p className="text-sm font-bold leading-none">{teacher.name || teacher.fullName}</p>
              </div>
            </Card>
          )}
          <Card className="px-4 py-2 flex items-center gap-2 bg-primary/5 border-primary/20">
            <Trophy className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground font-medium">Courses Unlocked</p>
              <p className="text-lg font-bold leading-none">{enrollments.length}</p>
            </div>
          </Card>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="my-courses">My Courses</TabsTrigger>
          <TabsTrigger value="catalog">Teacher's Catalog</TabsTrigger>
        </TabsList>

        <TabsContent value="my-courses" className="space-y-6">
          {enrollments.length === 0 ? (
            <Card className="border-dashed flex flex-col items-center justify-center p-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <CardTitle>No courses unlocked yet</CardTitle>
              <CardDescription className="max-w-sm mt-2">
                Browse your teacher's catalog and use an access code to unlock your first course.
              </CardDescription>
              <Button variant="outline" className="mt-6" onClick={() => setActiveTab("catalog")}>
                View Catalog
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.filter(e => e.course).map((enrollment) => (
                <CourseCard 
                  key={enrollment.courseId || enrollment.id || Math.random()} 
                  course={enrollment.course} 
                  isEnrolled={true} 
                  progress={enrollment.progress}
                  rating={ratings[enrollment.courseId] || 0}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="catalog" className="space-y-6">
          {courses.length === 0 ? (
            <Card className="border-dashed flex flex-col items-center justify-center p-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <CardTitle>Catalog is empty</CardTitle>
              <CardDescription className="max-w-sm mt-2">
                {teacher ? `${teacher.name || "Your teacher"} hasn't published any courses yet.` : "You're not linked to a teacher correctly."}
              </CardDescription>
              {!teacher && (
                <p className="mt-4 text-sm text-destructive">
                  Missing teacher link. Please contact support.
                </p>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.filter(c => c).map((course) => (
                <CourseCard 
                  key={course.id || course.Id || Math.random()} 
                  course={course} 
                  isEnrolled={enrolledCourseIds.has(course.id || course.Id)} 
                  rating={ratings[course.id || course.Id] || 0}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CourseCard({ course, isEnrolled, progress, rating }) {
  if (!course) return null;

  // Normalize course data
  const normalizedCourse = {
    ...course,
    id: course.id || course.Id,
    title: course.title || course.Title,
    description: course.description || course.Description,
    priceEGP: course.price || course.Price || course.priceEGP || 0,
    thumbnailUrl: course.thumbnailUrl || course.ThumbnailUrl || (course.videoUrl || course.VideoUrl ? `https://img.youtube.com/vi/${getYoutubeId(course.videoUrl || course.VideoUrl)}/hqdefault.jpg` : null),
    lessonCount: course.lessonCount || course.LessonCount || 1
  };

  function getYoutubeId(url) {
    if (!url) return null;
    try {
      if (url.includes("youtu.be/")) {
        return url.split("youtu.be/")[1].split(/[?#]/)[0];
      }
      const urlObj = new URL(url);
      return urlObj.searchParams.get("v");
    } catch (e) {
      return null;
    }
  }

  return (
    <Card className="overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow">
      <div className="aspect-video bg-muted relative">
        {normalizedCourse.thumbnailUrl ? (
          <img src={normalizedCourse.thumbnailUrl} alt={normalizedCourse.title} className="object-cover w-full h-full" />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <BookOpen className="h-12 w-12 opacity-20" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge variant={isEnrolled ? "default" : "secondary"}>
            {isEnrolled ? "Unlocked" : `${normalizedCourse.priceEGP} EGP`}
          </Badge>
        </div>
      </div>
      <CardHeader>
        <div className="flex justify-between items-start mb-1">
          <StarRating rating={rating} />
        </div>
        <CardTitle className="line-clamp-1">{normalizedCourse.title}</CardTitle>
        <CardDescription className="line-clamp-2 h-10">{normalizedCourse.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto pt-0">
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{normalizedCourse.duration || "Self-paced"}</span>
          </div>
          <div className="flex items-center gap-1">
            <PlayCircle className="h-3 w-3" />
            <span>{normalizedCourse.lessonCount || 0} Lessons</span>
          </div>
        </div>
        
        {isEnrolled && progress !== undefined && (
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-[10px] font-medium">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: `${progress}%` }} 
              />
            </div>
          </div>
        )}
        
        <Link to={`/courses/${normalizedCourse.id}`} className="w-full">
          <Button className="w-full" variant={isEnrolled ? "default" : "outline"}>
            {isEnrolled ? "Continue Learning" : "View Details"}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
