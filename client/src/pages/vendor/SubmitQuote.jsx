import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/axios';

export default function SubmitQuote() {
  const { prId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [price, setPrice] = useState('');
  const [deliveryTerms, setDeliveryTerms] = useState('');
  const [remarks, setRemarks] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/quotes', {
        purchaseRequestId: Number(prId),
        price: Number(price),
        deliveryTerms,
        remarks,
      });
      navigate('/vendor/dashboard');
    } catch (err) {
      alert('Failed to submit quote');
    }
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <h1 className="text-xl font-bold mb-4">Submit Quote for PR #{prId}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Price ($)</label>
          <input type="number" className="w-full border p-2 rounded" value={price} onChange={e => setPrice(e.target.value)} required />
        </div>
        <div>
          <label className="block mb-1">Delivery Terms</label>
          <input type="text" className="w-full border p-2 rounded" value={deliveryTerms} onChange={e => setDeliveryTerms(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">Remarks</label>
          <textarea className="w-full border p-2 rounded" value={remarks} onChange={e => setRemarks(e.target.value)} />
        </div>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Submit Quote</button>
      </form>
    </div>
  );
}