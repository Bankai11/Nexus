const db = require('../config/db');
const routingEngine = require('../services/routing');

/**
 * Helper to generate a unique incremental ticket number: NEX-2026-000123
 */
const generateTicketNumber = async () => {
  const query = await db.query(
    "SELECT ticket_number FROM tickets WHERE ticket_number LIKE 'NEX-2026-%' ORDER BY created_at DESC LIMIT 1"
  );

  let nextNum = 1;
  if (query.rows.length > 0) {
    const lastNumStr = query.rows[0].ticket_number.split('-')[2]; // Extract '000123'
    const lastNum = parseInt(lastNumStr, 10);
    if (!isNaN(lastNum)) {
      nextNum = lastNum + 1;
    }
  }

  // Pad to 6 digits, e.g. 000123
  const paddedNum = String(nextNum).padStart(6, '0');
  return `NEX-2026-${paddedNum}`;
};

/**
 * POST /api/tickets
 * Create a new support ticket, run auto-classification, and add to the queue.
 */
const createTicket = async (req, res, next) => {
  try {
    const { category, subject, description, priority } = req.body;
    const userId = req.user.id;

    if (!category || !subject || !description || !priority) {
      return res.status(400).json({ success: false, message: 'Please provide category, subject, description, and priority.' });
    }

    const ticketNumber = await generateTicketNumber();

    // 1. Run smart classification engine
    const classification = routingEngine.classifyTicket(subject, description);

    // Override the user's category if classification finds a stronger match,
    // but keep original category if general. Let's store classification metadata inside logs or details.
    const resolvedCategory = classification.category !== 'General' ? classification.category : category;

    // 2. Insert Ticket
    const ticketQuery = await db.query(
      `INSERT INTO tickets (ticket_number, user_id, category, subject, description, priority, status, routing_decision, confidence_score, explanation) 
       VALUES ($1, $2, $3, $4, $5, $6, 'Open', $7, $8, $9) 
       RETURNING *`,
      [
        ticketNumber, 
        userId, 
        resolvedCategory, 
        subject, 
        description, 
        priority,
        classification.category,
        classification.confidence,
        classification.reason
      ]
    );
    const ticket = ticketQuery.rows[0];

    // 3. Add to Queue if ticket is Open
    const maxQueueQuery = await db.query('SELECT COALESCE(MAX(position), 0) as max_pos FROM ticket_queues');
    const position = maxQueueQuery.rows[0].max_pos + 1;
    const estimatedWait = position * 3; // 3 minutes per ticket ahead

    await db.query(
      'INSERT INTO ticket_queues (ticket_id, user_id, position, estimated_wait_mins) VALUES ($1, $2, $3, $4)',
      [ticket.id, userId, position, estimatedWait]
    );

    // 4. Log Action
    await db.query(
      'INSERT INTO logs (action, details) VALUES ($1, $2)',
      [
        'TICKET_CREATE', 
        `Ticket ${ticketNumber} created by user ${req.user.email}. Classified: ${classification.category} (Conf: ${Math.round(classification.confidence * 100)}%). Queue pos: ${position}.`
      ]
    );

    return res.status(201).json({
      success: true,
      ticket,
      classification: {
        category: classification.category,
        confidence: classification.confidence,
        reason: classification.reason
      },
      queue: {
        position,
        estimated_wait_mins: estimatedWait
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tickets
 * Fetch list of tickets (all tickets for admin, user's own tickets for users)
 */
const getTickets = async (req, res, next) => {
  try {
    let queryText = '';
    let params = [];

    if (req.user.role === 'admin') {
      // Admins get everything, joined with user profile info
      queryText = `
        SELECT t.*, u.name as user_name, u.email as user_email, a.name as assigned_name 
        FROM tickets t 
        JOIN users u ON t.user_id = u.id 
        LEFT JOIN users a ON t.assigned_to = a.id 
        ORDER BY t.created_at DESC
      `;
    } else {
      // Normal users get only their own tickets
      queryText = `
        SELECT t.*, a.name as assigned_name 
        FROM tickets t 
        LEFT JOIN users a ON t.assigned_to = a.id 
        WHERE t.user_id = $1 
        ORDER BY t.created_at DESC
      `;
      params = [req.user.id];
    }

    const query = await db.query(queryText, params);
    return res.status(200).json({ success: true, tickets: query.rows });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tickets/:id
 * Retrieve specific ticket details
 */
const getTicketById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = await db.query(
      `SELECT t.*, u.name as user_name, u.email as user_email, a.name as assigned_name,
              q.position, q.estimated_wait_mins
       FROM tickets t 
       JOIN users u ON t.user_id = u.id 
       LEFT JOIN users a ON t.assigned_to = a.id 
       LEFT JOIN ticket_queues q ON t.id = q.ticket_id
       WHERE t.id = $1`,
      [id]
    );

    if (query.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    const ticket = query.rows[0];

    // Security check: Only owner or admin can view
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied. You do not own this ticket.' });
    }

    return res.status(200).json({ success: true, ticket });

  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/tickets/:id
 * Update ticket status, assignment, or notes (Admin restricted, except user escalations or resolutions)
 */
const updateTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, assigned_to, priority } = req.body;

    // Check if ticket exists
    const ticketCheck = await db.query('SELECT * FROM tickets WHERE id = $1', [id]);
    if (ticketCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    const existingTicket = ticketCheck.rows[0];

    // User check: Normal users can only close/resolve their own tickets, or change priority (escalation)
    if (req.user.role !== 'admin' && existingTicket.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    let updateFields = [];
    let params = [];
    let paramIndex = 1;

    if (status) {
      updateFields.push(`status = $${paramIndex++}`);
      params.push(status);

      // If resolving/closing, remove from live queue
      if (status === 'Resolved' || status === 'Closed') {
        await db.query('DELETE FROM ticket_queues WHERE ticket_id = $1', [id]);
        
        // Re-order remaining queue items
        const remainingQueue = await db.query('SELECT id, ticket_id FROM ticket_queues ORDER BY position ASC');
        for (let i = 0; i < remainingQueue.rows.length; i++) {
          const newPos = i + 1;
          await db.query(
            'UPDATE ticket_queues SET position = $1, estimated_wait_mins = $2 WHERE id = $3',
            [newPos, newPos * 3, remainingQueue.rows[i].id]
          );
        }
      }
    }

    if (priority) {
      updateFields.push(`priority = $${paramIndex++}`);
      params.push(priority);
    }

    // Admin-only updates
    if (req.user.role === 'admin' && assigned_to !== undefined) {
      updateFields.push(`assigned_to = $${paramIndex++}`);
      params.push(assigned_to);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields provided for update.' });
    }

    params.push(id);
    const updateQueryText = `UPDATE tickets SET ${updateFields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await db.query(updateQueryText, params);

    // Log the update
    await db.query(
      'INSERT INTO logs (action, details) VALUES ($1, $2)',
      ['TICKET_UPDATE', `Ticket ${existingTicket.ticket_number} updated by ${req.user.email}. Status: ${status || existingTicket.status}, Assigned to: ${assigned_to || existingTicket.assigned_to}`]
    );

    return res.status(200).json({ success: true, ticket: result.rows[0] });

  } catch (err) {
    next(err);
  }
};

module.exports = { createTicket, getTickets, getTicketById, updateTicket };
