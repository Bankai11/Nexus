const express = require('express');
const router = express.Router();
const databaseService = require('../services/database');
const routingEngine = require('../services/router');
const metricsService = require('../services/metrics');

/**
 * POST /api/ingest
 * Receives payload, determines classification, saves record, returns result.
 */
router.post('/ingest', async (req, res, next) => {
  const startTime = Date.now();
  let createdRequest = null;

  try {
    const payload = req.body;
    const source = payload.source || 'api';
    const priority = typeof payload.priority === 'number' ? payload.priority : 1;

    // 1. Save request record
    createdRequest = await databaseService.saveRequest({ source, payload, priority });

    // 2. Perform modular classification routing
    const routingDecision = routingEngine.routeRequest(payload);

    // 3. Save routing decision
    await databaseService.saveRoute({
      request_id: createdRequest.id,
      route_type: routingDecision.route,
      confidence: routingDecision.confidence,
      reason: routingDecision.reason
    });

    const latencyMs = Date.now() - startTime;

    // 4. Save execution log
    await databaseService.saveLog({
      request_id: createdRequest.id,
      status: 'processed',
      latency_ms: latencyMs,
      notes: 'Nexus routing engine completed decision tree traversal.'
    });

    // 5. Send structured success response
    return res.status(200).json({
      success: true,
      request_id: createdRequest.id,
      route: routingDecision.route,
      confidence: routingDecision.confidence,
      reason: routingDecision.reason
    });

  } catch (err) {
    const latencyMs = Date.now() - startTime;

    // Attempt to log failure in database
    if (createdRequest && createdRequest.id) {
      try {
        await databaseService.saveLog({
          request_id: createdRequest.id,
          status: 'failed',
          latency_ms: latencyMs,
          notes: `Ingest Exception: ${err.message}`
        });
      } catch (logErr) {
        console.error("Critical: Failed to log routing exception:", logErr.message);
      }
    }

    // Forward error to centralized JSON middleware
    next(err);
  }
});

/**
 * GET /api/requests
 * Fetch list of recent requests.
 */
router.get('/requests', async (req, res, next) => {
  try {
    const data = await databaseService.getRequests();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/routes
 * Fetch list of recent routing decisions.
 */
router.get('/routes', async (req, res, next) => {
  try {
    const data = await databaseService.getRoutes();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/logs
 * Fetch list of recent processing logs.
 */
router.get('/logs', async (req, res, next) => {
  try {
    const data = await databaseService.getLogs();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/metrics
 * Fetch calculated performance and distribution statistics.
 */
router.get('/metrics', async (req, res, next) => {
  try {
    const metrics = await metricsService.calculateMetrics();
    res.status(200).json(metrics);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
