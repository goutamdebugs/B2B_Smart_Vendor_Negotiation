import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/axios';

export default function CreatePurchaseRequest() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [form, setForm] = useState({
    title: '',
    description: '',
    quantity: 1,
    unit: 'pcs',
    requiredByDate: '',
    categoryIds: [],
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        if (data && data.Success && Array.isArray(data.Result)) {
          setCategories(data.Result);
        } else if (Array.isArray(data)) {
          // fallback in case the endpoint returns array directly
          setCategories(data);
        } else {
          setCategories([]);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
        setCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryChange = (catId) => {
    setForm(prev => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(catId)
        ? prev.categoryIds.filter(id => id !== catId)
        : [...prev.categoryIds, catId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.categoryIds.length === 0) {
      alert('Please select at least one category');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/purchase-requests', {
        ...form,
        requiredByDate: new Date(form.requiredByDate).toISOString(),
      });
      navigate('/buyer/dashboard');
    } catch (err) {
      alert('Failed to create purchase request: ' + (err.response?.data?.Error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Create Purchase Request</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Title</label>
          <input
            type="text"
            className="w-full border p-2 rounded"
            value={form.title}
            onChange={e => setForm({...form, title: e.target.value})}
            required
          />
        </div>
        <div>
          <label className="block mb-1">Description</label>
          <textarea
            className="w-full border p-2 rounded"
            value={form.description}
            onChange={e => setForm({...form, description: e.target.value})}
          />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block mb-1">Quantity</label>
            <input
              type="number"
              className="w-full border p-2 rounded"
              value={form.quantity}
              onChange={e => setForm({...form, quantity: Number(e.target.value)})}
              required
            />
          </div>
          <div className="flex-1">
            <label className="block mb-1">Unit</label>
            <input
              type="text"
              className="w-full border p-2 rounded"
              value={form.unit}
              onChange={e => setForm({...form, unit: e.target.value})}
              required
            />
          </div>
        </div>
        <div>
          <label className="block mb-1">Required By Date</label>
          <input
            type="date"
            className="w-full border p-2 rounded"
            value={form.requiredByDate}
            onChange={e => setForm({...form, requiredByDate: e.target.value})}
            required
          />
        </div>
        <div>
          <label className="block mb-2">Categories</label>
          {loadingCategories ? (
            <p>Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-gray-500">No categories available.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {categories.map(cat => (
                <label key={cat.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.categoryIds.includes(cat.id)}
                    onChange={() => handleCategoryChange(cat.id)}
                  />
                  {cat.name}
                </label>
              ))}
            </div>
          )}
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          disabled={submitting}
        >
          {submitting ? 'Creating...' : 'Create'}
        </button>
      </form>
    </div>
  );
}