import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  fetchCourseQuizzesApi, 
  createQuizApi, 
  updateQuizApi, 
  deleteQuizApi, 
  publishQuizApi,
  fetchQuizApi,
  createQuestionApi,
  updateQuestionApi,
  deleteQuestionApi,
  createOptionApi,
  updateOptionApi,
  deleteOptionApi,
  fetchTeacherCourseDetailsApi,
  fetchQuizResultsApi
} from "@/api/teacher";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  PlusCircle, 
  Edit, 
  Trash, 
  ChevronLeft, 
  Loader2, 
  CheckCircle2, 
  Circle,
  MoreVertical,
  HelpCircle,
  Eye,
  Settings,
  ListPlus,
  Save,
  Trash2,
  Check,
  X,
  Trophy,
  History
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ManageQuizzes() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Quiz Dialog States
  const [isQuizDialogOpen, setIsQuizDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [quizForm, setQuizForm] = useState({
    title: "",
    maxAttempts: 1,
    timeLimitInMinutes: 30,
    isPublished: false
  });

  // Results State
  const [isResultsDialogOpen, setIsResultsDialogOpen] = useState(false);
  const [selectedQuizResults, setSelectedQuizResults] = useState(null);
  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);

  // Question Management States
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    title: "",
    points: 1
  });

  // Option Management States
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [isOptionDialogOpen, setIsOptionDialogOpen] = useState(false);
  const [editingOption, setEditingOption] = useState(null);
  const [optionForm, setOptionForm] = useState({
    text: "",
    isCorrect: false
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [courseData, quizzesData] = await Promise.all([
        fetchTeacherCourseDetailsApi(courseId),
        fetchCourseQuizzesApi(courseId)
      ]);
      setCourse(courseData);
      setQuizzes(quizzesData || []);
    } catch (err) {
      console.error("Error loading data:", err);
      toast.error("Failed to load quizzes.");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Quiz Handlers
  const handleOpenQuizDialog = (quiz = null) => {
    if (quiz) {
      setEditingQuiz(quiz);
      setQuizForm({
        title: quiz.title || "",
        maxAttempts: quiz.maxAttempts || 1,
        timeLimitInMinutes: quiz.timeLimitInMinutes || 30,
        isPublished: quiz.isPublished || false
      });
    } else {
      setEditingQuiz(null);
      setQuizForm({
        title: "",
        maxAttempts: 1,
        timeLimitInMinutes: 30,
        isPublished: false
      });
    }
    setIsQuizDialogOpen(true);
  };

  const handleViewResults = async (quiz) => {
    setSelectedQuizResults(quiz);
    setIsResultsDialogOpen(true);
    setLoadingResults(true);
    try {
      const data = await fetchQuizResultsApi(quiz.id);
      setResults(data || []);
    } catch (err) {
      console.error("Failed to fetch results:", err);
      toast.error("Failed to load quiz results.");
    } finally {
      setLoadingResults(false);
    }
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    try {
      if (editingQuiz) {
        await updateQuizApi(editingQuiz.id, quizForm);
        toast.success("Quiz updated successfully!");
      } else {
        await createQuizApi(courseId, quizForm);
        toast.success("Quiz created successfully!");
      }
      setIsQuizDialogOpen(false);
      loadData();
    } catch (err) {
      console.error("Failed to save quiz:", err);
      toast.error("Failed to save quiz.");
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm("Are you sure you want to delete this quiz?")) return;
    try {
      await deleteQuizApi(quizId);
      toast.success("Quiz deleted successfully!");
      loadData();
    } catch (err) {
      console.error("Failed to delete quiz:", err);
      toast.error("Failed to delete quiz.");
    }
  };

  const handlePublishToggle = async (quizId) => {
    try {
      await publishQuizApi(quizId);
      toast.success("Quiz publish status updated!");
      loadData();
    } catch (err) {
      console.error("Failed to update publish status:", err);
      toast.error("Failed to update publish status.");
    }
  };

  // Question Handlers
  const handleViewQuizQuestions = async (quiz) => {
    try {
      const fullQuiz = await fetchQuizApi(quiz.id);
      setSelectedQuiz(fullQuiz);
    } catch (err) {
      console.error("Failed to fetch quiz details:", err);
      toast.error("Failed to load questions.");
    }
  };

  const handleOpenQuestionDialog = (question = null) => {
    if (question) {
      setEditingQuestion(question);
      setQuestionForm({
        title: question.title || "",
        points: question.point || 1
      });
    } else {
      setEditingQuestion(null);
      setQuestionForm({
        title: "",
        points: 1
      });
    }
    setIsQuestionDialogOpen(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    try {
      if (editingQuestion) {
        await updateQuestionApi(editingQuestion.id, {
          title: questionForm.title, // API input expects 'title'
          points: questionForm.points,
          quizId: selectedQuiz.id
        });
        toast.success("Question updated successfully!");
      } else {
        await createQuestionApi(selectedQuiz.id, {
          title: questionForm.title, // API input expects 'title'
          points: questionForm.points,
          options: [] // Backend requires Options field
        });
        toast.success("Question added successfully!");
      }
      setIsQuestionDialogOpen(false);
      handleViewQuizQuestions(selectedQuiz); // Refresh questions
    } catch (err) {
      console.error("Failed to save question:", err);
      toast.error("Failed to save question.");
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!window.confirm("Are you sure you want to delete this question?")) return;
    try {
      await deleteQuestionApi(questionId);
      toast.success("Question deleted successfully!");
      handleViewQuizQuestions(selectedQuiz); // Refresh questions
    } catch (err) {
      console.error("Failed to delete question:", err);
      toast.error("Failed to delete question.");
    }
  };

  // Option Handlers
  const handleOpenOptionDialog = (question, option = null) => {
    setSelectedQuestion(question);
    if (option) {
      setEditingOption(option);
      setOptionForm({
        text: option.text || "",
        isCorrect: option.isCorrect || false
      });
    } else {
      setEditingOption(null);
      setOptionForm({
        text: "",
        isCorrect: false
      });
    }
    setIsOptionDialogOpen(true);
  };

  const handleSaveOption = async (e) => {
    e.preventDefault();
    try {
      if (editingOption) {
        await updateOptionApi(editingOption.id, optionForm);
        toast.success("Option updated successfully!");
      } else {
        await createOptionApi(selectedQuestion.id, optionForm);
        toast.success("Option added successfully!");
      }
      setIsOptionDialogOpen(false);
      handleViewQuizQuestions(selectedQuiz); // Refresh full quiz data
    } catch (err) {
      console.error("Failed to save option:", err);
      toast.error("Failed to save option.");
    }
  };

  const handleDeleteOption = async (optionId) => {
    if (!window.confirm("Are you sure you want to delete this option?")) return;
    try {
      await deleteOptionApi(optionId);
      toast.success("Option deleted successfully!");
      handleViewQuizQuestions(selectedQuiz); // Refresh questions
    } catch (err) {
      console.error("Failed to delete option:", err);
      toast.error("Failed to delete option.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading course quizzes...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link 
            to="/teacher/courses" 
            className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-2"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Courses
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Quizzes for {course?.title}</h1>
          <p className="text-muted-foreground">Manage assessments and quizzes for your students.</p>
        </div>
        <Button onClick={() => handleOpenQuizDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create New Quiz
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quiz List */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            Quiz List
          </h2>
          {quizzes.length === 0 ? (
            <Card className="border-dashed py-12 text-center">
              <CardContent className="flex flex-col items-center">
                <HelpCircle className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
                <p className="text-sm text-muted-foreground">No quizzes created yet.</p>
              </CardContent>
            </Card>
          ) : (
            quizzes.map((quiz) => (
              <Card 
                key={quiz.id} 
                className={`cursor-pointer transition-all hover:border-primary/50 ${selectedQuiz?.id === quiz.id ? 'border-primary shadow-sm bg-primary/5' : ''}`}
                onClick={() => handleViewQuizQuestions(quiz)}
              >
                <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
                  <div className="space-y-1">
                    <CardTitle className="text-base">{quiz.title}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={quiz.isPublished ? "default" : "secondary"} className="text-[10px] h-4">
                        {quiz.isPublished ? "Published" : "Draft"}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {quiz.maxAttempts} Attempts • {quiz.timeLimitInMinutes}m
                      </span>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleOpenQuizDialog(quiz)}>
                        <Settings className="mr-2 h-4 w-4" /> Edit Settings
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleViewResults(quiz)}>
                        <Trophy className="mr-2 h-4 w-4" /> View Scores
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handlePublishToggle(quiz.id)}>
                        {quiz.isPublished ? <X className="mr-2 h-4 w-4" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                        {quiz.isPublished ? "Unpublish" : "Publish"}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteQuiz(quiz.id)}>
                        <Trash className="mr-2 h-4 w-4" /> Delete Quiz
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
              </Card>
            ))
          )}
        </div>

        {/* Question Management Section */}
        <div className="lg:col-span-2 space-y-4">
          {selectedQuiz ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold">{selectedQuiz.title} - Questions</h2>
                  <p className="text-sm text-muted-foreground">
                    Total Questions: {selectedQuiz.questions?.length || 0}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleOpenQuestionDialog()}>
                  <ListPlus className="mr-2 h-4 w-4" />
                  Add Question
                </Button>
              </div>

              {selectedQuiz.questions?.length === 0 ? (
                <div className="text-center py-20 bg-muted/20 rounded-xl border-2 border-dashed">
                  <ListPlus className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground font-medium">No questions added to this quiz yet.</p>
                  <Button variant="ghost" className="mt-4" onClick={() => handleOpenQuestionDialog()}>
                    Add your first question
                  </Button>
                </div>
              ) : (
                <Accordion type="multiple" className="space-y-4">
                  {(selectedQuiz.questions || []).map((question, qIdx) => (
                    <AccordionItem 
                      key={question.id} 
                      value={`question-${question.id}`}
                      className="border rounded-xl px-4 bg-card"
                    >
                      <div className="flex items-center justify-between w-full pr-4 py-4">
                        <AccordionTrigger className="flex-1 hover:no-underline py-0">
                          <div className="flex items-center text-left gap-3">
                            <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
                              {qIdx + 1}
                            </span>
                            <div>
                              <p className="font-semibold text-base">{question.text || question.title}</p>
                              <Badge variant="outline" className="text-[10px] mt-1">
                                {question.point} Points
                              </Badge>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenQuestionDialog(question);
                            }}
                          >
                            <Edit className="h-4 w-4 text-muted-foreground" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteQuestion(question.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <AccordionContent className="pt-2 pb-6 space-y-4">
                        <div className="flex items-center justify-between px-2">
                          <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Options</h4>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="h-auto p-0"
                            onClick={() => handleOpenOptionDialog(question)}
                          >
                            <PlusCircle className="h-3 w-3 mr-1" /> Add Option
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {(question.options || []).map((option) => (
                            <div 
                              key={option.id} 
                              className={`flex items-center justify-between p-3 rounded-lg border group transition-all ${option.isCorrect ? 'bg-green-50 border-green-200' : 'bg-muted/30'}`}
                            >
                              <div className="flex items-center gap-3">
                                {option.isCorrect ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                                ) : (
                                  <Circle className="h-4 w-4 text-muted-foreground" />
                                )}
                                <span className={`text-sm ${option.isCorrect ? 'font-bold text-green-800' : ''}`}>
                                  {option.text}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-7 w-7"
                                  onClick={() => handleOpenOptionDialog(question, option)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-7 w-7 text-destructive"
                                  onClick={() => handleDeleteOption(option.id)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                        {(!question.options || question.options.length === 0) && (
                          <p className="text-center text-xs text-muted-foreground py-4 italic">
                            No options added. Add at least one option and mark the correct answer.
                          </p>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-12 bg-muted/10 rounded-3xl border-2 border-dashed">
              <Eye className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
              <h3 className="text-xl font-bold">No Quiz Selected</h3>
              <p className="text-muted-foreground max-w-xs mt-2">
                Select a quiz from the list on the left to manage its questions and options.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Quiz Dialog */}
      <Dialog open={isQuizDialogOpen} onOpenChange={setIsQuizDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSaveQuiz}>
            <DialogHeader>
              <DialogTitle>{editingQuiz ? "Edit Quiz Settings" : "Create New Quiz"}</DialogTitle>
              <DialogDescription>
                Set the basic parameters for this assessment.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="quiz-title">Quiz Title</Label>
                <Input 
                  id="quiz-title" 
                  required 
                  value={quizForm.title}
                  onChange={(e) => setQuizForm(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="max-attempts">Max Attempts</Label>
                  <Input 
                    id="max-attempts" 
                    type="number" 
                    min="1"
                    required 
                    value={quizForm.maxAttempts}
                    onChange={(e) => setQuizForm(prev => ({ ...prev, maxAttempts: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time-limit">Time Limit (mins)</Label>
                  <Input 
                    id="time-limit" 
                    type="number" 
                    min="1"
                    required 
                    value={quizForm.timeLimitInMinutes}
                    onChange={(e) => setQuizForm(prev => ({ ...prev, timeLimitInMinutes: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsQuizDialogOpen(false)}>Cancel</Button>
              <Button type="submit">
                <Save className="mr-2 h-4 w-4" />
                {editingQuiz ? "Save Changes" : "Create Quiz"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Question Dialog */}
      <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSaveQuestion}>
            <DialogHeader>
              <DialogTitle>{editingQuestion ? "Edit Question" : "Add New Question"}</DialogTitle>
              <DialogDescription>
                Write your question and assign point value.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="question-title">Question Text</Label>
                <Textarea 
                  id="question-title" 
                  required 
                  placeholder="e.g. What is the capital of France?"
                  value={questionForm.title}
                  onChange={(e) => setQuestionForm(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question-points">Points</Label>
                <Input 
                  id="question-points" 
                  type="number" 
                  min="1"
                  required 
                  value={questionForm.points}
                  onChange={(e) => setQuestionForm(prev => ({ ...prev, points: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsQuestionDialogOpen(false)}>Cancel</Button>
              <Button type="submit">
                <Save className="mr-2 h-4 w-4" />
                {editingQuestion ? "Save Question" : "Add Question"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Option Dialog */}
      <Dialog open={isOptionDialogOpen} onOpenChange={setIsOptionDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSaveOption}>
            <DialogHeader>
              <DialogTitle>{editingOption ? "Edit Option" : "Add New Option"}</DialogTitle>
              <DialogDescription>
                Provide an answer option and specify if it's correct.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="option-text">Option Text</Label>
                <Input 
                  id="option-text" 
                  required 
                  placeholder="e.g. Paris"
                  value={optionForm.text}
                  onChange={(e) => setOptionForm(prev => ({ ...prev, text: e.target.value }))}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="is-correct" 
                  checked={optionForm.isCorrect}
                  onCheckedChange={(checked) => setOptionForm(prev => ({ ...prev, isCorrect: checked }))}
                />
                <Label htmlFor="is-correct" className="text-sm font-medium leading-none cursor-pointer">
                  This is a correct answer
                </Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOptionDialogOpen(false)}>Cancel</Button>
              <Button type="submit">
                <Save className="mr-2 h-4 w-4" />
                {editingOption ? "Save Option" : "Add Option"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quiz Results Dialog */}
      <Dialog open={isResultsDialogOpen} onOpenChange={setIsResultsDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Quiz Scores - {selectedQuizResults?.title}</DialogTitle>
            <DialogDescription>
              A history of student attempts and their performance.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {loadingResults ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                <p className="text-sm text-muted-foreground">Loading student scores...</p>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-12 bg-muted/20 rounded-xl border-2 border-dashed">
                <History className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-20" />
                <p className="text-muted-foreground">No attempts found for this quiz yet.</p>
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead className="text-center">Score</TableHead>
                      <TableHead className="text-center">Correct</TableHead>
                      <TableHead className="text-right">Completed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((res, idx) => {
                      // Robust normalization for each result in the list
                      const resData = res?.data || res;
                      const score = resData.score ?? resData.Score ?? resData.totalScore ?? resData.percentage ?? resData.grade ?? 0;
                      const correct = resData.correctCount ?? resData.CorrectCount ?? resData.correctQuestions ?? resData.correct ?? 0;
                      const total = resData.totalCount ?? resData.TotalCount ?? resData.totalQuestions ?? resData.total ?? resData.maxScore ?? 0;

                      return (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">{resData.studentName || resData.StudentName || "Student"}</TableCell>
                          <TableCell className="text-center">
                            <Badge variant={score >= 50 ? "default" : "destructive"}>
                              {score}%
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center text-muted-foreground">
                            {correct} / {total}
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground">
                            {resData.completedAt ? (
                              <>
                                {new Date(resData.completedAt).toLocaleDateString()} {new Date(resData.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </>
                            ) : "N/A"}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsResultsDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
