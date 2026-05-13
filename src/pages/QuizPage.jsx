import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  startQuizAttemptApi, 
  fetchAttemptQuestionsApi, 
  saveAttemptResponseApi, 
  submitQuizAttemptApi,
  fetchAttemptResultApi,
  fetchActiveAttemptApi
} from "@/api/quizzes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Loader2, Trophy, ChevronLeft, ChevronRight, AlertCircle, Clock } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function QuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  
  const [attemptId, setAttemptId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);

  // 1. Start Attempt and Fetch Questions
  useEffect(() => {
    const initQuiz = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let aId, attemptData;
        try {
          // PROBE: Try to get an already active attempt first
          attemptData = await fetchActiveAttemptApi(quizId);
          aId = attemptData.id || attemptData.Id || attemptData.attemptId;
          
          if (!aId) {
            console.log("[QuizPage] Active attempt ID is null, starting new one.");
            attemptData = await startQuizAttemptApi(quizId);
            aId = attemptData.id || attemptData.Id || attemptData.attemptId;
          } else {
            console.log("[QuizPage] Resuming active attempt:", aId, attemptData);
          }
        } catch (e) {
          // If 404 or fails, start a new one
          console.log("[QuizPage] No active attempt found, starting new one.");
          attemptData = await startQuizAttemptApi(quizId);
          aId = attemptData.id || attemptData.Id || attemptData.attemptId;
          console.log("[QuizPage] New attempt created:", aId, attemptData);
        }
        
        setAttemptId(aId);

        // Timer initialization logic using remainingHours and remainingMinutes
        if (attemptData.remainingHours !== undefined && attemptData.remainingMinutes !== undefined) {
          const totalSeconds = (attemptData.remainingHours * 3600) + (attemptData.remainingMinutes * 60);
          setTimeLeft(totalSeconds);
        } else {
          // Fallback to legacy calculation if new fields are missing
          const startTimeStr = attemptData.startTime || attemptData.StartTime || attemptData.createdAt;
          const timeLimitMins = attemptData.timeLimitInMinutes || attemptData.TimeLimitInMinutes || 30;
          
          if (startTimeStr) {
            const startTime = new Date(startTimeStr);
            const endTime = new Date(startTime.getTime() + timeLimitMins * 60000);
            const remaining = Math.max(0, Math.floor((endTime - new Date()) / 1000));
            setTimeLeft(remaining);
          }
        }

        // Fetch questions for this attempt (if not already in attemptData)
        let questionData = attemptData.questions || attemptData.Questions;
        if (!questionData || questionData.length === 0) {
          console.log("[QuizPage] Fetching questions for attempt:", aId);
          questionData = await fetchAttemptQuestionsApi(aId);
          console.log("[QuizPage] Fetched question data:", questionData);
        }
        
        // Normalize: handle direct array or nested array, and casing
        const normalizedQuestions = Array.isArray(questionData) 
          ? questionData 
          : (questionData?.questions || questionData?.Questions || questionData?.data || []);
          
        console.log("[QuizPage] Final Normalized Questions:", normalizedQuestions);
        setQuestions(normalizedQuestions);
        
      } catch (err) {
        console.error("[QuizPage] Initialization Error:", err);
        setError(err.response?.data?.message || "Failed to start quiz attempt.");
      } finally {
        setLoading(false);
      }
    };

    if (quizId) {
      initQuiz();
    }
  }, [quizId]);

  // Timer Interval
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || result) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(); // Auto-submit when time expires
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, result]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 2. Handle Option Selection (and save to backend)
  const handleOptionChange = async (questionId, optionId) => {
    // Optimistic UI update
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));

    try {
      await saveAttemptResponseApi(attemptId, {
        questionId: Number(questionId),
        optionId: Number(optionId) // Corrected from selectedOptionId to optionId
      });
    } catch (err) {
      console.error("Failed to save response:", err);
    }
  };

  // 3. Final Submission
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Submit the attempt
      await submitQuizAttemptApi(attemptId);
      
      // Fetch the final results
      const finalResult = await fetchAttemptResultApi(attemptId);
      
      // Robust normalization for results - handle arrays, nested data, and various property names
      let resData = finalResult?.data || finalResult;
      if (Array.isArray(resData)) {
        resData = resData[0] || {};
      }

      const rawScore = resData.score ?? resData.Score ?? resData.totalScore ?? resData.percentage ?? resData.grade;
      const rawCorrect = resData.correctCount ?? resData.CorrectCount ?? resData.correctQuestions ?? resData.correct;
      const rawTotal = resData.totalCount ?? resData.TotalCount ?? resData.totalQuestions ?? resData.total ?? resData.maxScore;

      setResult({
        score: rawScore ?? 0,
        correctCount: rawCorrect ?? 0,
        totalCount: rawTotal ?? (questions.length || 0)
      });
      
      toast.success("Quiz submitted successfully!");
    } catch (err) {
      console.error("Failed to submit quiz:", err);
      toast.error("Failed to submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Initializing your attempt...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 container mx-auto p-6 flex items-center justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription className="mt-2">
            <p>{error}</p>
            <Button variant="outline" className="mt-4 w-full" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (result) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-lg text-center shadow-xl border-2">
          <CardHeader>
            <div className="mx-auto bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mb-4">
              <Trophy className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold">Quiz Results</CardTitle>
            <CardDescription>Assessment completed successfully</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-5xl font-extrabold text-primary">
              {result.score}%
            </div>
            <div className="flex justify-between items-center px-4 py-2 bg-muted rounded-lg text-sm">
              <span className="text-muted-foreground font-medium">Performance:</span>
              <span className="font-bold">
                {result.correctCount} / {result.totalCount} Correct
              </span>
            </div>
            <div className="h-3 w-full bg-secondary rounded-full overflow-hidden mt-4">
              <div 
                className={`h-full transition-all duration-1000 ${result.score >= 50 ? 'bg-green-500' : 'bg-orange-500'}`} 
                style={{ width: `${result.score}%` }} 
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button className="w-full h-11" onClick={() => navigate(-1)}>
              Return to Course
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground font-medium italic">No questions found in this quiz.</p>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  if (!currentQuestion) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Preparing question...</p>
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="flex-1 container mx-auto p-6 max-w-3xl flex flex-col justify-center">
      {/* Progress Header */}
      <div className="mb-10 space-y-4">
        <div className="flex justify-between items-end mb-2">
          <div className="space-y-1">
             <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
               Question {currentQuestionIndex + 1} of {questions.length}
             </h2>
             <div className={`flex items-center gap-2 ${timeLeft < 60 ? 'text-destructive animate-pulse' : 'text-primary'}`}>
                <Clock className="h-3 w-3" />
                <span className="text-xs font-bold uppercase tracking-tight">
                  {timeLeft !== null ? `Time Left: ${formatTime(timeLeft)}` : 'In Progress'}
                </span>
             </div>
          </div>
          <span className="text-sm font-black text-primary">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2 rounded-full" />
      </div>

      {/* Question Card */}
      <Card className="shadow-2xl border-2 hover:border-primary/20 transition-all duration-300">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl md:text-2xl leading-tight font-bold">
            {currentQuestion.text || currentQuestion.title}
          </CardTitle>
          {currentQuestion.points && (
             <CardDescription className="text-xs font-bold text-primary/60">
               Value: {currentQuestion.points} Points
             </CardDescription>
          )}
        </CardHeader>
        <CardContent className="pt-2">
          <RadioGroup 
            value={answers[currentQuestion.id]?.toString() || ""} 
            onValueChange={(val) => handleOptionChange(currentQuestion.id, val)}
            className="space-y-3"
          >
            {(currentQuestion.options || []).map((option) => (
              <div 
                key={option.id}
                className={`flex items-center space-x-3 space-y-0 border-2 rounded-2xl p-5 transition-all cursor-pointer ${
                  answers[currentQuestion.id]?.toString() === option.id?.toString()
                    ? "border-primary bg-primary/5 shadow-inner" 
                    : "border-transparent bg-muted/30 hover:bg-muted/50"
                }`}
                onClick={() => handleOptionChange(currentQuestion.id, option.id.toString())}
              >
                <RadioGroupItem value={option.id?.toString()} id={option.id?.toString()} className="h-5 w-5" />
                <Label 
                  htmlFor={option.id?.toString()} 
                  className="flex-1 cursor-pointer font-semibold text-base md:text-lg select-none"
                >
                  {option.text}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-between mt-6 pt-6 border-t">
          <Button 
            variant="ghost" 
            onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
            disabled={currentQuestionIndex === 0}
            className="px-6 h-11"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          
          {currentQuestionIndex === questions.length - 1 ? (
            <Button 
              className="px-8 h-11 font-bold shadow-lg shadow-primary/20" 
              onClick={handleSubmit} 
              disabled={isSubmitting || !answers[currentQuestion.id]}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : "Finish & Score"}
            </Button>
          ) : (
            <Button 
              className="px-8 h-11" 
              onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
              disabled={!answers[currentQuestion.id]}
            >
              Next Question
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </CardFooter>
      </Card>
      
      <p className="mt-8 text-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold opacity-50">
        Your progress is automatically saved for this attempt.
      </p>
    </div>
  );
}
