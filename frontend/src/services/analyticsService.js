import API from '../api/axios';

// @desc    Get analytics data
export const getAnalytics = async () => {
  const { data } = await API.get('/analytics');
  return data;
};
