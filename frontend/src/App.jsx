import 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Sidebar from './components/Sidebar';
import Login from './pages/auth/Login';

// Principal Pages
import PrincipalDashboard from './pages/principal/Dashboard';
import Teachers from './pages/principal/Teachers';
import Students from './pages/principal/Students';
import PrincipalAttendance from './pages/principal/Attendance';
import PrincipalPerformance from './pages/principal/Performance';
import PrincipalTimetable from './pages/principal/Timetable';
import Notices from './pages/principal/Notices';

// Public Pages
import VerifyCertificate from './pages/public/VerifyCertificate';
import ForgotPassword from './pages/auth/ForgetPassword';
// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherClasses from './pages/teacher/Classes';
import TeacherAttendance from './pages/teacher/Attendance';
import TeacherMarks from './pages/teacher/Marks';
import TeacherAssignments from './pages/teacher/Assignments';
import TeacherTimetable from './pages/teacher/Timetable';
import TeacherNotices from './pages/teacher/Notices';
import TeacherQuizzes from './pages/teacher/TeacherQuizzes';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentAttendance from './pages/student/Attendance';
import StudentMarks from './pages/student/Marks';
import StudentAssignments from './pages/student/Assignments';
import StudentTimetable from './pages/student/Timetable';
import StudentNotices from './pages/student/Notices';
import VRLab from './pages/student/VRLab';
import QuizBattle from './pages/student/QuizBattle';
import ExamProctoring from './pages/student/ExamProctoring';

import NoticeTicker from './components/NoticeTicker';
import ResetPassword from './pages/auth/ResetPassword';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content" style={{ display: 'flex', flexDirection: 'column' }}>
        <NoticeTicker />
        <div style={{ flex: 1, padding: '40px' }}>
          {children}
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/verify-certificate" element={<VerifyCertificate />} />
          <Route path="/forgot-password" element={<ForgotPassword/>}/>
                   <Route path="/reset-password" element={<ResetPassword/>}/>
          {/* Principal Routes */}
          <Route path="/principal/dashboard" element={<ProtectedRoute allowedRoles={['PRINCIPAL']}><PrincipalDashboard /></ProtectedRoute>} />
          <Route path="/principal/teachers" element={<ProtectedRoute allowedRoles={['PRINCIPAL']}><Teachers /></ProtectedRoute>} />
          <Route path="/principal/students" element={<ProtectedRoute allowedRoles={['PRINCIPAL']}><Students /></ProtectedRoute>} />
          <Route path="/principal/attendance" element={<ProtectedRoute allowedRoles={['PRINCIPAL']}><PrincipalAttendance /></ProtectedRoute>} />
          <Route path="/principal/performance" element={<ProtectedRoute allowedRoles={['PRINCIPAL']}><PrincipalPerformance /></ProtectedRoute>} />
          <Route path="/principal/timetable" element={<ProtectedRoute allowedRoles={['PRINCIPAL']}><PrincipalTimetable /></ProtectedRoute>} />
          <Route path="/principal/notices" element={<ProtectedRoute allowedRoles={['PRINCIPAL']}><Notices /></ProtectedRoute>} />

          {/* Teacher Routes */}
          <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/teacher/classes" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherClasses /></ProtectedRoute>} />
          <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherAttendance /></ProtectedRoute>} />
          <Route path="/teacher/marks" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherMarks /></ProtectedRoute>} />
          <Route path="/teacher/assignments" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherAssignments /></ProtectedRoute>} />
          <Route path="/teacher/timetable" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherTimetable /></ProtectedRoute>} />
          <Route path="/teacher/notices" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherNotices /></ProtectedRoute>} />
          <Route path="/teacher/quizzes" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherQuizzes /></ProtectedRoute>} />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/attendance" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentAttendance /></ProtectedRoute>} />
          <Route path="/student/marks" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentMarks /></ProtectedRoute>} />
          <Route path="/student/assignments" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentAssignments /></ProtectedRoute>} />
          <Route path="/student/timetable" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentTimetable /></ProtectedRoute>} />
          <Route path="/student/notices" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentNotices /></ProtectedRoute>} />
          <Route path="/student/vr-lab" element={<ProtectedRoute allowedRoles={['STUDENT']}><VRLab /></ProtectedRoute>} />
          <Route path="/student/quiz-battle" element={<ProtectedRoute allowedRoles={['STUDENT']}><QuizBattle /></ProtectedRoute>} />
          <Route path="/student/exams" element={<ProtectedRoute allowedRoles={['STUDENT']}><ExamProctoring /></ProtectedRoute>} />
       

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
