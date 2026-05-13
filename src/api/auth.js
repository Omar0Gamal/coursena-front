import client from './client';

/**
 * Register a new user.
 * @param {Object} userData 
 * @param {string} userData.name
 * @param {string} userData.email
 * @param {string} userData.password
 * @param {string} userData.confirmPassword
 * @param {string} userData.role (STUDENT, TEACHER, ADMIN)
 * @param {string} [userData.inviteCode] (Required for students)
 * @param {number} [userData.gradeId] (Required for students)
 */
export const registerApi = async (userData) => {
  const response = await client.post('/auth/register', userData);
  return response.data;
};

/**
 * Login a user.
 * @param {Object} credentials { email, password }
 * @returns {Promise<Object>} { isSuccess, message, token, userId, email, name, role }
 */
export const loginApi = async (credentials) => {
  const response = await client.post('/auth/login', credentials);
  return response.data; 
};

/**
 * Fetch the current user's profile using the token stored in localStorage.
 * @returns {Promise<Object>} User profile data
 */
export const fetchCurrentUserApi = async () => {
  const response = await client.get('/auth/me');
  return response.data;
}

/**
 * Fetch available grades.
 * @returns {Promise<Array>} List of grades
 */
export const fetchGradesApi = async () => {
  const response = await client.get('/auth/grades');
  return response.data;
};