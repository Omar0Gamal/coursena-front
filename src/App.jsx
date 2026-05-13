import { Routes, Route, Link } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProtectedRoute from "./components/common/ProtectedRoute";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import TeacherCatalogPage from "./pages/TeacherCatalogPage";
import ProfilePage from "./pages/ProfilePage";
import MessagesPage from "./pages/MessagesPage";

import StudentDashboard from "./pages/student/StudentDashboard";
import CourseDetailPage from "./pages/CourseDetailPage";
import LessonPage from "./pages/LessonPage";
import QuizPage from "./pages/QuizPage";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import ManageCourses from "./pages/teacher/ManageCourses";
import StudentGrades from "./pages/teacher/StudentGrades";
import ManageQuizzes from "./pages/teacher/ManageQuizzes";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import PendingApprovals from "./pages/admin/PendingApprovals";

import Navbar from "./components/layout/Navbar";

function App() {
  return (
    <div className="min-h-screen bg-background font-sans antialiased flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/teachers/:teacherId" element={<TeacherCatalogPage />} />

          <Route element={<ProtectedRoute allowedRoles={['Student', 'Teacher', 'Admin']} />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/messages" element={<MessagesPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Student', 'Teacher', 'Admin']} />}>
            <Route path="/courses/:courseId" element={<CourseDetailPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/lessons/:lessonId" element={<LessonPage />} />
            <Route path="/quizzes/:quizId" element={<QuizPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Teacher']} />}>
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/courses" element={<ManageCourses />} />
            <Route path="/teacher/courses/:courseId/grades" element={<StudentGrades />} />
            <Route path="/teacher/courses/:courseId/quizzes" element={<ManageQuizzes />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/approvals" element={<PendingApprovals />} />
          </Route>

          <Route path="*" element={
            <div className="flex flex-col items-center justify-center h-[70vh] space-y-6">
              <div className="h-24 w-24 rounded-[2rem] bg-primary/10 flex items-center justify-center animate-bounce">
                <Zap className="h-12 w-12 text-primary" />
              </div>
              <div className="text-center space-y-2">
                <h1 className="text-4xl font-black tracking-tighter">404 - Lost in Space?</h1>
                <p className="text-muted-foreground font-medium">The page you're looking for doesn't exist.</p>
              </div>
              <Link to="/">
                <Button size="lg" className="rounded-2xl h-14 px-8 font-bold shadow-xl shadow-primary/20">
                  Return to Safety
                </Button>
              </Link>
            </div>
          } />
        </Routes>
      </main>

      <Toaster position="bottom-right" richColors />
    </div>
  );
}

export default App;