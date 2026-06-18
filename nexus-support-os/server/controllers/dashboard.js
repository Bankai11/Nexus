const db = require('../config/db');

/**
 * GET /api/dashboard
 * Fetch overview summary stats for the logged-in user
 */
const getUserDashboardData = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get open tickets count
    const openQuery = await db.query(
      "SELECT COUNT(*) as count FROM tickets WHERE user_id = $1 AND status IN ('Open', 'In Progress', 'Waiting')",
      [userId]
    );
    const openTickets = parseInt(openQuery.rows[0].count, 10);

    // Get resolved tickets count
    const resolvedQuery = await db.query(
      "SELECT COUNT(*) as count FROM tickets WHERE user_id = $1 AND status IN ('Resolved', 'Closed')",
      [userId]
    );
    const resolvedTickets = parseInt(resolvedQuery.rows[0].count, 10);

    // Get current queue details
    const queueQuery = await db.query(
      `SELECT q.position, q.estimated_wait_mins, t.ticket_number
       FROM ticket_queues q
       JOIN tickets t ON q.ticket_id = t.id
       WHERE q.user_id = $1
       ORDER BY q.position ASC
       LIMIT 1`,
      [userId]
    );

    let queuePosition = null;
    let estimatedWait = null;
    let inQueue = false;
    let queueTicketNumber = null;

    if (queueQuery.rows.length > 0) {
      queuePosition = queueQuery.rows[0].position;
      estimatedWait = queueQuery.rows[0].estimated_wait_mins;
      queueTicketNumber = queueQuery.rows[0].ticket_number;
      inQueue = true;
    }

    // Average wait time (system-wide average for display)
    const systemAvgQuery = await db.query(
      "SELECT COALESCE(AVG(position * 3), 15) as avg_wait FROM ticket_queues"
    );
    const averageWait = Math.round(parseFloat(systemAvgQuery.rows[0].avg_wait));

    return res.status(200).json({
      success: true,
      stats: {
        name: req.user.name,
        role: req.user.role,
        openTickets,
        resolvedTickets,
        averageWait,
        inQueue,
        queue: {
          position: queuePosition,
          estimated_wait_mins: estimatedWait,
          ticket_number: queueTicketNumber
        }
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/analytics
 * Fetch metrics, distributions, and logs for administrator dashboard
 */
const getAdminAnalytics = async (req, res, next) => {
  try {
    // 1. Core aggregates
    const usersCountQuery = await db.query("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
    const totalUsers = parseInt(usersCountQuery.rows[0].count, 10);

    const openQuery = await db.query("SELECT COUNT(*) as count FROM tickets WHERE status IN ('Open', 'In Progress', 'Waiting')");
    const openTickets = parseInt(openQuery.rows[0].count, 10);

    const resolvedQuery = await db.query("SELECT COUNT(*) as count FROM tickets WHERE status IN ('Resolved', 'Closed')");
    const resolvedTickets = parseInt(resolvedQuery.rows[0].count, 10);

    const queueSizeQuery = await db.query("SELECT COUNT(*) as count FROM ticket_queues");
    const queueSize = parseInt(queueSizeQuery.rows[0].count, 10);

    // 2. Average resolution time (mock or actual from update intervals)
    const avgResolutionQuery = await db.query(
      `SELECT AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/60) as avg_time 
       FROM tickets 
       WHERE status = 'Resolved'`
    );
    let avgResolutionMins = Math.round(parseFloat(avgResolutionQuery.rows[0].avg_time) || 28); // default to 28 mins if empty

    // 3. Category distribution
    const categoryQuery = await db.query(
      "SELECT category, COUNT(*) as count FROM tickets GROUP BY category"
    );
    const categoryDistribution = {};
    categoryQuery.rows.forEach(r => {
      categoryDistribution[r.category] = parseInt(r.count, 10);
    });

    // 4. Status distribution
    const statusQuery = await db.query(
      "SELECT status, COUNT(*) as count FROM tickets GROUP BY status"
    );
    const statusDistribution = {};
    statusQuery.rows.forEach(r => {
      statusDistribution[r.status] = parseInt(r.count, 10);
    });

    // 5. Daily traffic (last 7 days query)
    const dailyTrafficQuery = await db.query(
      `SELECT TO_CHAR(created_at, 'YYYY-MM-DD') as date, COUNT(*) as count 
       FROM tickets 
       WHERE created_at > NOW() - INTERVAL '7 days' 
       GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD')
       ORDER BY date ASC`
    );
    const dailyTraffic = dailyTrafficQuery.rows.map(r => ({
      date: r.date,
      count: parseInt(r.count, 10)
    }));

    // 6. Audit logs
    const logsQuery = await db.query("SELECT * FROM logs ORDER BY timestamp DESC LIMIT 20");

    return res.status(200).json({
      success: true,
      analytics: {
        totalUsers,
        openTickets,
        resolvedTickets,
        queueSize,
        averageResolutionMins: avgResolutionMins,
        categoryDistribution,
        statusDistribution,
        dailyTraffic,
        logs: logsQuery.rows
      }
    });

  } catch (err) {
    next(err);
  }
};

module.exports = { getUserDashboardData, getAdminAnalytics };
