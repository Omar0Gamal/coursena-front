import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchCourseDetailsApi, enrollInCourseApi, fetchCoursePreviewApi } from "@/api/courses";
import { fetchCourseReviewsApi, createCourseReviewApi } from "@/api/reviews";
import { fetchTeacherCourseDetailsApi } from "@/api/teacher";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import StarRating from "@/components/common/StarRating";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Lock, 
  Play, 
  CheckCircle2, 
  FileText,
  Loader2,
  Video,
  Download,
  ExternalLink,
  ClipboardCheck,
  Star,
  MessageSquare,
  Clock,
  History
} from "lucide-react";

import { getGradeLabel } from "@/lib/utils";
import { fetchActiveAttemptApi, fetchQuizResultsApi } from "@/api/quizzes";

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  
  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [accessCode, setAccessCode] = useState("");
  const [isEnrolling, setIsEnrolling] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [quizStatuses, setQuizStatuses] = useState({});
  const [allQuizResults, setAllQuizResults] = useState({});
  const [loadingHistory, setLoadingHistory] = useState(false);

  const isTeacher = user?.role === "Teacher";

  const loadQuizStatuses = useCallback(async (quizzes) => {
    if (!quizzes || quizzes.length === 0 || isTeacher || !user) return;
    
    const statuses = {};
    const groupedHistory = {};
    setLoadingHistory(true);

    try {
      const results = await fetchQuizResultsApi(courseId);
      const normalizedResults = Array.isArray(results) ? results : (results?.data && Array.isArray(results.data) ? results.data : []);
      
      normalizedResults.forEach(res => {
        const qId = res.quizId || res.QuizId || res.id || res.Id;
        if (qId) {
          if (!groupedHistory[qId]) groupedHistory[qId] = [];
          groupedHistory[qId].push(res);
        }
      });
      
      setAllQuizResults(groupedHistory);
    } catch (hErr) {
      console.warn(`No history found for course ${courseId}`, hErr);
    }

    for (const quiz of quizzes) {
      try {
        const status = await fetchActiveAttemptApi(quiz.id);
        statuses[quiz.id] = status;
      } catch (err) {
        console.error(`Failed to fetch status for quiz ${quiz.id}`, err);
      }
    }
    
    setQuizStatuses(statuses);
    setLoadingHistory(false);
  }, [courseId, isTeacher, user]);

  const loadCourseData = useCallback(async () => {
    if (authLoading) return;
    
    try {
      setLoading(true);
      let courseData;
      
      if (isTeacher) {
        courseData = await fetchTeacherCourseDetailsApi(courseId);
        setIsEnrolled(true);
      } else if (user) {
        try {
          courseData = await fetchCourseDetailsApi(courseId);
          setIsEnrolled(true);
        } catch (err) {
          if (err.response?.status === 403 || err.response?.status === 404) {
            courseData = await fetchCoursePreviewApi(courseId);
            setIsEnrolled(false);
          } else {
            throw err;
          }
        }
      } else {
        courseData = await fetchCoursePreviewApi(courseId);
        setIsEnrolled(false);
      }

      let gradeLabel = courseData.gradeID || courseData.GradeID || courseData.gradeId;
      if (typeof gradeLabel === "number") {
        gradeLabel = getGradeLabel(gradeLabel);
      }

      const normalizedCourse = {
        ...courseData,
        id: courseData.id || courseData.Id,
        title: courseData.title || courseData.Title,
        description: courseData.description || courseData.Description,
        priceEGP: courseData.price || courseData.Price || courseData.priceEGP || 0,
        grade: gradeLabel,
        videoUrl: courseData.videoUrl || courseData.VideoUrl,
        content: courseData.content || courseData.Content,
        documentUrl: courseData.documentUrl || courseData.DocumentUrl,
        assignmentUrl: courseData.assignmentUrl || courseData.AssignmentUrl,
        quizzes: (courseData.quizzes || courseData.Quizzes || []).map(q => ({
          ...q,
          id: q.id || q.Id,
          title: q.title || q.Title
        }))
      };

      setCourse(normalizedCourse);
      
      if (normalizedCourse.quizzes.length > 0 && !isTeacher && user) {
        loadQuizStatuses(normalizedCourse.quizzes);
      }

      try {
        const reviewData = await fetchCourseReviewsApi(courseId);
        setReviews(reviewData || []);
        if (reviewData && reviewData.length > 0) {
          const sum = reviewData.reduce((acc, r) => acc + (r.rating || 0), 0);
          setAverageRating(sum / reviewData.length);
        }
      } catch (e) {
        console.warn("Failed to load reviews", e);
      }

    } catch (error) {
      console.error("Error loading course details:", error);
      toast.error("Failed to load course details.");
    } finally {
      setLoading(false);
    }
  }, [courseId, isTeacher, user, authLoading, loadQuizStatuses]);

  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
  }, [courseId, isTeacher, user]);

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!accessCode) {
      toast.error("Please enter an access code.");
      return;
    }

    setIsEnrolling(true);
    try {
      await enrollInCourseApi(Number(courseId), accessCode);
      toast.success("Course unlocked successfully!");
      loadCourseData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid access code.");
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error("Please enter a comment.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      await createCourseReviewApi({
        courseId: Number(courseId),
        rating: newRating,
        comment: newComment
      });
      toast.success("Review submitted successfully!");
      setNewComment("");
      setNewRating(5);
      const reviewData = await fetchCourseReviewsApi(courseId);
      setReviews(reviewData || []);
      if (reviewData && reviewData.length > 0) {
        const sum = reviewData.reduce((acc, r) => acc + (r.rating || 0), 0);
        setAverageRating(sum / reviewData.length);
      }
    } catch (error) {
      toast.error("Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const getYoutubeId = (url) => {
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
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mx-auto p-6 text-center py-20">
        <h2 className="text-2xl font-bold">Course not found</h2>
        <p className="text-muted-foreground mt-2">The course you are looking for does not exist or has been removed.</p>
        <Button onClick={() => navigate(-1)} className="mt-6">Go Back</Button>
      </div>
    );
  }

  const youtubeId = getYoutubeId(course.videoUrl);
  const topReviews = reviews.slice(0, 3);

  return (
    <div className="flex-1 bg-background relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 w-1/3 h-[500px] bg-primary/5 -skew-x-12 translate-x-1/4 -z-10 blur-3xl" />
      <div className="absolute top-1/2 left-0 w-64 h-64 bg-accent/5 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto p-6 lg:p-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-10">
            {/* Header Section */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="px-3 py-1 bg-white/50 dark:bg-primary/10 text-primary border-primary/20 rounded-full font-bold uppercase tracking-widest text-[10px]">
                    Grade {course.grade}
                  </Badge>
                  {isTeacher && (
                    <Badge variant="secondary" className="px-3 py-1 rounded-full font-bold uppercase tracking-widest text-[10px]">
                      Teacher Preview
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 bg-muted/30 px-3 py-1 rounded-full">
                  <StarRating rating={averageRating} />
                  <span className="text-xs font-bold text-muted-foreground">({reviews.length} reviews)</span>
                </div>
              </div>
              <h1 className="text-balance leading-tight tracking-tighter">{course.title}</h1>
              <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">{course.description}</p>
            </div>

            {/* Video Section */}
            <div className="aspect-video bg-black rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/10 relative group">
              {isEnrolled ? (
                youtubeId ? (
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${youtubeId}`}
                    title={course.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="h-full flex items-center justify-center text-white bg-muted">
                     <p>No valid video URL provided for this course.</p>
                  </div>
                )
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md text-white p-6 text-center">
                   <div className="h-20 w-20 rounded-3xl bg-white/10 flex items-center justify-center mb-6 border border-white/20">
                    <Lock className="h-10 w-10 text-primary" />
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-2">Unlock Learning</h3>
                   <p className="text-sm text-white/60 mt-2 max-w-xs font-medium">
                      Enter your access code on the right to start watching this premium lesson.
                   </p>
                </div>
              )}
            </div>

            {/* Written Content Section */}
            {isEnrolled && course.content && (
              <div className="prose prose-slate max-w-none bg-card p-8 rounded-[2rem] border shadow-sm">
                <h3 className="text-2xl font-bold mb-6 tracking-tight">Lesson Content</h3>
                <div className="leading-relaxed text-muted-foreground" dangerouslySetInnerHTML={{ __html: course.content }} />
              </div>
            )}

            {/* Materials Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <Card className={`rounded-[2rem] overflow-hidden border-none bg-primary/5 shadow-none ${!isEnrolled && "opacity-50"}`}>
                  <CardHeader className="pb-4">
                     <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <CardTitle className="text-lg font-bold">Study Material</CardTitle>
                     </div>
                  </CardHeader>
                  <CardContent>
                     <Button 
                       className="w-full h-12 rounded-xl shadow-lg shadow-primary/10 font-bold" 
                       disabled={!isEnrolled || !course.documentUrl}
                       onClick={() => window.open(course.documentUrl, '_blank')}
                     >
                        <Download className="mr-2 h-4 w-4" />
                        View PDF Material
                     </Button>
                  </CardContent>
               </Card>

               <Card className={`rounded-[2rem] overflow-hidden border-none bg-accent/5 shadow-none ${!isEnrolled && "opacity-50"}`}>
                  <CardHeader className="pb-4">
                     <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center">
                          <ClipboardCheck className="h-5 w-5 text-accent" />
                        </div>
                        <CardTitle className="text-lg font-bold">Assignment</CardTitle>
                     </div>
                  </CardHeader>
                  <CardContent>
                     <Button 
                       variant="outline"
                       className="w-full h-12 rounded-xl border-accent/20 hover:bg-accent/5 font-bold text-accent" 
                       disabled={!isEnrolled || !course.assignmentUrl}
                       onClick={() => window.open(course.assignmentUrl, '_blank')}
                     >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open Assessment
                     </Button>
                  </CardContent>
               </Card>
            </div>

            {/* Quizzes Section */}
            {course.quizzes.length > 0 && (
              <div className="space-y-6 pt-6">
                 <h3 className="text-3xl font-bold tracking-tight">Assessment Quizzes</h3>
                 <div className="space-y-3">
                    {course.quizzes.map((quiz, index) => {
                      const status = quizStatuses[quiz.id];
                      let statusData = status?.data || status;
                      if (Array.isArray(statusData)) {
                        statusData = statusData[0] || {};
                      }
                      const hasActiveAttempt = !!(statusData?.attemptId || statusData?.Id || statusData?.id);
                      const previousGrade = statusData?.previousGrade ?? statusData?.PreviousGrade ?? statusData?.lastScore ?? statusData?.score ?? statusData?.Score ?? statusData?.grade ?? statusData?.Grade ?? statusData?.lastAttemptScore;
                      const canReattempt = statusData?.canReattempt ?? statusData?.CanReattempt ?? true;
                      const attemptsLeft = statusData?.attemptsLeft ?? statusData?.AttemptsLeft;
                      
                      return (
                        <div
                          key={quiz.id}
                          className="w-full flex items-center justify-between p-6 rounded-3xl border bg-card hover:bg-muted/30 transition-all group"
                        >
                          <div className="flex items-center gap-5">
                             <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center font-bold text-lg text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                               {index + 1}
                             </div>
                             <div className="text-left">
                                <p className="font-bold text-lg leading-none">
                                  {quiz.title}
                                </p>
                                <div className="flex flex-wrap gap-x-2 gap-y-1 mt-2">
                                  {previousGrade !== undefined && previousGrade !== null && (
                                    <Badge variant="secondary" className="px-2 py-0 h-5 bg-green-500/10 text-green-700 hover:bg-green-500/10 border-green-500/20 rounded-full font-bold text-[9px] uppercase">
                                      Last: {previousGrade}%
                                    </Badge>
                                  )}

                                  {hasActiveAttempt && (
                                    <Badge variant="secondary" className="px-2 py-0 h-5 bg-orange-500/10 text-orange-700 hover:bg-orange-500/10 border-orange-500/20 rounded-full font-bold text-[9px] uppercase">
                                      <Clock className="h-2.5 w-2.5 mr-1" />
                                      {statusData.remainingHours}h {statusData.remainingMinutes}m left
                                    </Badge>
                                  )}
                                  
                                  {attemptsLeft !== undefined && attemptsLeft !== null && (
                                    <Badge variant="outline" className="px-2 py-0 h-5 rounded-full font-bold text-[9px] uppercase">
                                      {attemptsLeft} Tries Left
                                    </Badge>
                                  )}

                                  {!hasActiveAttempt && previousGrade !== undefined && !canReattempt && (
                                    <span className="text-[10px] text-destructive font-black uppercase tracking-tighter italic">
                                      Completed
                                    </span>
                                  )}
                                </div>
                             </div>
                          </div>
                          <Button 
                            size="lg"
                            disabled={!isEnrolled || (!hasActiveAttempt && previousGrade !== undefined && !canReattempt)}
                            onClick={() => navigate(`/quizzes/${quiz.id}`)}
                            variant={hasActiveAttempt ? "default" : "outline"}
                            className="rounded-2xl h-12 px-6 font-bold"
                          >
                            {isEnrolled ? (
                              hasActiveAttempt ? <Play className="h-4 w-4" /> : <Play className="h-4 w-4" />
                            ) : (
                              <Lock className="h-4 w-4" />
                            )}
                            <span className="ml-2">
                              {hasActiveAttempt ? "Resume" : (previousGrade !== undefined ? "Reattempt" : "Start")}
                            </span>
                          </Button>
                        </div>
                      );
                    })}
                 </div>
              </div>
            )}

            {/* Quiz History Section */}
            {isEnrolled && !isTeacher && Object.keys(allQuizResults).some(id => allQuizResults[id]?.length > 0) && (
              <div className="space-y-4 pt-6">
                <div className="flex items-center gap-2">
                  <History className="h-6 w-6 text-primary" />
                  <h3 className="text-2xl font-bold">Your Results History</h3>
                </div>
                
                <div className="space-y-6">
                  {course.quizzes.map((quiz) => {
                    const results = allQuizResults[quiz.id] || [];
                    if (results.length === 0) return null;

                    return (
                      <Card key={`history-${quiz.id}`} className="overflow-hidden rounded-[2rem]">
                        <CardHeader className="bg-muted/30 py-4 px-6">
                          <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                            {quiz.title} - Attempt History
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="w-16 text-center">Attempt</TableHead>
                                <TableHead className="text-center">Score</TableHead>
                                <TableHead className="text-right">Completed At</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {results.map((res, idx) => {
                                const resData = res?.data || res;
                                const score = resData.score ?? resData.Score ?? resData.totalScore ?? resData.percentage ?? resData.grade ?? 0;
                                
                                return (
                                  <TableRow key={`${quiz.id}-res-${idx}`}>
                                    <TableCell className="text-center font-bold text-muted-foreground">#{results.length - idx}</TableCell>
                                    <TableCell className="text-center">
                                      <Badge variant={score >= 50 ? "secondary" : "destructive"} className={score >= 50 ? "bg-green-100 text-green-700 hover:bg-green-100" : ""}>
                                        {score}%
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="text-right text-xs text-muted-foreground">
                                      {resData.completedAt ? (
                                        <>
                                          {new Date(resData.completedAt).toLocaleDateString()} {new Date(resData.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </>
                                      ) : "Just now"}
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Reviews Section */}
            <div className="space-y-6 pt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">Student Reviews</h3>
                <div className="flex items-center gap-2">
                  <StarRating rating={averageRating} />
                  <span className="font-bold text-lg">{averageRating.toFixed(1)}</span>
                </div>
              </div>

              {isEnrolled && (
                <Card className="rounded-[2rem]">
                  <CardHeader>
                    <CardTitle className="text-lg">Leave a Review</CardTitle>
                    <CardDescription>Share your experience with this course.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">Your Rating:</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setNewRating(star)}
                              className="focus:outline-none"
                            >
                              <Star 
                                className={`h-6 w-6 ${star <= newRating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground opacity-30'}`} 
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <Textarea 
                        placeholder="What did you think about the course?" 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="min-h-[100px] rounded-xl"
                      />
                      <Button type="submit" disabled={isSubmittingReview} className="rounded-xl">
                        {isSubmittingReview ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Submit Review"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-10 bg-muted/20 rounded-[2rem] border border-dashed">
                    <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-20" />
                    <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-medium text-muted-foreground">
                      {reviews.length > 3 ? "Top 3 Reviews" : `Showing all ${reviews.length} reviews`}
                    </p>
                    {topReviews.map((review, i) => (
                      <div key={i} className="p-6 rounded-[2rem] border bg-card">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-3">
                             <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                               {review.studentName?.charAt(0) || "S"}
                             </div>
                             <div>
                               <p className="text-sm font-bold">{review.studentName || "Verified Student"}</p>
                               <StarRating rating={review.rating} />
                             </div>
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : "Just now"}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar / Enrollment */}
          <div className="space-y-6">
            {!isEnrolled && !isTeacher && (
              <Card className="border-2 border-primary/10 shadow-2xl shadow-primary/10 rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-primary/5 pb-6">
                  <CardTitle className="text-3xl font-black text-primary">{course.priceEGP} EGP</CardTitle>
                  <CardDescription className="font-medium">
                    Enter your voucher code to unlock this content.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <form onSubmit={handleEnroll} className="space-y-4">
                    <Input 
                      placeholder="ACCESS CODE" 
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                      className="text-center font-mono text-xl tracking-[0.3em] uppercase h-14 rounded-2xl border-2 focus:ring-primary/20"
                      disabled={isEnrolling}
                    />
                    <Button className="w-full h-14 text-lg font-bold rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95" type="submit" disabled={isEnrolling}>
                      {isEnrolling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Unlock Now"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card className="rounded-[2.5rem] border-none bg-muted/30 shadow-none">
              <CardHeader className="pb-2 pt-8">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Course Roadmap</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 pb-8">
                <div className="flex items-center gap-4 text-sm font-bold">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Video className="h-4 w-4 text-primary" />
                  </div>
                  <span>Full Video Lecture</span>
                </div>
                <div className="flex items-center gap-4 text-sm font-bold">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <span>Study Materials & Notes</span>
                </div>
                <div className="flex items-center gap-4 text-sm font-bold">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <ClipboardCheck className="h-4 w-4 text-primary" />
                  </div>
                  <span>Practical Assignments</span>
                </div>
                <div className="flex items-center gap-4 text-sm font-bold">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  </div>
                  <span>{course.quizzes.length} Assessment Quizzes</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
