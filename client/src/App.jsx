import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import BuyerDashboard from './pages/buyer/Dashboard';
import CreatePurchaseRequest from './pages/buyer/CreatePurchaseRequest';
import QuoteComparison from './pages/buyer/QuoteComparison';
import VendorDashboard from './pages/vendor/Dashboard';
import SubmitQuote from './pages/vendor/SubmitQuote';
import Chat from './pages/chat/Chat';
import './index.css';

function ProtectedRoute({ userType }) {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (userType && user.userType !== userType) return <Navigate to="/login" />;
  return <Outlet />;
}

function Layout() {
  return (
    <>
      <Navbar />
      <div className="pt-16"> {/* offset for fixed navbar? we can keep simple */}
        <Outlet />
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            {/* Buyer routes */}
            <Route element={<ProtectedRoute userType="buyer" />}>
              <Route path="/buyer/dashboard" element={<BuyerDashboard />} />
              <Route path="/buyer/create-pr" element={<CreatePurchaseRequest />} />
              <Route path="/buyer/quotes/:prId" element={<QuoteComparison />} />
            </Route>
            {/* Vendor routes */}
            <Route element={<ProtectedRoute userType="vendor" />}>
              <Route path="/vendor/dashboard" element={<VendorDashboard />} />
              <Route path="/vendor/submit-quote/:prId" element={<SubmitQuote />} />
            </Route>
            {/* Chat accessible by both roles (protected) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/chat/:quoteId" element={<Chat />} />
            </Route>
            <Route path="*" element={<Navigate to="/login" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}