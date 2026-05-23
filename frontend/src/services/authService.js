import API from '../api/axios';

// @desc    Login user
export const loginUser = async (email, password) => {
  const { data } = await API.post('/auth/login', { email, password });
  return data;
};

// @desc    Register new user
export const registerUser = async (name, email, password, role) => {
  const { data } = await API.post('/auth/register', { name, email, password, role });
  return data;
};

// @desc    Get user profile
export const getUserProfile = async () => {
  const { data } = await API.get('/auth/profile');
  return data;
};
