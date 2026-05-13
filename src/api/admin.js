import client from './client';

/**
 * Fetch system-wide statistics for the admin dashboard.
 * @returns {Promise<Object>} Stats (totalStudents, totalTeachers, pendingApprovals, etc.)
 */
export const fetchAdminStatsApi = async () => {
  const response = await client.get('/admin/stats');
  return response.data;
};

/**
 * Fetch all pending teacher approval requests.
 * @returns {Promise<Array>} List of pending requests
 */
export const fetchPendingTeachersApi = async () => {
  const response = await client.get('/admin/pending-teachers');
  return response.data;
};

/**
 * Approve a teacher's registration.
 * @param {string} teacherId 
 * @returns {Promise<Object>} Success message
 */
export const approveTeacherApi = async (teacherId) => {
  const response = await client.post(`/admin/teachers/${teacherId}/approve`);
  return response.data;
};

/**
 * Reject a teacher's registration.
 * @param {string} teacherId 
 * @returns {Promise<Object>} Success message
 */
export const rejectTeacherApi = async (teacherId) => {
  const response = await client.post(`/admin/teachers/${teacherId}/reject`);
  return response.data;
};

/**
 * Fetch all users with pagination and filtering.
 * @param {Object} params { role, search, page, limit }
 * @returns {Promise<Object>} { users, totalCount, totalPages }
 */
export const fetchAllUsersApi = async (params = {}) => {
  const response = await client.get('/admin/users', { params });
  return response.data;
};

/**
 * Create a new user (Admin only).
 * @param {Object} userData 
 * @returns {Promise<Object>} Created user
 */
export const createUserApi = async (userData) => {
  const response = await client.post('/admin/users', userData);
  return response.data;
};

/**
 * Delete a user from the system.
 * @param {string} userId 
 * @returns {Promise<Object>} Success message
 */
export const deleteUserApi = async (userId) => {
  const response = await client.delete(`/admin/users/${userId}`);
  return response.data;
};

/**
 * Fetch all courses (Admin only).
 * @returns {Promise<Array>} List of courses
 */
export const fetchAdminCoursesApi = async () => {
  const response = await client.get('/admin/courses');
  return response.data;
};

/**
 * Approve a course.
 * @param {string} courseId 
 * @returns {Promise<Object>} Success message
 */
export const approveCourseApi = async (courseId) => {
  const response = await client.post(`/admin/courses/${courseId}/approve`);
  return response.data;
};

/**
 * Reject a course.
 * @param {string} courseId 
 * @returns {Promise<Object>} Success message
 */
export const rejectCourseApi = async (courseId) => {
  const response = await client.post(`/admin/courses/${courseId}/reject`);
  return response.data;
};
