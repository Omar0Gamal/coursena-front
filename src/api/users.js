import client from './client';

/**
 * Fetch the teacher linked to the current student.
 * @returns {Promise<Object>} Teacher profile
 */
export const fetchMyTeacherApi = async () => {
  // GET /student/my-teacher
  const response = await client.get('/student/my-teacher');
  return response.data;
};

/**
 * Fetch all students linked to the current teacher.
 * @returns {Promise<Array>} List of students
 */
export const fetchMyStudentsApi = async () => {
  // GET /teacher/my-students
  const response = await client.get('/teacher/my-students');
  return response.data;
};
