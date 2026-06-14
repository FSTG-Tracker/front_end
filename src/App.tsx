import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AttendancePage } from './pages/AttendancePage';
import { AttendanceStatusPage } from './pages/AttendanceStatusPage';
import { CameraScanPage } from './pages/CameraScanPage';
import { SeancesPage } from './pages/SeancesPage';
import { AbsencesPage } from './pages/AbsencesPage';
import { UniversityManagementPage } from './pages/UniversityManagementPage';
import { TimetablePage } from './pages/TimetablePage';
import { FaceRegistrationPage } from './pages/FaceRegistrationPage';
import { DocsPage } from './pages/DocsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="absences" element={<AbsencesPage />} />

              <Route path="timetable" element={<TimetablePage />} />

              <Route element={<ProtectedRoute roles={['ADMIN', 'PROFESSEUR']} />}>
                <Route path="seances" element={<SeancesPage />} />
                <Route path="attendance" element={<AttendancePage />} />
                <Route path="attendance/camera" element={<CameraScanPage />} />
                <Route path="attendance/status" element={<AttendanceStatusPage />} />
              </Route>

              <Route element={<ProtectedRoute roles={['ADMIN']} />}>
                <Route path="management" element={<UniversityManagementPage />} />
                <Route path="face-registration" element={<FaceRegistrationPage />} />
                <Route path="docs" element={<DocsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
