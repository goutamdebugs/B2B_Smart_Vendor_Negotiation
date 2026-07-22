import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function BuyerDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        // ✅ সঠিক এন্ডপয়েন্ট: /purchase-requests/my (যা শুধু লগইন করা বায়ারের রিকোয়েস্ট আনবে)
        const response = await api.get('/purchase-requests/my');
        
        const resData = response.data;
        
        // ব্যাকএন্ডের ResponseDto এবং asyncHandler স্ট্রাকচার হ্যান্ডেল করার জন্য
        if (resData && resData.Success) {
          setRequests(resData.Result || []);
        } else if (Array.isArray(resData)) {
          setRequests(resData);
        }
      } catch (err) {
        console.error('Failed to fetch purchase requests:', err);
        setError('Failed to load purchase requests. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyRequests();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-600">Loading Buyer Dashboard...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Buyer Dashboard</h1>
        <Link 
          to="/buyer/create-request" 
          className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 text-sm font-medium"
        >
          + Create Purchase Request
        </Link>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

      {requests.length === 0 ? (
        <div className="bg-white p-8 rounded shadow text-center text-gray-500">
          <p className="mb-2">You haven't created any purchase requests yet.</p>
          <Link to="/buyer/create-request" className="text-blue-600 underline text-sm">
            Create your first request now
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((pr) => (
            <div key={pr.id} className="bg-white p-4 rounded shadow border border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-lg text-gray-800">{pr.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{pr.description}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Quantity: <span className="font-medium text-gray-600">{pr.quantity} {pr.unit}</span> | 
                  Status: <span className="font-medium text-blue-600 uppercase">{pr.status || 'Open'}</span>
                </p>
              </div>
              <div>
                <Link 
                  to={`/buyer/quotes/${pr.id}`} 
                  className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 shadow-sm"
                >
                  View Quotes
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}