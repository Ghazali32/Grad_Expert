import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './store/AuthContext';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import PatientScreen from './screens/PatientScreen';
import ParameterListScreen from './screens/ParameterListScreen';
import ParameterDetailsScreen from './screens/ParameterDetailsScreen';
import OneTimeParameterScreen from './screens/OneTimeParameterScreen';
import MultipleTimeParameterScreen from './screens/MultipleTimeParameterScreen';
import RecommendationListScreen from './screens/RecommendationListScreen';
import AddRecommendationScreen from './screens/AddRecommendationScreen';
import AddPatientScreen from './screens/AddPatientScreen';
import PatientProfileScreen from './screens/PatientProfileScreen';
import MenuScreen from './screens/MenuScreen';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginScreen />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-patient"
        element={
          <ProtectedRoute>
            <AddPatientScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/menu"
        element={
          <ProtectedRoute>
            <MenuScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:id"
        element={
          <ProtectedRoute>
            <PatientScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/parameters"
        element={
          <ProtectedRoute>
            <ParameterListScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/profile"
        element={
          <ProtectedRoute>
            <PatientProfileScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/parameters/details"
        element={
          <ProtectedRoute>
            <ParameterDetailsScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/parameters/onetime"
        element={
          <ProtectedRoute>
            <OneTimeParameterScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/parameters/therapy/add"
        element={
          <ProtectedRoute>
            <MultipleTimeParameterScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/parameters/therapy/:therapyId"
        element={
          <ProtectedRoute>
            <MultipleTimeParameterScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/recommendations"
        element={
          <ProtectedRoute>
            <RecommendationListScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/:patientId/recommendations/add"
        element={
          <ProtectedRoute>
            <AddRecommendationScreen />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-right" />
      </Router>
    </AuthProvider>
  );
}

export default App;
