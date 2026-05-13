import client from './client';

/**
 * Fetch all enrollments for the current student.
 * @returns {Promise<Array>} List of courses the student is enrolled in
 */
export const fetchMyEnrollmentsApi = async () => {
  // GET /student/my-courses
  const response = await client.get('/student/my-courses');
  return response.data;
};

/**
 * Fetch all students enrolled in a specific course (Teacher only).
 * @param {string} courseId 
 * @returns {Promise<Array>} List of students
 */
export const fetchCourseEnrollmentsApi = async (courseId) => {
  // GET teacher/course/{courseId}/enrollments
  const response = await client.get(`/teacher/course/${courseId}/enrollments`);
  return response.data;
};
