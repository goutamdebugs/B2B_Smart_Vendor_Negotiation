import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function QuoteComparison() {
  const { prId } = useParams();
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const { data } = await api.get(`/quotes/purchase-request/${prId}`);
        if (data && data.Success) {
          setQuotes(data.Result || []);
        }
      } catch (err) {
        console.error("Failed to fetch quotes:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotes();
  }, [prId]);

  const handleSelectQuote = async (quoteId) => {
    try {
      // কোট সিলেক্ট করার জন্য API কল
      const response = await api.post('/quotes/select', { quoteId });
      
      // সাকসেস হলে সরাসরি চ্যাট পেজে রিডাইরেক্ট করা
      if (response.data && response.data.Success) {
        navigate(`/chat/${quoteId}`);
      } else {
        // যদি ব্যাকএন্ড থেকে সরাসরি রুম আইডি বা অন্য কিছু রিটার্ন করে
        navigate(`/chat/${quoteId}`);
      }
    } catch (err) {
      console.error("Error selecting quote:", err);
      alert('Failed to select quote. Please try again.');
    }
  };

  if (loading) {
    return <div className="p-4 text-center">Loading quotes...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Quotes for PR #{prId}</h1>
      {quotes.length === 0 ? (
        <p className="text-gray-500">No quotes yet.</p>
      ) : (
        <div className="grid gap-4">
          {quotes.map(q => {
            const status = q.status ? q.status.toLowerCase() : '';
            const isSelected = status === 'selected' || status === 'negotiating';

            return (
              <div key={q.id} className="bg-white p-4 rounded shadow flex justify-between items-center border">
                <div>
                  <p className="font-semibold text-lg">Vendor: {q.vendor?.companyName || q.vendorName || 'Unknown'}</p>
                  <p className="text-gray-700">Price: ${q.price}</p>
                  <p className="text-sm text-gray-600">Delivery: {q.deliveryTerms || 'N/A'}</p>
                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded inline-block mt-2 uppercase font-medium">
                    {q.status}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* স্ট্যাটাস submitted বা open হলে সিলেক্ট করার বাটন দেখাবে */}
                  {status === 'submitted' && (
                    <button
                      onClick={() => handleSelectQuote(q.id)}
                      className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 shadow"
                    >
                      Select Quote
                    </button>
                  )}

                  {/* স্ট্যাটাস selected বা negotiating হলে চ্যাটে যাওয়ার বাটন দেখাবে */}
                  {isSelected && (
                    <button
                      onClick={() => navigate(`/chat/${q.id}`)}
                      className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 shadow"
                    >
                      💬 Open Chat
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}