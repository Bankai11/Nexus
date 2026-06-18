const { supabase } = require('../config/database');

class MetricsService {
  /**
   * Aggregates and calculates request metrics across requests, routes, and logs tables.
   */
  async calculateMetrics() {
    if (!supabase) {
      return {
        totalRequests: 0,
        totalRoutes: 0,
        averageLatency: 0,
        successRate: 0,
        successCount: 0,
        failureCount: 0,
        last24HourTraffic: 0,
        routeDistribution: {}
      };
    }

    // 1. Total Requests
    const { count: totalRequests, error: reqErr } = await supabase
      .from('requests')
      .select('*', { count: 'exact', head: true });
    if (reqErr) throw reqErr;

    // 2. Total Routes
    const { count: totalRoutes, error: routeErr } = await supabase
      .from('routes')
      .select('*', { count: 'exact', head: true });
    if (routeErr) throw routeErr;

    // 3. Route Distribution (requests per route)
    const { data: routesData, error: distErr } = await supabase
      .from('routes')
      .select('route_type');
    if (distErr) throw distErr;

    const routeDistribution = {
      fraud_check: 0,
      incident_response: 0,
      authentication: 0,
      infrastructure: 0,
      helpdesk: 0,
      general_processing: 0
    };

    if (routesData) {
      routesData.forEach(item => {
        const route = item.route_type;
        routeDistribution[route] = (routeDistribution[route] || 0) + 1;
      });
    }

    // 4. Logs aggregation (latency, success/failure counts, 24h traffic)
    const { data: logsData, error: logErr } = await supabase
      .from('logs')
      .select('status, latency_ms, created_at');
    if (logErr) throw logErr;

    let successCount = 0;
    let failureCount = 0;
    let totalLatency = 0;
    let last24HourTraffic = 0;
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;

    if (logsData) {
      logsData.forEach(log => {
        // Latency
        totalLatency += log.latency_ms || 0;

        // Success / Failure
        if (log.status === 'processed' || log.status === 'success') {
          successCount++;
        } else if (log.status === 'failed' || log.status === 'error') {
          failureCount++;
        }

        // Last 24 Hours traffic check
        if (log.created_at) {
          const createdAtMs = new Date(log.created_at).getTime();
          if (createdAtMs > oneDayAgo) {
            last24HourTraffic++;
          }
        }
      });
    }

    const logCount = logsData ? logsData.length : 0;
    const averageLatency = logCount > 0 ? totalLatency / logCount : 0;
    const successRate = logCount > 0 ? (successCount / logCount) * 100 : 100.0;

    return {
      totalRequests: totalRequests || 0,
      totalRoutes: totalRoutes || 0,
      averageLatency: Math.round(averageLatency * 100) / 100, // round to 2 decimal places
      successRate: Math.round(successRate * 100) / 100,       // round to 2 decimal places
      successCount,
      failureCount,
      last24HourTraffic,
      routeDistribution
    };
  }
}

module.exports = new MetricsService();
