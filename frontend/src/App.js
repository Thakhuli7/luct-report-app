import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ReportForm from './components/ReportForm';
import ReportsList from './components/ReportsList';
import Courses from './components/Courses';
import PrincipalLecturerDashboard from './components/PrincipalLecturerDashboard';
import Rating from './components/Rating';
import Monitoring from './components/Monitoring';
import Classes from './components/Classes';
import Lectures from './components/Lectures'; // Add this import

function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="container-fluid">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Navigate to="/dashboard" />} />
              
              {/* Courses - Principal Lecturer only */}
              <Route 
                path="/courses" 
                element={
                  <ProtectedRoute allowedRoles={['principal_lecturer']}>
                    <Courses />
                  </ProtectedRoute>
                } 
              />
              
              {/* Lectures - Program Leader only */}
              <Route 
                path="/lectures" 
                element={
                  <ProtectedRoute allowedRoles={['program_leader']}>
                    <Lectures />
                  </ProtectedRoute>
                } 
              />
              
              {/* Dashboard - All authenticated users */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Create Report - Lecturers only */}
              <Route 
                path="/create-report" 
                element={
                  <ProtectedRoute allowedRoles={['lecturer']}>
                    <ReportForm />
                  </ProtectedRoute>
                } 
              />
              
              {/* Reports - All authenticated users */}
              <Route 
                path="/reports" 
                element={
                  <ProtectedRoute>
                    <ReportsList />
                  </ProtectedRoute>
                } 
              />
              
              {/* Classes - All authenticated users */}
              <Route 
                path="/classes" 
                element={
                  <ProtectedRoute>
                    <Classes />
                  </ProtectedRoute>
                } 
              />
              
              {/* Principal Dashboard - Principal Lecturer only */}
              <Route 
                path="/principal-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['principal_lecturer']}>
                    <PrincipalLecturerDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Rating - All authenticated users */}
              <Route 
                path="/rating" 
                element={
                  <ProtectedRoute>
                    <Rating />
                  </ProtectedRoute>
                } 
              />
              
              {/* Monitoring - All authenticated users */}
              <Route 
                path="/monitoring" 
                element={
                  <ProtectedRoute>
                    <Monitoring />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;