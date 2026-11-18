import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterSalonPage } from './pages/RegisterSalonPage';
import { SalonDashboardPage } from './pages/SalonDashboardPage';
import { SalonCustomersPage } from './pages/SalonCustomersPage';
import { SalonVisitsPage } from './pages/SalonVisitsPage';
import { SalonRewardsPage } from './pages/SalonRewardsPage';
import { SalonQrPosterPage } from './pages/SalonQrPosterPage';
import { SalonSettingsPage } from './pages/SalonSettingsPage';
import { CustomerSalonScanPage } from './pages/CustomerSalonScanPage';
import { CustomerCardPage } from './pages/CustomerCardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center text-champagne-300">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole && user?.role !== 'superadmin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export const App = () => {
  return (
    <Routes>
      {/* Public Landing & Auth */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register-salon" element={<RegisterSalonPage />} />

      {/* Public Customer QR Code Scanning & Loyalty Pass */}
      <Route path="/s/:salonSlug" element={<CustomerSalonScanPage />} />
      <Route path="/card/:token" element={<CustomerCardPage />} />

      {/* Salon Owner Protected Dashboard Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <SalonDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/customers"
        element={
          <ProtectedRoute>
            <SalonCustomersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/visits"
        element={
          <ProtectedRoute>
            <SalonVisitsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/rewards"
        element={
          <ProtectedRoute>
            <SalonRewardsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/qr-poster"
        element={
          <ProtectedRoute>
            <SalonQrPosterPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/settings"
        element={
          <ProtectedRoute>
            <SalonSettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Platform Superadmin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="superadmin">
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default App;
