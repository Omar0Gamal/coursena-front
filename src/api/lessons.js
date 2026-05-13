import client from './client';

/**
 * Fetch all lessons for a specific course.
 * @param {string} courseId 
 * @returns {Promise<Array>} List of lessons (locked/unlocked based on enrollment)
 */
export const fetchCourseLessonsApi = async (courseId) => {
  // GET /courses/:courseId/lessons
  const response = await client.get(`/courses/${courseId}/lessons`);
  return response.data;
};

/**
 * Fetch details for a specific lesson.
 * @param {string} lessonId 
 * @returns {Promise<Object>} Lesson details (title, videoUrl, content, associatedQuizId)
 */
export const fetchLessonDetailsApi = async (lessonId) => {
  // GET /lessons/:lessonId
  const response = await client.get(`/lessons/${lessonId}`);
  return response.data;
};

/**
 * Create a new lesson (Teacher only).
 * @param {string} courseId 
 * @param {Object} lessonData { title, videoUrl, content, quizId? }
 * @returns {Promise<Object>} Created lesson
 */
export const createLessonApi = async (courseId, lessonData) => {
  // POST /courses/:courseId/lessons
  const response = await client.post(`/courses/${courseId}/lessons`, lessonData);
  return response.data;
};
