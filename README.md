# Nexus // Request Routing & Incident Orchestration Platform

Nexus is a production-grade, highly modular request routing and incident orchestration platform. It is designed to ingest tickets or payloads from multiple sources, classify them using a pluggable Routing Engine, store execution decisions and operational logs, and expose real-time metrics through a high-fidelity Security Operations Center (SOC) style dashboard.

---

## 1. Project Architecture

The platform is built using a layered architecture designed for scalability, separation of concerns, and future AI extensibility:

```mermaid
graph TD
    A[Ingest Clients / APIs] -->|POST /api/ingest| B(Express Server)
    B -->|Ingest Payload| C[API Router]
    C -->|Route Decision request| D[Routing Engine Service]
    C -->|Store Request / Route / Log| E[Database Service Layer]
    E -->|Write / Read Queries| F[(Supabase PostgreSQL)]
    C -->|Aggregate Metrics| G[Metrics Service Layer]
    H[SOC Dashboard Client] -->|GET /api/metrics| G
    H -->|GET /health| B
    H -->|GET /api/requests & /api/logs| E
```

---

## 2. Database Schema

Nexus uses three core relational tables. The schemas are fully optimized for rapid query operations and log streaming:

### `requests`
Stores the raw payload and metadata of incoming routing requests.
* `id` (UUID, Primary Key, default: `gen_random_uuid()`)
* `created_at` (Timestamp, default: `now()`)
* `source` (Text, default: `'api'`)
* `payload` (JSONB, not null)
* `priority` (Integer, default: `1`)

### `routes`
Stores the routing engine classifications and confidence metrics.
* `id` (BigInt, Primary Key, Auto-incrementing)
* `request_id` (UUID, Foreign Key referencing `requests.id`, cascade delete)
* `route_type` (Text, not null)
* `confidence` (Numeric, not null)
* `reason` (Text)

### `logs`
Stores operational logs for performance audit, latency tracking, and exception handling.
* `id` (BigInt, Primary Key, Auto-incrementing)
* `request_id` (UUID, Foreign Key referencing `requests.id`, cascade delete)
* `status` (Text, not null) - e.g., `'processed'`, `'failed'`
* `latency_ms` (Integer, not null)
* `notes` (Text)
* `created_at` (Timestamp, default: `now()`)

---

## 3. API Endpoints

All APIs use standard REST conventions and return structured JSON responses.

### System Health
* **Endpoint**: `GET /health`
* **Response**:
```json
{
  "status": "ok",
  "databaseConnected": true,
  "timestamp": "2026-06-18T09:30:00.000Z"
}
```

### Ingestion & Classification
* **Endpoint**: `POST /api/ingest` (also supports legacy `POST /ingest` fallback)
* **Headers**: `Content-Type: application/json`
* **Request Body**:
```json
{
  "text": "The database cpu usage is spiking, causing network latency on our servers.",
  "source": "monitoring_agent",
  "priority": 2
}
```
* **Response**:
```json
{
  "success": true,
  "request_id": "8c5b36fa-77fa-48b4-9c09-02682977b312",
  "route": "infrastructure",
  "confidence": 0.88,
  "reason": "Hardware/infrastructure keywords detected"
}
```

### Observability Metrics
* **Endpoint**: `GET /api/metrics`
* **Response**:
```json
{
  "totalRequests": 42,
  "totalRoutes": 42,
  "averageLatency": 54.2,
  "successRate": 100.0,
  "successCount": 42,
  "failureCount": 0,
  "last24HourTraffic": 15,
  "routeDistribution": {
    "fraud_check": 12,
    "incident_response": 8,
    "authentication": 10,
    "infrastructure": 6,
    "helpdesk": 4,
    "general_processing": 2
  }
}
```

### Data Feeds
* **GET /api/requests**: Retrieve a list of recently ingested request payloads.
* **GET /api/routes**: Retrieve a list of recent route decisions.
* **GET /api/logs**: Retrieve operational engine and security processing logs.

---

## 4. How to Run

### Prerequisite Check
Ensure Node.js is installed.

### Setup Environment
Configure the connection secrets in `nexus-router/.env`:
```env
PORT=3000
SUPABASE_URL=https://<your-project>.supabase.co/rest/v1/
SUPABASE_KEY=<your-service-role-or-anon-key>
```

### Start the Server
Navigate to the `nexus-router` folder and run the start script:
```bash
cd nexus-router
npm start
```
The server will start listening on port `3000`.

### View Dashboard
Open your web browser and navigate to:
`http://localhost:3000`

---

## 5. Pluggable AI Routing Architecture (Roadmap)

The `RoutingEngine` inside `services/router.js` exposes a clean interface:
* `routeRequest(payload)`
* `calculateConfidence(route, payload)`
* `explainDecision(route, payload)`

This makes it incredibly simple to transition from the current high-performance keyword mapping to a large language model (LLM) classification model in the future:

```javascript
// Example of Future LLM Implementation
class AIRoutingEngine extends RoutingEngine {
  async routeRequest(payload) {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: `Classify this ticket: ${payload.text}` }]
    });
    // Parse route and confidence...
    return { route, confidence, reason };
  }
}
```
No API route handlers or database layer rewrites will be required when upgrading to AI routing.
