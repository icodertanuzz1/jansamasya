import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import ExploreComplaintsPage from './pages/ExploreComplaintsPage';
import MapPage from './pages/MapPage';
import ReportComplaintPage from './pages/ReportComplaintPage';
import ComplaintDetailPage from './pages/ComplaintDetailPage';
import CitizenDashboardPage from './pages/CitizenDashboardPage';
import OfficerDashboardPage from './pages/OfficerDashboardPage';
import LocalAdminDashboardPage from './pages/LocalAdminDashboardPage';
import SuperAdminDashboardPage from './pages/SuperAdminDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/explore" element={<ExploreComplaintsPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/complaints/:id" element={<ComplaintDetailPage />} />

              <Route
                path="/report"
                element={
                  <ProtectedRoute>
                    <ReportComplaintPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/citizen"
                element={
                  <ProtectedRoute allowedRoles={['CITIZEN', 'SUPER_ADMIN']}>
                    <CitizenDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/officer"
                element={
                  <ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN']}>
                    <OfficerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/local-admin"
                element={
                  <ProtectedRoute allowedRoles={['LOCAL_ADMIN', 'SUPER_ADMIN']}>
                    <LocalAdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/super-admin"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                    <SuperAdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
