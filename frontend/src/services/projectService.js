import API from '../api/axios';

// @desc    Get all projects
export const getAllProjects = async () => {
  const { data } = await API.get('/projects');
  return data;
};

// @desc    Get single project by ID
export const getProjectById = async (id) => {
  const { data } = await API.get(`/projects/${id}`);
  return data;
};

// @desc    Create a new project (Faculty only)
export const createProject = async (projectData) => {
  const { data } = await API.post('/projects', projectData);
  return data;
};

// @desc    Update a project (Faculty only)
export const updateProject = async (id, projectData) => {
  const { data } = await API.put(`/projects/${id}`, projectData);
  return data;
};

// @desc    Delete a project (Faculty only)
export const deleteProject = async (id) => {
  const { data } = await API.delete(`/projects/${id}`);
  return data;
};
