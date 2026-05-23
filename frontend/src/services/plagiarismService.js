import API from '../api/axios';

// @desc    Check plagiarism for a project
export const checkPlagiarism = async (projectId) => {
  const { data } = await API.get(`/plagiarism/${projectId}`);
  return data;
};
