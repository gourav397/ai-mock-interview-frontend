import { Routes, Route } from "react-router-dom";
import { PageMeta } from "../main"; // 🔥 SEO — har page ka title/description
import { lazy, Suspense } from 'react';
const AIInterview = lazy(() => import('../pages/AIInterview'));
const QuizBattle = lazy(() => import("../pages/QuizBattle/QuizBattle"));


// Pages
import Home from "../pages/Home/Home";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import ImageEditor from "../pages/ImageEditor";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import Dashboard from "../pages/Dashboard/Dashboard";
import Profile from "../pages/Profile/Profile";

import Interview from "../pages/Interview/Interview";
import ClassExam from "../pages/ClassExam";
import Exam from "../pages/Exam/Exam";
import Test from "../pages/Test/Test";
import Result from "../pages/Result";

import UploadResume from "../pages/UploadResume";
import HistoryDetail from "../pages/HistoryDetail";
import Subscription from "../pages/Subscription/Subscription";
import SubscriptionGate from "../components/SubscriptionGate";
import Support from "../pages/Support/Support";


// Admin Pages
import Admin from "../pages/Admin/Admin";
import Questions from "../pages/Admin/Questions/Questions";
import BulkUpload from "../pages/Admin/BulkUpload/BulkUpload";
import Category from "../pages/Category/Category";
import PPTGenerator from "../pages/PPTGenerator";
import AdminStudyNotes from "../pages/Admin/StudyNotes";
import StudyNotes from "../pages/StudyNotes/StudyNotes";



function AppRoutes() {
  return (
    <>
      <PageMeta />

      <SubscriptionGate>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/support" element={<Support />} />

          {/* Student */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/study-notes" element={<StudyNotes />} />

          <Route
            path="/quiz-battle"
            element={
              <Suspense fallback={<div>Loading Quiz Battle...</div>}>
                <QuizBattle />
              </Suspense>
            }
          />

          <Route
            path="/quiz-battle/:roomCode"
            element={
              <Suspense fallback={<div>Loading Quiz Battle...</div>}>
                <QuizBattle />
              </Suspense>
            }
          />

          <Route
            path="/ai-interview"
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <AIInterview />
              </Suspense>
            }
          />

          <Route path="/profile" element={<Profile />} />
          <Route path="/upload-resume" element={<UploadResume />} />
          <Route path="/category" element={<Category />} />
          <Route path="/interview" element={<Interview />} />
          <Route path="/class-exam" element={<ClassExam />} />
          <Route path="/exam" element={<Exam />} />
          <Route path="/test/:category" element={<Test />} />
          <Route path="/result" element={<Result />} />
          <Route path="/image-editor" element={<ImageEditor />} />
          <Route path="/ppt" element={<PPTGenerator />} />
          <Route path="/history-detail/:id" element={<HistoryDetail />} />
          <Route path="/subscription" element={<Subscription />} />

         {/* Admin */}
<Route path="/admin" element={<Admin />} />
<Route path="/admin/questions" element={<Questions />} />
<Route path="/admin/bulk-upload" element={<BulkUpload />} />
<Route path="/admin/study-notes" element={<AdminStudyNotes />} />          
        </Routes>
      </SubscriptionGate>
    </>
  );
}

export default AppRoutes;