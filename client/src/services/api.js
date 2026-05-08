import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:5000',
});

export default api;

export const checkMeetingId = async (meetingId) => {
  try {
    const response = await api.post(`/api/v1/meet/validateMeetingId/${meetingId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const meetingIdExists = async (meetingId) => {
  try {
    const response = await api.get(`/api/v1/meet/checkMeetingIdExists/${meetingId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
