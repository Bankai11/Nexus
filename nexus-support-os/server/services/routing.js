class SmartRoutingEngine {
  constructor() {
    this.rules = [
      {
        category: 'Fraud',
        keywords: ['chargeback', 'unauthorized', 'stolen', 'hacked', 'scam', 'fraud', 'double charge'],
        confidence: 0.96,
        reason: 'Keywords related to payment safety or unauthorized charges detected.'
      },
      {
        category: 'Security',
        keywords: ['exploit', 'vulnerability', 'bounty', 'breach', 'leak', 'security flaw', 'ip address'],
        confidence: 0.94,
        reason: 'Keywords flagging potential application vulnerabilities or profile leaks detected.'
      },
      {
        category: 'Authentication',
        keywords: ['password', 'login', 'sign in', 'account locked', 'lockout', 'mfa', 'otp', '2fa', 'credential'],
        confidence: 0.95,
        reason: 'Credentials, login access, or multi-factor authentication issues detected.'
      },
      {
        category: 'Payment',
        keywords: ['payment', 'failed', 'decline', 'billing', 'invoice', 'receipt', 'refund', 'stripe', 'paypal', 'credit card'],
        confidence: 0.92,
        reason: 'Payment transaction, invoicing, refunds, or payment gateways detected.'
      },
      {
        category: 'Infrastructure',
        keywords: ['server', 'down', 'offline', 'outage', 'cpu', 'memory', 'ram', 'disk', 'gateway', 'nginx', 'dns', 'ssl'],
        confidence: 0.90,
        reason: 'Infrastructure, host containers, database services, or networking outages detected.'
      },
      {
        category: 'Technical',
        keywords: ['bug', 'error', 'failure', 'crash', 'exception', 'glitch', 'unresponsive', 'api', 'webhook', 'sync'],
        confidence: 0.88,
        reason: 'Application runtime errors, bugs, or system synchronization glitches detected.'
      },
      {
        category: 'Account',
        keywords: ['profile', 'avatar', 'username', 'delete account', 'cancel subscription', 'email change'],
        confidence: 0.85,
        reason: 'User profile management, account deletions, or registration details detected.'
      },
      {
        category: 'Support',
        keywords: ['ticket', 'complaint', 'raise', 'support agent', 'human', 'helpdesk', 'waiting time'],
        confidence: 0.82,
        reason: 'Generic helpdesk operations or agent requests detected.'
      }
    ];

    this.defaultRoute = {
      category: 'General',
      confidence: 0.60,
      reason: 'No category keywords matched. Ticket placed in general processing queue.'
    };
  }

  /**
   * Classify ticket based on subject and description text.
   * @param {string} subject - Ticket subject
   * @param {string} description - Ticket description
   * @returns {object} { category, confidence, reason }
   */
  classifyTicket(subject = '', description = '') {
    const text = `${subject} ${description}`.toLowerCase();

    for (const rule of this.rules) {
      if (rule.keywords.some(kw => text.includes(kw))) {
        return {
          category: rule.category,
          confidence: rule.confidence,
          reason: rule.reason
        };
      }
    }

    return {
      category: this.defaultRoute.category,
      confidence: this.defaultRoute.confidence,
      reason: this.defaultRoute.reason
    };
  }
}

module.exports = new SmartRoutingEngine();
