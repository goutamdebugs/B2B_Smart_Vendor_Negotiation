import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginRole, setLoginRole] = useState('buyer');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ email, password }, loginRole);
      if (loginRole === 'buyer') {
        navigate('/buyer/dashboard');
      } else {
        navigate('/vendor/dashboard');
      }
    } catch (error) {
      alert('Login failed! Check credentials.');
    }
  };
   
  


  return (
    
    <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans">
      
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Login to B2B System
        </h2>

    
        <div className="flex gap-3 mb-6 pointer-coarse:cursor-alias">
          <button
            onClick={() => setLoginRole('buyer')}
            className={`flex-1 py-2 px-4 rounded-lg border-2 font-medium transition ${
              loginRole === 'buyer'
                ? 'border-blue-600 bg-blue-50 text-blue-600'
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            I am a Buyer
          </button>
          <button
            onClick={() => setLoginRole('vendor')}
            className={`flex-1 py-2 px-4 rounded-lg border-2 font-medium transition ${
              loginRole === 'vendor'
                ? 'border-blue-600 bg-blue-50 text-blue-600'
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            I am a Vendor
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200"
          >
            Login as {loginRole}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;



