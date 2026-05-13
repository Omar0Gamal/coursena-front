import client from './client';

/**
 * Fetch courses from a teacher.
 * If teacherId is provided, fetches that teacher's catalog.
 * If no teacherId, fetches the linked teacher's catalog for the current student.
 * @param {string} [teacherId] 
 * @returns {Promise<Array>} List of courses
 */
export const fetchTeacherCoursesApi = async (teacherId) => {
  const url = teacherId ? `/courses/${teacherId}/courses` : '/courses';
  const response = await client.get(url);
  return response.data;
};

/**
 * Fetch public preview for a course.
 * Accessible without authentication.
 * @param {number|string} courseId 
 * @returns {Promise<Object>} Course preview details
 */
export const fetchCoursePreviewApi = async (courseId) => {
  // GET /courses/{id}/preview
  const response = await client.get(`/courses/${courseId}/preview`);
  return response.data;
};

/**
 * Fetch details for a specific course (Enrolled Student View).
 * @param {number|string} courseId 
 * @returns {Promise<Object>} Course details (title, description, price, syllabus)
 */
export const fetchCourseDetailsApi = async (courseId) => {
  // GET /student/courses/{courseId}/content
  const response = await client.get(`/student/courses/${courseId}/content`);
  return response.data;
};

/**
 * Enroll in a course using an access code (voucher).
 * @param {string} courseId 
 * @param {string} code 
 * @returns {Promise<Object>} Success message or updated enrollment status
 */
export const enrollInCourseApi = async (courseId, code) => {
  // POST /student/enrollments
  // Body: { courseId, code }
  const response = await client.post('/student/enrollments', { courseId, code });
  return response.data;
};
