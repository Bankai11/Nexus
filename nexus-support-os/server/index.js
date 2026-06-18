const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRouter = require('./routes/api');
const errorHandler = require('./middleware/error');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for client requests
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Mount API routes
app.use('/api', apiRouter);

// Centralized error handling
app.use(errorHandler);

// Global server listen
app.listen(PORT, () => {
  console.log(`Nexus Support OS Server running on port ${PORT}`);
  
  // Start the background Queue position simulator
  startQueueSimulation();
});

/**
 * Autonomously simulate support agents processing tickets.
 * Every 45 seconds, there is a 40% probability that the ticket at the head
 * of the queue (Position 1) will be resolved, automatically shifting all 
 * other waiting users forward.
 */
function startQueueSimulation() {
  console.log('Background Agent Simulator active. Checking queue every 45 seconds...');

  setInterval(async () => {
    try {
      // Get the ticket currently at the front of the queue
      const frontQuery = await db.query(
        'SELECT q.*, t.ticket_number FROM ticket_queues q JOIN tickets t ON q.ticket_id = t.id ORDER BY q.position ASC LIMIT 1'
      );

      if (frontQuery.rows.length === 0) {
        return; // Queue is empty
      }

      // Simulate a 40% probability that an agent completes the ticket
      const shouldResolve = Math.random() < 0.40;
      if (!shouldResolve) {
        return;
      }

      const topQueueItem = frontQuery.rows[0];
      const { ticket_id, ticket_number } = topQueueItem;

      console.log(`[Simulator] Agent resolved ticket: ${ticket_number}`);

      // 1. Update ticket status in Database
      await db.query(
        "UPDATE tickets SET status = 'Resolved' WHERE id = $1",
        [ticket_id]
      );

      // 2. Remove from active queue
      await db.query('DELETE FROM ticket_queues WHERE ticket_id = $1', [ticket_id]);

      // 3. Shift all remaining tickets forward
      const remainingQuery = await db.query('SELECT id FROM ticket_queues ORDER BY position ASC');
      
      for (let i = 0; i < remainingQuery.rows.length; i++) {
        const newPos = i + 1;
        await db.query(
          'UPDATE ticket_queues SET position = $1, estimated_wait_mins = $2 WHERE id = $3',
          [newPos, newPos * 3, remainingQuery.rows[i].id]
        );
      }

      // 4. Log the resolution to the audit logs table
      await db.query(
        'INSERT INTO logs (action, details) VALUES ($1, $2)',
        [
          'AGENT_AUTO_RESOLVE',
          `Support Agent completed work on ${ticket_number}. Status set to 'Resolved'. Remaining queue shifted forward.`
        ]
      );

    } catch (err) {
      console.error('Error in background queue simulation:', err.message);
    }
  }, 45000); // Run every 45 seconds
}
