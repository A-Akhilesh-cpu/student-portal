import API from '../api/axios';

// @desc    Get admin dashboard stats
export const getAdminStats = async () => {
  const { data } = await API.get('/admin/stats');
  return data;
};

// @desc    Get all users
export const getAllUsers = async () => {
  const { data } = await API.get('/admin/users');
  return data;
};

// @desc    Delete a user
export const deleteUser = async (id) => {
  const { data } = await API.delete(`/admin/users/${id}`);
  return data;
};

// @desc    Update user role
export const updateUserRole = async (id, role) => {
  const { data } = await API.put(`/admin/users/${id}/role`, { role });
  return data;
};

// @desc    Get all projects (admin)
export const getAllProjectsAdmin = async () => {
  const { data } = await API.get('/admin/projects');
  return data;
};

// @desc    Delete any project (admin)
export const deleteProjectAdmin = async (id) => {
  const { data } = await API.delete(`/admin/projects/${id}`);
  return data;
};
