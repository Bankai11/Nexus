// Dynamic rendering helper configurations
const ROUTE_TAG_CLASSES = {
  fraud_check: 'tag-fraud',
  incident_response: 'tag-incident',
  authentication: 'tag-auth',
  infrastructure: 'tag-infra',
  helpdesk: 'tag-support',
  general_processing: 'tag-general'
};

const ROUTE_COLOR_VARS = {
  fraud_check: 'var(--accent-red)',
  incident_response: 'var(--accent-orange)',
  authentication: 'var(--accent-blue)',
  infrastructure: 'var(--accent-green)',
  helpdesk: 'var(--accent-cyan)',
  general_processing: 'var(--text-muted)'
};

const ROUTE_DISPLAY_NAMES = {
  fraud_check: 'Fraud Check',
  incident_response: 'Incident Response',
  authentication: 'Authentication',
  infrastructure: 'Infrastructure',
  helpdesk: 'Helpdesk Support',
  general_processing: 'General Queue'
};

// Start dashboard operations
document.addEventListener('DOMContentLoaded', () => {
  // Initial fetch
  refreshDashboard();

  // Set up auto-refresh
  const refreshInterval = setInterval(refreshDashboard, 5000);

  // Manual refresh button
  const manualBtn = document.getElementById('refresh-now-btn');
  if (manualBtn) {
    manualBtn.addEventListener('click', () => {
      manualBtn.style.transform = 'rotate(360deg)';
      refreshDashboard();
      setTimeout(() => {
        manualBtn.style.transform = '';
      }, 500);
    });
  }
});

/**
 * Fetch and refresh all elements on the dashboard
 */
async function refreshDashboard() {
  await Promise.all([
    fetchHealth(),
    fetchMetrics(),
    fetchRequests(),
    fetchRoutes(),
    fetchLogs()
  ]);
}

/**
 * Update system status indicators
 */
async function fetchHealth() {
  try {
    const res = await fetch('/health');
    if (!res.ok) throw new Error('API check failed');
    const data = await res.json();

    updateStatusIndicator('api-status', true);
    updateStatusIndicator('db-status', data.databaseConnected);
  } catch (err) {
    console.error("Health check fetch error:", err);
    updateStatusIndicator('api-status', false);
    updateStatusIndicator('db-status', false);
  }
}

function updateStatusIndicator(prefix, isOnline) {
  const dot = document.getElementById(`${prefix}-dot`);
  const text = document.getElementById(`${prefix}-text`);
  if (!dot || !text) return;

  if (isOnline) {
    dot.className = 'status-dot';
    text.textContent = 'Online';
    text.style.color = 'var(--accent-green)';
  } else {
    dot.className = 'status-dot offline';
    text.textContent = 'Offline';
    text.style.color = 'var(--accent-red)';
  }
}

/**
 * Fetch performance and route distribution metrics
 */
async function fetchMetrics() {
  try {
    const res = await fetch('/api/metrics');
    if (!res.ok) throw new Error('Metrics API failed');
    const data = await res.json();

    // Set simple metric numbers
    document.getElementById('metric-total-requests').textContent = data.totalRequests || 0;
    document.getElementById('metric-total-routes').textContent = data.totalRoutes || 0;
    document.getElementById('metric-avg-latency').textContent = `${data.averageLatency || 0} ms`;
    
    const successRateElement = document.getElementById('metric-success-rate');
    successRateElement.textContent = `${data.successRate || 100}%`;
    successRateElement.style.color = (data.successRate >= 95) ? 'var(--accent-green)' : 'var(--accent-orange)';

    // Render distribution bars
    renderDistribution(data.routeDistribution, data.totalRoutes || 1);

  } catch (err) {
    console.error("Metrics fetch error:", err);
  }
}

/**
 * Renders the route distribution bars
 */
function renderDistribution(dist = {}, total) {
  const container = document.getElementById('distribution-container');
  if (!container) return;

  container.innerHTML = '';
  
  // Create sorted entries
  const entries = Object.entries(dist).sort((a, b) => b[1] - a[1]);
  
  if (entries.length === 0) {
    container.innerHTML = '<div style="color: var(--text-muted); font-size: 0.8rem;">No distribution data.</div>';
    return;
  }

  entries.forEach(([key, val]) => {
    const percent = total > 0 ? (val / total) * 100 : 0;
    const color = ROUTE_COLOR_VARS[key] || 'var(--text-muted)';
    const name = ROUTE_DISPLAY_NAMES[key] || key;

    const itemHtml = `
      <div class="distribution-item">
        <div class="dist-info">
          <span class="dist-label">${name}</span>
          <span class="dist-count mono">${val} (${Math.round(percent)}%)</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar" style="width: ${percent}%; background-color: ${color}; box-shadow: 0 0 6px ${color};"></div>
        </div>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', itemHtml);
  });
}

/**
 * Fetch and render recent request records
 */
async function fetchRequests() {
  try {
    const res = await fetch('/api/requests');
    if (!res.ok) throw new Error('Requests API failed');
    const data = await res.json();

    const tbody = document.getElementById('requests-table-body');
    if (!tbody) return;

    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No requests processed yet.</td></tr>';
      return;
    }

    tbody.innerHTML = '';
    data.slice(0, 10).forEach(req => {
      const time = formatTimestamp(req.created_at);
      const payloadStr = typeof req.payload === 'object' ? JSON.stringify(req.payload) : req.payload;
      const preview = payloadStr.length > 50 ? `${payloadStr.slice(0, 50)}...` : payloadStr;

      const rowHtml = `
        <tr>
          <td class="mono">${time}</td>
          <td class="mono" style="font-weight:600; color: var(--accent-cyan);">${req.id}</td>
          <td><span class="tag tag-general">${req.source || 'api'}</span></td>
          <td class="mono">${req.priority}</td>
          <td class="payload-cell">
            <span class="payload-preview" title="${payloadStr.replace(/"/g, '&quot;')}">${escapeHtml(preview)}</span>
          </td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', rowHtml);
    });

  } catch (err) {
    console.error("Requests fetch error:", err);
  }
}

/**
 * Fetch and render recent route decisions
 */
async function fetchRoutes() {
  try {
    const res = await fetch('/api/routes');
    if (!res.ok) throw new Error('Routes API failed');
    const data = await res.json();

    const tbody = document.getElementById('routes-table-body');
    if (!tbody) return;

    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No route decisions recorded.</td></tr>';
      return;
    }

    tbody.innerHTML = '';
    data.slice(0, 10).forEach(route => {
      const tagClass = ROUTE_TAG_CLASSES[route.route_type] || 'tag-general';
      const confidence = `${Math.round(route.confidence * 100)}%`;
      
      const rowHtml = `
        <tr>
          <td class="mono" style="color: var(--text-muted);">${route.request_id}</td>
          <td><span class="tag ${tagClass}">${route.route_type}</span></td>
          <td class="mono" style="font-weight:600;">${confidence}</td>
          <td>${escapeHtml(route.reason || '')}</td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', rowHtml);
    });

  } catch (err) {
    console.error("Routes fetch error:", err);
  }
}

/**
 * Fetch and render processing logs
 */
async function fetchLogs() {
  try {
    const res = await fetch('/api/logs');
    if (!res.ok) throw new Error('Logs API failed');
    const data = await res.json();

    const container = document.getElementById('logs-container');
    if (!container) return;

    if (data.length === 0) {
      container.innerHTML = '<div style="color: var(--text-muted); font-size: 0.8rem; text-align: center; padding: 2rem;">No logs recorded yet.</div>';
      return;
    }

    container.innerHTML = '';
    data.slice(0, 25).forEach(log => {
      const time = formatTimestamp(log.created_at);
      const isSuccess = log.status === 'processed' || log.status === 'success';
      const statusClass = isSuccess ? 'success' : 'error';
      const statusText = isSuccess ? 'SUCCESS' : 'FAILED';
      
      const entryHtml = `
        <div class="log-entry ${statusClass}">
          <div class="log-header">
            <span class="log-time">${time}</span>
            <span class="log-latency">${log.latency_ms} ms</span>
          </div>
          <div>
            <span class="status-badge ${isSuccess ? 'status-processed' : 'status-failed'}">${statusText}</span>
            <span style="color: var(--text-main); margin-left: 0.5rem;">[Request #${log.request_id}]</span>
          </div>
          <div style="color: var(--text-muted); margin-top: 0.15rem; font-size: 0.7rem;">
            ${escapeHtml(log.notes || '')}
          </div>
        </div>
      `;
      container.insertAdjacentHTML('beforeend', entryHtml);
    });

  } catch (err) {
    console.error("Logs fetch error:", err);
  }
}

/**
 * Helper to escape HTML characters
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Helper to format timestamp string to HH:MM:SS
 */
function formatTimestamp(isoStr) {
  if (!isoStr) return '';
  const date = new Date(isoStr);
  return date.toLocaleTimeString([], { hour12: false });
}
