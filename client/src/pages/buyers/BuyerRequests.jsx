import { useEffect, useState } from "react";
import { purchaseRequestApi } from "../../api/purchaseRequest.api";
import { Link } from "react-router-dom";

export default function BuyerRequests() {
  const [myRequests, setMyRequests] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const data = await purchaseRequestApi.getMyRequests();
        setMyRequests(data);
      } catch (error) {
        console.error(error);
        setError("Failed to fetch your purchase requests.");
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  console.log(myRequests);

  if (loading) return <div className="text-center py-10 text-gray-500">Loading your requests...</div>;
  if (error) return <div className="text-center py-10 text-red-600">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Purchase Requests</h2>
        <Link
          to="/buyer/requests/new"
          className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm transition-colors"
        >
          + Create New Request
        </Link>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {myRequests.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            You have not created any purchase requests yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Description</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Quantity</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Required By</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {myRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-700">#{req.id}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{req.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{req.description}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {req.quantity} 
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {new Date(req.requiredByDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                          req.status === "open"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}