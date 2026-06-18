class AISimulationService {
  constructor() {
    this.responses = [
      // Authentication & Login Issues (1-8)
      { keywords: ['password', 'forgot', 'reset'], response: "I can help with password recovery. Please navigate to the security settings or click 'Forgot Password' on the login screen to request a reset link." },
      { keywords: ['locked', 'lockout', 'blocked'], response: "Accounts are temporarily locked after 5 failed attempts. Please wait 15 minutes for security self-clearance, or verify your authentication credentials." },
      { keywords: ['login', 'sign in', 'credential'], response: "If you're having trouble signing in, check that Caps Lock is off and make sure you are using the correct email associated with your account." },
      { keywords: ['mfa', 'otp', '2fa', 'verification code'], response: "If multi-factor authentication codes aren't arriving, verify that your registered mobile number has service, or check your email spam folder." },
      { keywords: ['register', 'sign up', 'create account'], response: "You can create a new account by clicking the 'Register' link on our home dashboard and entering your name, email, and password." },
      { keywords: ['captcha', 'robot'], response: "If the authentication captcha is failing, try refreshing the page or checking your browser's security/extension settings." },
      { keywords: ['session', 'timeout', 'expired'], response: "For security compliance, user sessions automatically expire after 2 hours of inactivity. Please re-authenticate." },
      { keywords: ['oauth', 'google sign', 'sso'], response: "Single Sign-On (SSO) failures usually indicate mismatching profile emails. Ensure your identity provider email matches your profile." },

      // Payment & Billing Issues (9-16)
      { keywords: ['payment', 'failed', 'decline'], response: "I understand your transaction was declined. Please verify your credit card number, expiration date, and security code, or contact your bank." },
      { keywords: ['invoice', 'receipt', 'billing statement'], response: "All account invoices and receipts can be viewed and downloaded under the Billing tab inside your Settings panel." },
      { keywords: ['refund', 'money back'], response: "Refund requests are processed according to our SaaS terms. Please file a formal billing ticket, and our finance desk will review it." },
      { keywords: ['subscription', 'upgrade', 'plan'], response: "You can manage, upgrade, or cancel your active subscription level by navigating to Settings > Plan Management." },
      { keywords: ['pricing', 'cost', 'charge'], response: "Our pricing plans scale with user licenses and processing thresholds. Please view our global pricing page for standard tiers." },
      { keywords: ['stripe', 'paypal'], response: "We process credit payments securely via Stripe and PayPal. Ensure browser popups aren't blocking payment redirects." },
      { keywords: ['card', 'visa', 'mastercard', 'amex'], response: "We support Visa, Mastercard, and American Express. Ensure international transactions are enabled on your card." },
      { keywords: ['overcharge', 'double charge'], response: "In cases of double billing authorizations, one charge is typically a temporary bank hold that clears in 3-5 business days." },

      // Technical & Application Issues (17-24)
      { keywords: ['bug', 'error', 'glitch'], response: "We are tracking this operational issue. Please copy the error message or console logs and attach them to a technical ticket." },
      { keywords: ['crash', 'freeze', 'unresponsive'], response: "If the application freezes or crashes, try clearing your browser cache or reloading the tab in private browsing mode." },
      { keywords: ['load', 'slow', 'performance', 'latency'], response: "We are checking system load metrics. If you experience performance degradation, check your network connection latency." },
      { keywords: ['download', 'export', 'csv', 'pdf'], response: "All report downloads are compiled server-side. Ensure your web browser has permissions enabled to save file attachments." },
      { keywords: ['api', 'endpoint', 'webhook', 'token'], response: "Ensure you are passing valid Authorization headers in bearer format, and check your workspace API tokens in Settings." },
      { keywords: ['integration', 'slack', 'discord', 'jira'], response: "You can configure webhooks and third-party integrations under Settings > Integrations using standard client credentials." },
      { keywords: ['sync', 'refresh', 'realtime'], response: "If dashboard widgets are not syncing, try toggling the refresh button in the navbar or verifying database websocket access." },
      { keywords: ['upload', 'attachment', 'file size'], response: "File attachments are capped at 5MB per file. Accepted formats include PDF, PNG, JPG, and CSV." },

      // Infrastructure & Hardware Issues (25-32)
      { keywords: ['server', 'down', 'offline', 'outage'], response: "We are monitoring cluster availability. You can inspect our public health indicators or subscribe to service updates." },
      { keywords: ['database', 'postgres', 'query time'], response: "Database connections are running optimally. If a specific query fails, verify indexing constraints on foreign keys." },
      { keywords: ['cpu', 'memory', 'ram', 'resource'], response: "SaaS clusters scale automatically. Memory allocations are healthy. Please alert technical support if latency spikes persist." },
      { keywords: ['network', 'dns', 'ssl', 'certificate'], response: "Ensure your corporate firewall allows outbound TLS traffic over port 443 to our application endpoints." },
      { keywords: ['disk', 'storage', 'full'], response: "Shared assets are hosted on S3 block storage with automatic capacity provisioning. Storage quota alerts are handled by admin services." },
      { keywords: ['aws', 'cloud', 'hosting'], response: "Our engine is distributed across AWS Us-East clusters. All failover processes are handled dynamically." },
      { keywords: ['gateway', '502', '504', 'nginx'], response: "A 502/504 gateway error indicates temporary container re-indexing. Please refresh the web client in a few moments." },
      { keywords: ['status page', 'maintenance'], response: "Scheduled maintenance windows are announced 48 hours in advance. Check your dashboard banner alerts for schedules." },

      // Support & Service Issues (33-40)
      { keywords: ['ticket', 'complaint', 'raise'], response: "You can submit an official support ticket by selecting the Category, Subject, and Priority on your main dashboard." },
      { keywords: ['support agent', 'human', 'representative'], response: "I am your automated assistant. If you need manual review, you can raise an escalation ticket to reach our helpdesk." },
      { keywords: ['queue', 'wait time', 'ahead'], response: "Your ticket queue position is calculated dynamically. As agents resolve tickets, your position will count down." },
      { keywords: ['close', 'resolve'], response: "Tickets can be marked 'Resolved' by clicking on the ticket details panel and choosing the resolve command." },
      { keywords: ['escalate', 'supervisor', 'manager'], response: "High-priority service tickets are routed to senior support agents. You can request escalation on any open ticket." },
      { keywords: ['status', 'progress', 'pending'], response: "You can trace active progress, assignments, and notes on all your submitted tickets inside the Ticket Center." },
      { keywords: ['feedback', 'rating', 'review'], response: "We welcome operational feedback. You can rate ticket resolutions in the feedback card upon closure." },
      { keywords: ['hours', 'timezone', 'working days'], response: "Our core support desk operates 24/7/365, with manual tier-2 engineering reviews active Monday through Friday." },

      // General Inquiries & Account Settings (41-48)
      { keywords: ['email change', 'update email'], response: "To change your primary email registration, please contact security administration for profile verification." },
      { keywords: ['delete account', 'cancel', 'terminate'], response: "Account deletions are permanent. Please contact security support if you wish to fully remove your workspace profile." },
      { keywords: ['profile', 'avatar', 'username'], response: "You can customize your name and profile settings under the Settings panel inside the user interface." },
      { keywords: ['security', 'audit log', 'ip address'], response: "Audit logs showing recent login locations and active sessions are accessible in Settings > Security logs." },
      { keywords: ['dark mode', 'theme', 'color scheme'], response: "Nexus is dark-mode optimized by default to fit SOC dashboard aesthetics. High contrast controls are in Settings." },
      { keywords: ['mobile app', 'ios', 'android'], response: "The Nexus client is fully responsive. You can add the dashboard as a PWA shortcut on iOS or Android." },
      { keywords: ['developer', 'documentation', 'swagger', 'api docs'], response: "API references, request payload schemas, and webhook specs are hosted in the Developer Portal." },
      { keywords: ['security flaw', 'vulnerability', 'bounty'], response: "If you detect security exceptions or vulnerabilities, please flag them directly to security@nexus.os." },

      // Fallback Greetings & Closures (49-55)
      { keywords: ['hello', 'hi', 'hey', 'greetings'], response: "Hello! I am the Nexus AI Assistant. How can I assist you with your customer support ticket or dashboard operations today?" },
      { keywords: ['thanks', 'thank you', 'appreciate'], response: "You're welcome! I'm glad I could help. Let me know if there's anything else you need." },
      { keywords: ['bye', 'goodbye', 'exit'], response: "Goodbye! Feel free to reach out again if you encounter any other system issues. Have a great day!" },
      { keywords: ['help', 'what can you do'], response: "I can help you troubleshoot authentication, billing, server status, database queries, and explain ticket queue positioning." },
      { keywords: ['awesome', 'cool', 'great'], response: "Perfect! Let me know if you need help with anything else in your Nexus dashboard." },
      { keywords: ['yes', 'correct'], response: "Understood. Please let me know how you would like to proceed or if you need to submit a ticket." },
      { keywords: ['no', 'nope'], response: "Okay, let me know if there's any other topic or service exception I can clarify for you." }
    ];

    this.defaultResponse = "I have noted your input. If you are experiencing a system exception or need agent review, please raise a support ticket via the Ticket Center so an engineer can examine your issue.";
  }

  /**
   * Generates a conversational AI response based on keyword detection
   * @param {string} text - User message
   * @returns {string} Response text
   */
  generateResponse(text) {
    if (!text || typeof text !== 'string') {
      return this.defaultResponse;
    }

    const cleanText = text.toLowerCase();

    // Iterate through rules and return first match
    for (const rule of this.responses) {
      if (rule.keywords.some(kw => cleanText.includes(kw))) {
        return rule.response;
      }
    }

    return this.defaultResponse;
  }
}

module.exports = new AISimulationService();
