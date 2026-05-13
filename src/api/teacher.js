import client from './client';

// --- Teacher Dashboard & Students ---
export const fetchTeacherDashboardApi = async () => {
  // GET /teacher/course/dashboard
  const response = await client.get('/teacher/course/dashboard');
  return response.data;
};

export const fetchMyStudentsApi = async () => {
  // GET /teacher/my-students
  const response = await client.get('/teacher/my-students');
  return response.data;
};

// --- Teacher Course Management ---
export const fetchTeacherCoursesApi = async () => {
  // GET /teacher/course
  const response = await client.get('/teacher/course');
  return response.data;
};

export const createTeacherCourseApi = async (data) => {
  // POST /teacher/course
  const response = await client.post('/teacher/course', data);
  return response.data;
};

export const fetchTeacherCourseDetailsApi = async (courseId) => {
  // GET /teacher/course/{courseId}
  const response = await client.get(`/teacher/course/${courseId}`);
  return response.data;
};

export const updateTeacherCourseApi = async (id, data) => {
  // PUT /teacher/course/{id}
  const response = await client.put(`/teacher/course/${id}`, data);
  return response.data;
};

export const deleteTeacherCourseApi = async (id) => {
  // DELETE /teacher/course/{id}
  const response = await client.delete(`/teacher/course/${id}`);
  return response.data;
};

// --- Teacher Course Content ---
export const updateCourseContentApi = async (data) => {
  // PUT /teacher/course/content
  // data: { courseId, videoUrl, content, documentUrl, assignmentUrl }
  const response = await client.put('/teacher/course/content', data);
  return response.data;
};

export const fetchInviteCodeApi = async () => {
  // GET /teacher/course/invite-code
  const response = await client.get('/teacher/course/invite-code');
  return response.data;
};

// --- Teacher Codes & Enrollment ---
export const generateCodesApi = async (data) => {
  // POST /teacher/generate-codes
  // data: { courseId, count }
  const response = await client.post('/teacher/generate-codes', data);
  return response.data;
};

export const fetchCourseEnrollCodesApi = async (courseId) => {
  // GET /teacher/courses/{courseId}/enroll-codes
  const response = await client.get(`/teacher/courses/${courseId}/enroll-codes`);
  return response.data;
};

export const fetchActiveCodesApi = async (courseId) => {
  // GET /teacher/courses/{courseId}/active-codes
  const response = await client.get(`/teacher/courses/${courseId}/active-codes`);
  return response.data;
};

export const fetchCourseEnrollmentsApi = async (courseId) => {
  // GET /teacher/course/{courseId}/enrollments
  const response = await client.get(`/teacher/course/${courseId}/enrollments`);
  return response.data;
};

// --- Teacher Quizzes ---
export const fetchCourseQuizzesApi = async (courseId) => {
  // GET /teacher/courses/{courseId}/quizzes
  const response = await client.get(`/teacher/courses/${courseId}/quizzes`);
  return response.data;
};

export const createQuizApi = async (courseId, data) => {
  // POST /teacher/courses/{courseId}/quizzes
  const response = await client.post(`/teacher/courses/${courseId}/quizzes`, data);
  return response.data;
};

export const fetchQuizApi = async (quizId) => {
  // GET /teacher/quizzes/{quizId}
  const response = await client.get(`/teacher/quizzes/${quizId}`);
  return response.data;
};

export const updateQuizApi = async (quizId, data) => {
  // PUT /teacher/quizzes/${quizId}
  const response = await client.put(`/teacher/quizzes/${quizId}`, data);
  return response.data;
};

export const deleteQuizApi = async (quizId) => {
  // DELETE /teacher/quizzes/${quizId}
  const response = await client.delete(`/teacher/quizzes/${quizId}`);
  return response.data;
};

export const publishQuizApi = async (quizId) => {
  // PATCH /teacher/quizzes/{quizId}/publish
  const response = await client.patch(`/teacher/quizzes/${quizId}/publish`);
  return response.data;
};

export const fetchQuizAnswersApi = async (quizId) => {
  // GET /teacher/quizzes/${quizId}/answers
  const response = await client.get(`/teacher/quizzes/${quizId}/answers`);
  return response.data;
};

export const fetchQuizResultsApi = async (quizId) => {
  // GET /teacher/quizzes/${quizId}/results
  const response = await client.get(`/teacher/quizzes/${quizId}/results`);
  return response.data;
};

// --- Teacher Questions ---
export const createQuestionApi = async (quizId, data) => {
  // POST /teacher/quizzes/{quizId}/questions
  const response = await client.post(`/teacher/quizzes/${quizId}/questions`, data);
  return response.data;
};

export const updateQuestionApi = async (questionId, data) => {
  // PUT /teacher/questions/{questionId}
  const response = await client.put(`/teacher/questions/${questionId}`, data);
  return response.data;
};

export const deleteQuestionApi = async (questionId) => {
  // DELETE /teacher/questions/${questionId}
  const response = await client.delete(`/teacher/questions/${questionId}`);
  return response.data;
};

// --- Teacher Options ---
export const createOptionApi = async (questionId, data) => {
  // POST /teacher/questions/{questionId}/options
  const response = await client.post(`/teacher/questions/${questionId}/options`, data);
  return response.data;
};

export const updateOptionApi = async (optionId, data) => {
  // PUT /teacher/options/${optionId}
  const response = await client.put(`/teacher/options/${optionId}`, data);
  return response.data;
};

export const deleteOptionApi = async (optionId) => {
  // DELETE /teacher/options/${optionId}
  const response = await client.delete(`/teacher/options/${optionId}`);
  return response.data;
};
