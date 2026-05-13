import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchLessonDetailsApi } from "@/api/lessons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChevronLeft, 
  ChevronRight, 
  PlayCircle, 
  FileText, 
  HelpCircle,
  Video
} from "lucide-react";
import { Link } from "react-router-dom";

export default function LessonPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLessonData = async () => {
      try {
        setLoading(true);
        const data = await fetchLessonDetailsApi(lessonId);
        setLesson(data);
      } catch (error) {
        console.error("Error loading lesson:", error);
      } finally {
        setLoading(false);
      }
    };

    loadLessonData();
  }, [lessonId]);

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Top Navigation */}
      <div className="border-b bg-card px-6 py-4 flex items-center justify-between sticky top-16 z-40">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Course
        </Button>
        <div className="text-center hidden md:block">
          <h2 className="font-semibold">{lesson.title}</h2>
          <p className="text-xs text-muted-foreground">Module 1 • Lesson {lesson.order || 1}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={!lesson.prevLessonId} onClick={() => navigate(`/lessons/${lesson.prevLessonId}`)}>
            Previous
          </Button>
          <Button size="sm" disabled={!lesson.nextLessonId} onClick={() => navigate(`/lessons/${lesson.nextLessonId}`)}>
            Next
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="container mx-auto p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player Placeholder */}
            <div className="aspect-video bg-black rounded-xl overflow-hidden relative group border-4 border-muted">
              {lesson.videoUrl ? (
                <div className="absolute inset-0 flex items-center justify-center">
                   {/* In a real app, use a video component here */}
                   <Video className="h-20 w-20 text-white opacity-20" />
                   <p className="text-white font-medium absolute mt-24">Video Player Placeholder</p>
                   <p className="text-white/50 text-xs absolute mt-32">{lesson.videoUrl}</p>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-muted/50">
                  <PlayCircle className="h-16 w-16 mb-4 opacity-20" />
                  <p>No video available for this lesson.</p>
                </div>
              )}
            </div>

            <Tabs defaultValue="content" className="w-full">
              <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 space-x-6">
                <TabsTrigger 
                  value="content" 
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-3"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Lesson Content
                </TabsTrigger>
                <TabsTrigger 
                  value="resources" 
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-3"
                >
                  <HelpCircle className="mr-2 h-4 w-4" />
                  Discussion
                </TabsTrigger>
              </TabsList>
              <TabsContent value="content" className="pt-6 prose prose-slate max-w-none">
                <div dangerouslySetInnerHTML={{ __html: lesson.content || "<p>No written content available for this lesson.</p>" }} />
              </TabsContent>
              <TabsContent value="resources" className="pt-6 text-center py-12 text-muted-foreground">
                <p>Discussion forum is coming soon.</p>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            {lesson.quizId && (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-primary" />
                    Knowledge Check
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Test your understanding of this lesson with a quick quiz.
                  </p>
                  <Link to={`/quizzes/${lesson.quizId}`}>
                    <Button className="w-full">
                      Take Quiz
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Lesson Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: lesson.isCompleted ? "100%" : "0%" }} />
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {lesson.isCompleted ? "Completed" : "In Progress"}
                </p>
                {!lesson.isCompleted && (
                  <Button variant="outline" size="sm" className="w-full mt-4 h-8 text-xs">
                    Mark as Completed
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
