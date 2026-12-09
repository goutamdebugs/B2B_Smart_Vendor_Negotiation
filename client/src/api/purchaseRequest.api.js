import axiosClient from './api';

export const purchaseRequestApi = {
  
  // 1. Create a new purchase request (Buyer only)
  createRequest: async (requestData) => {
    // requestData will contain: title, description, quantity, unit, requiredByDate, categoryIds
    const response = await axiosClient.post('/purchase-requests', requestData);
    return response.data.Result; 
  },

  // 2. Get all purchase requests for the logged-in buyer
  getMyRequests: async () => {
    const response = await axiosClient.get('/purchase-requests/my');
    return response.data.Result; // Returns an array of requests
  },

  // 3. Get all open requests (Usually for Vendors to view and bid on)
  getOpenRequests: async () => {
    const response = await axiosClient.get('/purchase-requests/open');
    return response.data.Result; // Returns an array of requests
  },

  // 4. Get a specific purchase request by its ID
  getRequestById: async (id) => {
    const response = await axiosClient.get(`/purchase-requests/${id}`);
    return response.data.Result; 
  }
};