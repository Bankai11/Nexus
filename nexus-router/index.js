const express = require('express');
const path = require('path');
const apiRouter = require('./routes/api');
const { supabase } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Add express.json middleware
app.use(express.json());

// Serve static assets from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Mount API Router
app.use('/api', apiRouter);

// Legacy root /ingest mapping to ensure backwards compatibility with older clients
app.post('/ingest', (req, res, next) => {
  req.url = '/api/ingest';
  app.handle(req, res, next);
});

// Health check endpoint (combines API status and Supabase health check)
app.get('/health', async (req, res) => {
  let dbConnected = false;
  try {
    if (supabase) {
      // Perform a minimal select query to test database connection status
      const { data, error } = await supabase.from('requests').select('id').limit(1);
      if (!error) {
        dbConnected = true;
      }
    }
  } catch (err) {
    console.error("Health check database check failed:", err.message);
  }

  res.json({
    status: 'ok',
    databaseConnected: dbConnected,
    timestamp: new Date().toISOString()
  });
});

// Centralized error handling middleware returning structured JSON format
app.use((err, req, res, next) => {
  console.error("Centralized Error Handler caught an unhandled exception:", err);

  const statusCode = err.status || 500;
  
  res.status(statusCode).json({
    success: false,
    message: err.message || "An unexpected internal server error occurred.",
    details: process.env.NODE_ENV === 'development' ? err.stack : err.message
  });
});

app.listen(PORT, () => {
  console.log(`Express server is running on port ${PORT}`);
});
