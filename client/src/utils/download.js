import api from '../api/axios';

export const downloadReport = async (year, month) => {
  try {
    
    const response = await api.get('/reports/download-pdf', {
      params: { year, month },
      responseType: 'blob', 
    });


    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `report-${year}-${month}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('PDF download failed:', error);
    throw new Error(error.response?.data?.message || 'Failed to download PDF');
  }
};