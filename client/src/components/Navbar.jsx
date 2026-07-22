import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow p-4 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <h1 className="font-bold text-lg">ProcureMate</h1>
        {user && (
          <span className="text-sm text-gray-600">
            {user.userType === 'buyer' ? 'Buyer' : 'Vendor'} | {user.email}
          </span>
        )}
      </div>
      <div className="flex gap-4">
        {user && (
          <>
            {user.userType === 'buyer' ? (
              <Link to="/buyer/dashboard" className="text-blue-600 hover:underline">Dashboard</Link>
            ) : (
              <Link to="/vendor/dashboard" className="text-blue-600 hover:underline">Dashboard</Link>
            )}
            <button onClick={handleLogout} className="text-red-500 hover:underline">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}