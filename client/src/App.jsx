import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './componants/ProtectedRoute';
import DashboardLayout from './componants/layout/DashboardLayout';
import Login from './pages/Login';
import BuyerDashboard from './pages/buyers/BuyerDashboard';
import VendorDashboard from './pages/vendors/VendorDashboard';
import BuyerRequests from './pages/buyers/BuyerRequests';
import CreatePurchaseRequest from './pages/buyers/CreatePurchaseRequest';
import "./index.css"


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          <Route path="/login" element={<Login />} />


          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* ----- BUYER ROUTES ----- */}
          <Route
            path="/buyer"
            element={
              <ProtectedRoute allowedRole="buyer">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >

            <Route path="dashboard" element={<BuyerDashboard />} />
            <Route path="requests" element={<BuyerRequests />} />
            <Route path="requests/new" element={<CreatePurchaseRequest />} />
          </Route>


          <Route
            path="/vendor"
            element={
              <ProtectedRoute allowedRole="vendor">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<VendorDashboard />} />
          </Route>

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;