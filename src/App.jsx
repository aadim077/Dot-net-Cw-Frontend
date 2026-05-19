import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';

import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/Admin/AdminDashboard';
import FinancialReports from './pages/Admin/FinancialReports';
import StaffManagement from './pages/Admin/StaffManagement';
import VendorManagement from './pages/Admin/VendorManagement';
import PartsManagement from './pages/Admin/PartsManagement';
import PurchaseInvoices from './pages/Admin/PurchaseInvoices';

import StaffLayout from './layouts/StaffLayout';
import StaffDashboard from './pages/Staff/StaffDashboard';
import CustomerRegistration from './pages/Staff/CustomerRegistration';
import SalesDesk from './pages/Staff/SalesDesk';
import CustomerSearch from './pages/Staff/CustomerSearch';
import CustomerHistory from './pages/Staff/CustomerHistory';

import CustomerLayout from './layouts/CustomerLayout';
import CustomerDashboard from './pages/Customer/CustomerDashboard';
import CustomerProfile from './pages/Customer/CustomerProfile';
import CustomerVehicles from './pages/Customer/CustomerVehicles';
import CustomerShop from './pages/Customer/CustomerShop';
import CustomerAppointments from './pages/Customer/CustomerAppointments';
import CustomerUnavailableParts from './pages/Customer/CustomerUnavailableParts';
import CustomerReviews from './pages/Customer/CustomerReviews';
import CustomerHistoryView from './pages/Customer/CustomerHistoryView';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e1e2e',
              color: '#e2e8f0',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontSize: '0.875rem',
            },
          }}
        />
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="vendors" element={<VendorManagement />} />
            <Route path="parts" element={<PartsManagement />} />
            <Route path="purchase-invoices" element={<PurchaseInvoices />} />
            <Route path="reports" element={<FinancialReports />} />
          </Route>

          {/* Staff routes */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['Staff', 'Admin']}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StaffDashboard />} />
            <Route path="register-customer" element={<CustomerRegistration />} />
            <Route path="sales" element={<SalesDesk />} />
            <Route path="search" element={<CustomerSearch />} />
            <Route path="history" element={<CustomerHistory />} />
          </Route>

          {/* Customer routes */}
          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={['Customer']}>
                <CustomerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CustomerDashboard />} />
            <Route path="profile" element={<CustomerProfile />} />
            <Route path="vehicles" element={<CustomerVehicles />} />
            <Route path="shop" element={<CustomerShop />} />
            <Route path="appointments" element={<CustomerAppointments />} />
            <Route path="unavailable-parts" element={<CustomerUnavailableParts />} />
            <Route path="reviews" element={<CustomerReviews />} />
            <Route path="history" element={<CustomerHistoryView />} />
          </Route>

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
