import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import LessonViewer from './pages/LessonViewer';
import Progress from './pages/Progress';
import CreatorApply from './pages/CreatorApply';
import CreatorDashboard from './pages/CreatorDashboard';
import CreateCourse from './pages/CreateCourse';
import AdminDashboard from './pages/AdminDashboard';
import AdminCourseReview from './pages/AdminCourseReview';
import AdminCreators from './pages/AdminCreators';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/courses" />} />

          {/* Learner Routes */}
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route
            path="/learn/:lessonId"
            element={
              <ProtectedRoute roles={['learner']}>
                <LessonViewer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/progress"
            element={
              <ProtectedRoute roles={['learner']}>
                <Progress />
              </ProtectedRoute>
            }
          />

          {/* Creator Routes */}
          <Route
            path="/creator/apply"
            element={
              <ProtectedRoute roles={['creator']}>
                <CreatorApply />
              </ProtectedRoute>
            }
          />
          <Route
            path="/creator/dashboard"
            element={
              <ProtectedRoute roles={['creator']}>
                <CreatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/creator/courses/create"
            element={
              <ProtectedRoute roles={['creator']}>
                <CreateCourse />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/review/courses"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminCourseReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/creators"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminCreators />
              </ProtectedRoute>
            }
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/courses" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;