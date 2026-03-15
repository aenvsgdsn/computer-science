import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";

import StudentDashboard from "./pages/student/Dashboard";
import CourseBrowser from "./pages/student/CourseBrowser";
import EntryTest from "./pages/student/EntryTest";
import CourseView from "./pages/student/CourseView";
import DailyQuizPage from "./pages/student/DailyQuizPage";
import TeacherDashboard from "./pages/teacher/Dashboard";
import CreateCourse from "./pages/teacher/CreateCourse";
import CourseManager from "./pages/teacher/CourseManager";
import EditCourse from "./pages/teacher/EditCourse";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            
            
            {/* Student routes */}
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/courses" element={<CourseBrowser />} />
            <Route path="/student/course/:courseId" element={<CourseView />} />
            <Route path="/student/course/:courseId/entry-test" element={<EntryTest />} />
            <Route path="/student/daily-quiz" element={<DailyQuizPage />} />
            
            {/* Teacher routes */}
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/courses/new" element={<CreateCourse />} />
            <Route path="/teacher/courses/:courseId" element={<CourseManager />} />
            <Route path="/teacher/courses/:courseId/edit" element={<EditCourse />} />
            
            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
