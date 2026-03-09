import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import StudentList from "./pages/StudentList";
import CourseList from "./pages/CourseList";
import ClassList from "./pages/ClassList";
import MarkAttendance from "./pages/MarkAttendance";
import Reports from "./pages/Reports";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentAttendancePortal from "./pages/StudentAttendancePortal";
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route
          path="/employee-dashboard"
          element={
            <ProtectedRoute role="employee">
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-list"
          element={
            <ProtectedRoute role="employee">
              <StudentList />
            </ProtectedRoute>
          }
        />
<Route
  path="/student-attendance"
  element={
    <ProtectedRoute role="student">
      <StudentAttendancePortal />
    </ProtectedRoute>
  }
/>
       

        <Route
          path="/course-list"
          element={
            <ProtectedRoute role="employee">
              <CourseList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/class-list"
          element={
            <ProtectedRoute role="employee">
              <ClassList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mark-attendance"
          element={
            <ProtectedRoute role="employee">
              <MarkAttendance />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute role="employee">
              <Reports />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;