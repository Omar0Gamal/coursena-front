import client from './client';

/**
 * Fetch message history with a specific user.
 * @param {string} userId The ID of the user you are chatting with
 * @returns {Promise<Array>} Array of messages
 */
export const fetchMessageHistoryApi = async (userId) => {
  const response = await client.get(`/messages/history/${userId}`);
  return response.data;
};
