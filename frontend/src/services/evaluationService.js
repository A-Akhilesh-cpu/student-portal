import API from '../api/axios';

// @desc    Create evaluation (Faculty)
export const createEvaluation = async (evaluationData) => {
  const { data } = await API.post('/evaluations', evaluationData);
  return data;
};

// @desc    Get all evaluations (Faculty)
export const getAllEvaluations = async () => {
  const { data } = await API.get('/evaluations');
  return data;
};

// @desc    Update evaluation (Faculty)
export const updateEvaluation = async (id, evaluationData) => {
  const { data } = await API.put(`/evaluations/${id}`, evaluationData);
  return data;
};

// @desc    Get evaluation by submission ID
export const getEvaluationBySubmission = async (submissionId) => {
  const { data } = await API.get(`/evaluations/submission/${submissionId}`);
  return data;
};
