import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { purchaseRequestApi } from '../../api/purchaseRequest.api';
import { categoryApi } from '../../api/category.api';

const CreatePurchaseRequest = () => {
  const navigate = useNavigate();
  

  const [categories, setCategories] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');


  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    unit: '',
    requiredByDate: ''
  });

  
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryApi.getAllCatagories();
        setCategories(data);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    fetchCategories();
  }, []);


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  
  const handleCategoryClick = (categoryId) => {
    if (selectedCategoryIds.includes(categoryId)) {
      setSelectedCategoryIds(selectedCategoryIds.filter(id => id !== categoryId));
    } else {
      setSelectedCategoryIds([...selectedCategoryIds, categoryId]);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (selectedCategoryIds.length === 0) {
      setError('Please select at least one category from the left menu.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        quantity: Number(formData.quantity),
        unit: formData.unit,
        requiredByDate: new Date(formData.requiredByDate).toISOString(),
        categoryIds: selectedCategoryIds
      };

      await purchaseRequestApi.createRequest(payload);
      alert('Purchase request created successfully!');
      navigate('/buyer/requests');
      
    } catch (err) {
      setError('Failed to create request. Please check your inputs.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* LEFT SIDE: Categories */}
        <div className="md:w-1/3 bg-gray-50 rounded-lg border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">Select Categories <span className="text-red-500">*</span></h3>
          <p className="text-sm text-gray-500 mb-4">Click to select one or multiple categories</p>
          
          <div className="space-y-3">
            {categories.map((category) => {
              const isSelected = selectedCategoryIds.includes(category.id);
              
              return (
                <div 
                  key={category.id} 
                  onClick={() => handleCategoryClick(category.id)}
                  className={`p-3 rounded-md border cursor-pointer transition-all duration-200 ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-50 shadow-sm' 
                      : 'border-gray-200 bg-white hover:bg-gray-100'
                  }`}
                >
                  <div className={`font-medium ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>
                    {isSelected && <span className="mr-1">✓</span>} {category.name}
                  </div>
                  <div className="text-sm text-gray-500 mt-0.5">{category.description}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT SIDE: Form */}
        <div className="md:w-2/3 bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Create New Purchase Request</h2>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-md mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                name="title" 
                value={formData.title} 
                onChange={handleChange} 
                required 
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea 
                name="description" 
                value={formData.description} 
                onChange={handleChange} 
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity <span className="text-red-500">*</span></label>
                <input 
                  type="number" 
                  name="quantity" 
                  value={formData.quantity} 
                  onChange={handleChange} 
                  required 
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit (e.g. kg, pcs) <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  name="unit" 
                  value={formData.unit} 
                  onChange={handleChange} 
                  required 
                  placeholder="e.g., Laptops, kg"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Required By Date <span className="text-red-500">*</span></label>
              <input 
                type="date" 
                name="requiredByDate" 
                value={formData.requiredByDate} 
                onChange={handleChange} 
                required 
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full py-2.5 px-4 rounded-md text-white font-medium ${
                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              } transition-colors duration-200`}
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
};

export default CreatePurchaseRequest;