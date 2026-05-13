import client from './client';

/**
 * Get the currently active attempt for a quiz if it exists.
 * @param {number|string} quizId 
 * @returns {Promise<Object>} The active attempt (contains attemptId)
 */
export const fetchActiveAttemptApi = async (quizId) => {
  const response = await client.get(`/student/quizzes/${quizId}/active-attempt`);
  return response.data;
};

/**
 * Start a new quiz attempt.
 * @param {number|string} quizId 
 * @returns {Promise<Object>} The created attempt (contains attemptId)
 */
export const startQuizAttemptApi = async (quizId) => {
  const response = await client.post(`/student/quizzes/${quizId}/attempts`);
  return response.data;
};

/**
 * Fetch questions for a specific attempt.
 * @param {number|string} attemptId 
 * @returns {Promise<Array>} List of questions
 */
export const fetchAttemptQuestionsApi = async (attemptId) => {
  const response = await client.get(`/student/attempts/${attemptId}/questions`);
  return response.data;
};

/**
 * Save a response for a specific question in an attempt.
 * @param {number|string} attemptId 
 * @param {Object} payload { questionId: number, selectedOptionId: number }
 * @returns {Promise<Object>} Success status
 */
export const saveAttemptResponseApi = async (attemptId, payload) => {
  const response = await client.patch(`/student/attempts/${attemptId}/responses`, payload);
  return response.data;
};

/**
 * Submit a quiz attempt for final grading.
 * @param {number|string} attemptId 
 * @returns {Promise<Object>} Submission results
 */
export const submitQuizAttemptApi = async (attemptId) => {
  const response = await client.post(`/student/attempts/${attemptId}/submit`);
  return response.data;
};

/**
 * Retrieve the result of a completed attempt.
 * @param {number|string} attemptId 
 * @returns {Promise<Object>} Result data (score, correctCount, totalCount, etc.)
 */
export const fetchAttemptResultApi = async (attemptId) => {
  const response = await client.get(`/student/attempts/${attemptId}/result`);
  return response.data;
};

/**
 * Get all results for all quizzes in a course for the current student.
 * @param {number|string} courseId 
 * @returns {Promise<Array>} List of results
 */
export const fetchQuizResultsApi = async (courseId) => {
  const response = await client.get(`/student/quizzes/${courseId}/results`);
  return response.data;
};

/**
 * (Legacy/Legacy support) Fetch a quiz by ID.
 */
export const fetchQuizApi = async (quizId) => {
  const response = await client.get(`/quizzes/${quizId}`);
  return response.data;
};
