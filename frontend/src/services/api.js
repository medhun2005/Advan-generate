import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const campaignAPI = {
  generateCampaign: async (formData) => {
    const response = await api.post('/campaigns/generate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getCampaign: async (id) => {
    const response = await api.get(`/campaigns/${id}`);
    return response.data;
  },

  getAllCampaigns: async () => {
    const response = await api.get('/campaigns');
    return response.data;
  },

  remixCampaign: async (id, promptModification) => {
    const response = await api.post(`/campaigns/${id}/remix`, { promptModification });
    return response.data;
  },

  updateComposite: async (id, updates) => {
    const response = await api.put(`/campaigns/${id}/composite`, updates);
    return response.data;
  },

  deleteCampaign: async (id) => {
    const response = await api.delete(`/campaigns/${id}`);
    return response.data;
  },
};

export const getImageUrl = (path) => {
  if (!path) return null;
  return `http://localhost:5000${path}`;
};

export default api;
