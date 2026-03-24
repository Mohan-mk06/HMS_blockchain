import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import WalletConnect from './pages/auth/WalletConnect';
import DashboardLayout from './components/shared/DashboardLayout';

// Patient Dashboard Pages
import HealthSummary from './pages/patient/HealthSummary';
import MedicalRecords from './pages/patient/MedicalRecords';
import Appointments from './pages/patient/Appointments';
import AccessRequests from './pages/patient/AccessRequests';
import LabTests from './pages/patient/LabTests';
import PatientInsuranceClaims from './pages/patient/InsuranceClaims';
import HealthCamps from './pages/patient/HealthCamps';
import MedicineConfirmations from './pages/patient/MedicineConfirmations';
import EmergencyLogs from './pages/patient/EmergencyLogs';
import ProfileSettings from './pages/patient/ProfileSettings';

// Doctor Dashboard Pages
import PatientSearch from './pages/doctor/PatientSearch';
import DoctorAccessRequests from './pages/doctor/DoctorAccessRequests';
import ApprovedPatients from './pages/doctor/ApprovedPatients';
import Consultations from './pages/doctor/Consultations';
import DoctorLabOrders from './pages/doctor/DoctorLabOrders';
import DoctorLabResults from './pages/doctor/DoctorLabResults';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorEmergencyAccess from './pages/doctor/DoctorEmergencyAccess';
import DoctorProfileSettings from './pages/doctor/DoctorProfileSettings';

// Lab Dashboard Pages
import LabOrders from './pages/lab/LabOrders';
import LabReports from './pages/lab/LabReports';
import LabProfile from './pages/lab/LabProfile';

// Insurance Dashboard Pages
import CompanyInsuranceClaims from './pages/insurance/InsuranceClaims';
import InsuranceAnalytics from './pages/insurance/InsuranceAnalytics';
import InsuranceProfile from './pages/insurance/InsuranceProfile';

// Admin Dashboard Pages
import AdminApprovals from './pages/admin/AdminApprovals';
import AdminUsers from './pages/admin/AdminUsers';
import AdminLogs from './pages/admin/AdminLogs';
import AdminStats from './pages/admin/AdminStats';

// Government Dashboard Pages
import GovernmentCamps from './pages/government/GovernmentCamps';
import GovernmentMedicines from './pages/government/GovernmentMedicines';
import GovernmentAnalytics from './pages/government/GovernmentAnalytics';
import GovernmentAudits from './pages/government/GovernmentAudits';
import GovernmentProfile from './pages/government/GovernmentProfile';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && (!user.role || !allowedRoles.includes(user.role))) return <Navigate to="/unauthorized" />;

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/:role/wallet" element={<WalletConnect />} />

      {/* Patient Routes */}
      <Route element={<DashboardLayout />}>
        <Route path="/patient/dashboard" element={<ProtectedRoute allowedRoles={['patient']}><HealthSummary /></ProtectedRoute>} />
        <Route path="/patient/records" element={<ProtectedRoute allowedRoles={['patient']}><MedicalRecords /></ProtectedRoute>} />
        <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['patient']}><Appointments /></ProtectedRoute>} />
        <Route path="/patient/access-requests" element={<ProtectedRoute allowedRoles={['patient']}><AccessRequests /></ProtectedRoute>} />
        <Route path="/patient/labs" element={<ProtectedRoute allowedRoles={['patient']}><LabTests /></ProtectedRoute>} />
        <Route path="/patient/insurance" element={<ProtectedRoute allowedRoles={['patient']}><PatientInsuranceClaims /></ProtectedRoute>} />
        <Route path="/patient/camps" element={<ProtectedRoute allowedRoles={['patient']}><HealthCamps /></ProtectedRoute>} />
        <Route path="/patient/medicines" element={<ProtectedRoute allowedRoles={['patient']}><MedicineConfirmations /></ProtectedRoute>} />
        <Route path="/patient/emergency" element={<ProtectedRoute allowedRoles={['patient']}><EmergencyLogs /></ProtectedRoute>} />
        <Route path="/patient/settings" element={<ProtectedRoute allowedRoles={['patient']}><ProfileSettings /></ProtectedRoute>} />

        {/* Stub Patient fallback */}
        <Route path="/patient/*" element={<ProtectedRoute allowedRoles={['patient']}><HealthSummary /></ProtectedRoute>} />

        <Route path="/doctor/search" element={<ProtectedRoute allowedRoles={['doctor']}><PatientSearch /></ProtectedRoute>} />
        <Route path="/doctor/access-requests" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAccessRequests /></ProtectedRoute>} />
        <Route path="/doctor/patients" element={<ProtectedRoute allowedRoles={['doctor']}><ApprovedPatients /></ProtectedRoute>} />
        <Route path="/doctor/consultations" element={<ProtectedRoute allowedRoles={['doctor']}><Consultations /></ProtectedRoute>} />
        <Route path="/doctor/lab-orders" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorLabOrders /></ProtectedRoute>} />
        <Route path="/doctor/lab-results" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorLabResults /></ProtectedRoute>} />
        <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />
        <Route path="/doctor/emergency" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorEmergencyAccess /></ProtectedRoute>} />
        <Route path="/doctor/settings" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorProfileSettings /></ProtectedRoute>} />

        {/* Stub Doctor fallback */}
        <Route path="/doctor/*" element={<ProtectedRoute allowedRoles={['doctor']}><PatientSearch /></ProtectedRoute>} />

        {/* Lab Routes */}
        <Route path="/lab/orders" element={<ProtectedRoute allowedRoles={['lab']}><LabOrders /></ProtectedRoute>} />
        <Route path="/lab/reports" element={<ProtectedRoute allowedRoles={['lab']}><LabReports /></ProtectedRoute>} />
        <Route path="/lab/settings" element={<ProtectedRoute allowedRoles={['lab']}><LabProfile /></ProtectedRoute>} />

        <Route path="/lab/*" element={<ProtectedRoute allowedRoles={['lab']}><LabOrders /></ProtectedRoute>} />

        {/* Insurance Routes */}
        <Route path="/insurance/claims" element={<ProtectedRoute allowedRoles={['insurance']}><CompanyInsuranceClaims /></ProtectedRoute>} />
        <Route path="/insurance/analytics" element={<ProtectedRoute allowedRoles={['insurance']}><InsuranceAnalytics /></ProtectedRoute>} />
        <Route path="/insurance/settings" element={<ProtectedRoute allowedRoles={['insurance']}><InsuranceProfile /></ProtectedRoute>} />

        <Route path="/insurance/*" element={<ProtectedRoute allowedRoles={['insurance']}><CompanyInsuranceClaims /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/approvals" element={<ProtectedRoute allowedRoles={['admin']}><AdminApprovals /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['admin']}><AdminLogs /></ProtectedRoute>} />
        <Route path="/admin/stats" element={<ProtectedRoute allowedRoles={['admin']}><AdminStats /></ProtectedRoute>} />

        <Route path="/admin/*" element={<ProtectedRoute allowedRoles={['admin']}><AdminStats /></ProtectedRoute>} />

        {/* Government Routes */}
        <Route path="/government/camps" element={<ProtectedRoute allowedRoles={['government']}><GovernmentCamps /></ProtectedRoute>} />
        <Route path="/government/medicines" element={<ProtectedRoute allowedRoles={['government']}><GovernmentMedicines /></ProtectedRoute>} />
        <Route path="/government/analytics" element={<ProtectedRoute allowedRoles={['government']}><GovernmentAnalytics /></ProtectedRoute>} />
        <Route path="/government/audits" element={<ProtectedRoute allowedRoles={['government']}><GovernmentAudits /></ProtectedRoute>} />
        <Route path="/government/settings" element={<ProtectedRoute allowedRoles={['government']}><GovernmentProfile /></ProtectedRoute>} />

        <Route path="/government/*" element={<ProtectedRoute allowedRoles={['government']}><GovernmentAnalytics /></ProtectedRoute>} />
      </Route>

      <Route path="/unauthorized" element={<div className="p-8 text-center text-red-500 font-bold">Unauthorized Access</div>} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
