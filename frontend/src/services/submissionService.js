import API from '../api/axios';

// @desc    Submit a project (Student)
export const submitProject = async (formData) => {
  const { data } = await API.post('/submissions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

// @desc    Get my submissions (Student)
export const getMySubmissions = async () => {
  const { data } = await API.get('/submissions/my');
  return data;
};

// @desc    Get all submissions (Faculty)
export const getAllSubmissions = async () => {
  const { data } = await API.get('/submissions');
  return data;
};

// @desc    Get submission by ID
export const getSubmissionById = async (id) => {
  const { data } = await API.get(`/submissions/${id}`);
  return data;
};

// @desc    Get submissions by project ID (Faculty)
export const getSubmissionsByProject = async (projectId) => {
  const { data } = await API.get(`/submissions/project/${projectId}`);
  return data;
};

// @desc    Get version history for a submission
export const getSubmissionVersions = async (id) => {
  const { data } = await API.get(`/submissions/${id}/versions`);
  return data;
};
