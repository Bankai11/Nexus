const db = require('../config/db');
const aiService = require('../services/ai');

/**
 * POST /api/chat
 * Send a user message and get the simulated AI response
 */
const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, message: 'Please provide a valid message string.' });
    }

    // Generate AI simulated response
    const response = aiService.generateResponse(message);

    // Save message and response to Database
    const insertQuery = await db.query(
      'INSERT INTO chat_messages (user_id, message, response) VALUES ($1, $2, $3) RETURNING *',
      [userId, message, response]
    );

    return res.status(200).json({
      success: true,
      chat: insertQuery.rows[0]
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/chat
 * Retrieve chat history (user's own logs for user, all logs for admin audit)
 */
const getChatHistory = async (req, res, next) => {
  try {
    let queryText = '';
    let params = [];

    if (req.user.role === 'admin') {
      queryText = `
        SELECT c.*, u.name as user_name, u.email as user_email 
        FROM chat_messages c 
        JOIN users u ON c.user_id = u.id 
        ORDER BY c.timestamp ASC
      `;
    } else {
      queryText = `
        SELECT * FROM chat_messages 
        WHERE user_id = $1 
        ORDER BY timestamp ASC
      `;
      params = [req.user.id];
    }

    const query = await db.query(queryText, params);
    return res.status(200).json({ success: true, history: query.rows });

  } catch (err) {
    next(err);
  }
};

module.exports = { sendMessage, getChatHistory };
