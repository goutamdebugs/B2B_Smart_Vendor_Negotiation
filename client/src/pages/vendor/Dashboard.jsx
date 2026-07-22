import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/axios';

export default function VendorDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [requests, setRequests] = useState([]);
  const [myQuotes, setMyQuotes] = useState([]); // ভেন্ডরের সাবমিট করা কোট রাখার স্টেট

  useEffect(() => {
    // ১. Available Purchase Requests ফেচ করা
    api.get('/purchase-requests/open')
      .then(({ data }) => {
        if (data.Success) {
          setRequests(data.Result || []);
        }
      })
      .catch((err) => console.error("Error fetching PRs:", err));

    // ২. Vendor এর নিজের সাবমিট করা কোট ফেচ করা
    // (নোট: আপনার ব্যাকএন্ড রাউটের নামের সাথে মিলিয়ে '/quotes/my-quotes' বা সঠিক নাম দিন)
    api.get('/quotes/my-quotes')
      .then(({ data }) => {
        if (data.Success) {
          setMyQuotes(data.Result || []);
        }
      })
      .catch((err) => console.error("Error fetching my quotes:", err));
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Vendor Dashboard</h1>

      {/* ---------------- প্রথম সেকশন: Available Purchase Requests ---------------- */}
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

      {/* ---------------- দ্বিতীয় সেকশন: My Submitted Quotes ---------------- */}
      <div>
        <h2 className="text-xl font-bold mb-4 border-b pb-2">My Submitted Quotes</h2>
        {myQuotes.length === 0 ? (
          <p className="text-gray-500">You haven't submitted any quotes yet.</p>
        ) : (
          <div className="grid gap-4">
            {myQuotes.map(quote => {
              const status = quote.status ? quote.status.toLowerCase() : 'pending';
              // বায়ার কোট সিলেক্ট করলে স্ট্যাটাস সাধারণত 'selected', 'negotiating' বা 'active' হয়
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

                  {/* চ্যাট বাটন (শুধুমাত্র যদি বায়ার সিলেক্ট করে থাকে) */}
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