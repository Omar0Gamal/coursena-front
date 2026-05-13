import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchTeacherCoursesApi } from "@/api/courses";
import { fetchCourseReviewsApi } from "@/api/reviews";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, BookOpen, Clock, PlayCircle } from "lucide-react";
import StarRating from "@/components/common/StarRating";

import { getGradeLabel } from "../lib/utils";

export default function TeacherCatalogPage() {
  const { teacherId } = useParams();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        setLoading(true);
        const data = await fetchTeacherCoursesApi(teacherId);
        
        // Normalize course data and fetch ratings
        const normalizedCourses = await Promise.all((data || []).map(async (c) => {
          const videoUrl = c.videoUrl || c.VideoUrl;
          
          let thumbnail = c.thumbnailUrl || c.ThumbnailUrl;
          if (!thumbnail && videoUrl) {
            try {
              if (videoUrl.includes("youtu.be/")) {
                const id = videoUrl.split("youtu.be/")[1].split(/[?#]/)[0];
                thumbnail = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
              } else {
                const urlObj = new URL(videoUrl);
                const id = urlObj.searchParams.get("v");
                if (id) thumbnail = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
              }
            } catch (e) {}
          }

          let gradeLabel = c.gradeID || c.GradeID || c.gradeId;
          if (typeof gradeLabel === "number") {
            gradeLabel = getGradeLabel(gradeLabel);
          }

          const courseId = c.id || c.Id;
          let averageRating = 0;
          try {
            const reviews = await fetchCourseReviewsApi(courseId);
            if (reviews && reviews.length > 0) {
              const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
              averageRating = sum / reviews.length;
            }
          } catch (e) {
            console.warn(`Failed to fetch reviews for course ${courseId}`, e);
          }

          return {
            ...c,
            id: courseId,
            title: c.title || c.Title,
            description: c.description || c.Description,
            priceEGP: c.price || c.Price || c.priceEGP || 0,
            grade: gradeLabel,
            thumbnailUrl: thumbnail,
            duration: c.duration || c.Duration || "Self-paced",
            lessonCount: c.lessonCount || c.LessonCount || 1,
            averageRating
          };
        }));
        setCourses(normalizedCourses);
      } catch (error) {
        console.error("Error loading teacher catalog:", error);
      } finally {
        setLoading(false);
      }
    };
    loadCatalog();
  }, [teacherId]);

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Teacher Profile Header */}
      <div className="flex flex-col md:flex-row items-center gap-6 pb-8 border-b">
        <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <GraduationCap className="h-12 w-12" />
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold tracking-tight">Teacher's Catalog</h1>
          <p className="text-muted-foreground max-w-lg">
            Browse all available courses from this teacher. Use a voucher code to unlock your learning path.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Available Courses</h2>
          <Badge variant="secondary">{courses.length} Courses</Badge>
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground font-medium">No courses are currently available in this catalog.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id} className="overflow-hidden flex flex-col hover:shadow-lg transition-shadow border-2 hover:border-primary/20">
                <div className="aspect-video bg-muted relative">
                  <img 
                    src={course.thumbnailUrl || "/api/placeholder/400/225"} 
                    alt={course.title} 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-primary text-primary-foreground font-bold">
                      {course.priceEGP} EGP
                    </Badge>
                  </div>
                </div>
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                      Grade {course.grade}
                    </Badge>
                    <StarRating rating={course.averageRating} />
                  </div>
                  <CardTitle className="line-clamp-1">{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2 h-10">
                    {course.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto pt-0">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-6">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{course.duration || "Self-paced"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <PlayCircle className="h-3 w-3" />
                      <span>{course.lessonCount || 0} Lessons</span>
                    </div>
                  </div>
                  <Link to={`/courses/${course.id}`} className="w-full">
                    <Button className="w-full rounded-xl">View Course Details</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
