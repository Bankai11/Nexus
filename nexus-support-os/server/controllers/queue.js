const db = require('../config/db');

/**
 * GET /api/queue
 * Returns queue information for the logged-in user, or lists the complete queue for administrators.
 */
const getQueueStatus = async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      // Admin gets complete list of waiting tickets
      const query = await db.query(`
        SELECT q.*, t.ticket_number, t.subject, t.priority, t.category, u.name as user_name
        FROM ticket_queues q
        JOIN tickets t ON q.ticket_id = t.id
        JOIN users u ON q.user_id = u.id
        ORDER BY q.position ASC
      `);
      return res.status(200).json({ success: true, queue: query.rows });
    } else {
      // Normal user gets details of their highest priority ticket queue entry
      const query = await db.query(
        `SELECT q.*, t.ticket_number, t.subject, t.priority, t.category
         FROM ticket_queues q
         JOIN tickets t ON q.ticket_id = t.id
         WHERE q.user_id = $1
         ORDER BY q.position ASC
         LIMIT 1`,
        [req.user.id]
      );

      const totalWaitingQuery = await db.query('SELECT COUNT(*) as count FROM ticket_queues');
      const totalWaiting = parseInt(totalWaitingQuery.rows[0].count, 10);

      if (query.rows.length === 0) {
        return res.status(200).json({ 
          success: true, 
          inQueue: false,
          position: null,
          estimated_wait_mins: null,
          totalWaiting
        });
      }

      const queueEntry = query.rows[0];
      return res.status(200).json({
        success: true,
        inQueue: true,
        position: queueEntry.position,
        estimated_wait_mins: queueEntry.estimated_wait_mins,
        ticket_number: queueEntry.ticket_number,
        ticket_id: queueEntry.ticket_id,
        totalWaiting
      });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = { getQueueStatus };
