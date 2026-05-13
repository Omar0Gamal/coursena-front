import client from './client';

/**
 * Fetch reviews for a specific course.
 * @param {number|string} courseId 
 * @returns {Promise<Array>} List of reviews
 */
export const fetchCourseReviewsApi = async (courseId) => {
  const response = await client.get(`/reviews/${courseId}`);
  return response.data;
};

/**
 * Create a new review for a course.
 * @param {Object} payload { courseId: number, rating: number, comment: string }
 * @returns {Promise<Object>} The created review
 */
export const createCourseReviewApi = async (payload) => {
  const response = await client.post('/reviews', payload);
  return response.data;
};
