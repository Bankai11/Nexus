class RoutingEngine {
  constructor() {
    this.routes = [
      {
        type: 'fraud_check',
        confidence: 0.95,
        keywords: ['payment', 'bank', 'transaction', 'credit card', 'wallet'],
        reason: 'Payment/banking keywords detected'
      },
      {
        type: 'incident_response',
        confidence: 0.90,
        keywords: ['error', 'bug', 'failure', 'crash', 'exception'],
        reason: 'Error/incident keywords detected'
      },
      {
        type: 'authentication',
        confidence: 0.92,
        keywords: ['login', 'password', 'authentication', 'account locked', 'credential'],
        reason: 'Identity/auth keywords detected'
      },
      {
        type: 'infrastructure',
        confidence: 0.88,
        keywords: ['cpu', 'memory', 'server', 'network', 'latency', 'disk'],
        reason: 'Hardware/infrastructure keywords detected'
      },
      {
        type: 'helpdesk',
        confidence: 0.85,
        keywords: ['ticket', 'support', 'customer', 'help', 'issue'],
        reason: 'General support/customer help keywords detected'
      }
    ];

    this.defaultRoute = {
      type: 'general_processing',
      confidence: 0.60,
      reason: 'No critical keywords matched; routed to default general queue'
    };
  }

  /**
   * Main routing entry point. Can be extended to call OpenAI, Gemini, or local models.
   * @param {object} payload - Request payload
   * @returns {object} { route, confidence, reason }
   */
  routeRequest(payload) {
    const text = (payload && typeof payload.text === 'string') ? payload.text.toLowerCase() : '';

    // Loop through rules and return first match
    for (const rule of this.routes) {
      if (rule.keywords.some(kw => text.includes(kw))) {
        return {
          route: rule.type,
          confidence: rule.confidence,
          reason: rule.reason
        };
      }
    }

    // Fallback to default
    return {
      route: this.defaultRoute.type,
      confidence: this.defaultRoute.confidence,
      reason: this.defaultRoute.reason
    };
  }

  /**
   * Calculate confidence metric for specific route decision (required by Phase 8 abstract)
   */
  calculateConfidence(route, payload) {
    const decision = this.routeRequest(payload);
    return decision.route === route ? decision.confidence : 0.0;
  }

  /**
   * Explain decision path (required by Phase 8 abstract)
   */
  explainDecision(route, payload) {
    const decision = this.routeRequest(payload);
    return decision.route === route ? decision.reason : 'Decided via fallback general queue';
  }
}

module.exports = new RoutingEngine();
