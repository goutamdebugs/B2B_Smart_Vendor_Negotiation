import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function BuyerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[200px] text-gray-500">
        Please Login To Get Profile
      </div>
    );
  }

  const handelLockOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Profile Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 md:p-8">
        <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-200 pb-4 mb-6">
          Profile Information
        </h2>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-500 w-32">Full Name</span>
            <span className="text-gray-800 font-medium">
              {user.firstName} {user.lastName}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-500 w-32">Email</span>
            <span className="text-gray-800">{user.email}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center py-2">
            <span className="text-sm font-medium text-gray-500 w-32">Active Status</span>
            <span
              className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                user.isActive
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {user.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
          <button
            onClick={handelLockOut}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors shadow-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}