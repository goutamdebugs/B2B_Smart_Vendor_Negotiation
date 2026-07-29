// pages/vendor/Dashboard.jsx
import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/axios';
import { downloadReport } from '../../utils/download'; // utility for PDF download

export default function VendorDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [myQuotes, setMyQuotes] = useState([]);
  
  // State for PDF download
  const [downloadYear, setDownloadYear] = useState(new Date().getFullYear());
  const [downloadMonth, setDownloadMonth] = useState(new Date().getMonth() + 1);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    // 1. Fetch available purchase requests
    api.get('/purchase-requests/open')
      .then(({ data }) => {
        if (data.Success) {
          setRequests(data.Result || []);
        }
      })
      .catch((err) => console.error("Error fetching PRs:", err));

    // 2. Fetch vendor's own quotes
    api.get('/quotes/my-quotes')
      .then(({ data }) => {
        if (data.Success) {
          setMyQuotes(data.Result || []);
        }
      })
      .catch((err) => console.error("Error fetching my quotes:", err));
  }, []);

  // Handle PDF download
  const handleDownload = async (e) => {
    e.preventDefault();
    setDownloading(true);
    setDownloadError('');
    try {
      await downloadReport(downloadYear, downloadMonth);
    } catch (err) {
      setDownloadError(err.message || 'Failed to download PDF');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Vendor Dashboard</h1>

      {/* ---------- PDF Download Section ---------- */}
      <div className="mb-8 p-4 bg-white rounded shadow border">
        <h2 className="text-xl font-bold mb-3">Download Report</h2>
        <form onSubmit={handleDownload} className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Year</label>
            <input
              type="number"
              min="2000"
              max={new Date().getFullYear()}
              value={downloadYear}
              onChange={(e) => setDownloadYear(parseInt(e.target.value) || 2000)}
              className="mt-1 block w-28 border rounded px-2 py-1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Month</label>
            <select
              value={downloadMonth}
              onChange={(e) => setDownloadMonth(parseInt(e.target.value))}
              className="mt-1 block w-32 border rounded px-2 py-1"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {new Date(2000, m - 1).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={downloading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {downloading ? 'Generating...' : 'Download PDF'}
          </button>
        </form>
        {downloadError && <p className="text-red-500 text-sm mt-2">{downloadError}</p>}
      </div>

      {/* ---------- Available Purchase Requests ---------- */}
      <div className="mb-10">
        <h2 className="text-xl font-bold mb-4 border-b pb-2">Available Purchase Requests</h2>
        {requests.length === 0 ? (
          <p className="text-gray-500">No open requests available at the moment.</p>
        ) : (
          <div className="grid gap-4">
            {requests.map(pr => (
              <div key={pr.id} className="bg-white p-4 rounded shadow border">
                <h3 className="font-semibold text-lg">{pr.title || `Request #${pr.id}`}</h3>
                <p className="text-sm text-gray-600 mb-4">{pr.description}</p>
                <div>
                  <Link
                    to={`/vendor/submit-quote/${pr.id}`}
                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition"
                  >
                    Submit Quote
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---------- My Submitted Quotes ---------- */}
      <div>
        <h2 className="text-xl font-bold mb-4 border-b pb-2">My Submitted Quotes</h2>
        {myQuotes.length === 0 ? (
          <p className="text-gray-500">You haven't submitted any quotes yet.</p>
        ) : (
          <div className="grid gap-4">
            {myQuotes.map(quote => {
              const status = quote.status ? quote.status.toLowerCase() : 'pending';
              const isNegotiating = status === 'selected' || status === 'negotiating' || status === 'active';

              return (
                <div key={quote.id} className="bg-gray-50 p-4 rounded shadow border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="font-semibold">Quote for PR #{quote.purchaseRequestId}</p>
                    <p className="text-gray-700">My Proposed Price: <span className="font-medium">${quote.price}</span></p>
                    <span className={`text-xs px-2 py-1 rounded inline-block mt-2 uppercase font-semibold ${
                      isNegotiating ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'
                    }`}>
                      {status}
                    </span>
                  </div>
                  <div>
                    {isNegotiating ? (
                      <button
                        onClick={() => navigate(`/chat/${quote.id}`)}
                        className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 shadow flex items-center gap-2 transition"
                      >
                        💬 Open Chat
                      </button>
                    ) : (
                      <span className="text-sm text-gray-500 italic">Waiting for buyer's response...</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}