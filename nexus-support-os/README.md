# Nexus Support OS

**Nexus Support OS** is a modern, enterprise-grade AI-powered customer support and incident orchestration platform. Featuring a dark-theme Security Operations Center (SOC) aesthetic inspired by Linear, Notion, and Supabase dashboards, it delivers user and admin authentication, live queue visualizers, smart ticket auto-classification (Smart Routing), simulated AI chat helpdesk, and administrative command consoles with logs and aggregates.

---

## 1. Project Directory Structure

```
nexus-support-os/
├── README.md              # System documentation & API guide
├── server/                # Express backend application
│   ├── config/
│   │   └── db.js          # PostgreSQL Connection client
│   ├── controllers/       # HTTP Controllers (Auth, Tickets, Queues, etc.)
│   │   ├── auth.js
│   │   ├── chat.js
│   │   ├── dashboard.js
│   │   ├── queue.js
│   │   └── ticket.js
│   ├── db/
│   │   ├── alter.js       # SQL migration helper (routing fields update)
│   │   ├── seed.js        # Seed file with default sandbox accounts & sample tickets
│   │   └── schema.sql     # Base database tables & indexes definitions
│   ├── middleware/        # Middlewares (JWT verify, roles, error handler)
│   │   ├── auth.js
│   │   └── error.js
│   ├── routes/
│   │   └── api.js         # API Route definitions
│   ├── services/          # Core Business logic
│   │   ├── ai.js          # Simulated AI chat care with 50+ keywords classifiers
│   │   └── routing.js     # Smart routing auto-categorization engine
│   ├── index.js           # Express App entrypoint & Background simulator
│   ├── package.json       # Backend dependencies list
│   └── .env               # Server env config
└── client/                # Vite React frontend application
    ├── index.html
    ├── tailwind.config.js # Tailwind CSS configuration
    ├── postcss.config.js  # PostCSS configuration
    ├── vite.config.js     # Vite configuration
    ├── package.json       # Frontend dependencies list
    └── src/
        ├── main.jsx       # App entrypoint
        ├── App.jsx        # Routing structure & Protected guards
        ├── index.css      # Core styles & Tailwind v4 config
        ├── components/
        │   └── Layout.jsx # Core shell containing navigation sidebar
        ├── context/
        │   └── AuthContext.jsx # Shared Authentication state
        └── pages/         # High-fidelity dashboard pages
            ├── Landing.jsx        # Glowing SOC-style intro page
            ├── Login.jsx          # User login gateway card
            ├── Register.jsx       # Registration interface
            ├── Dashboard.jsx      # Workspace overview & ticket submits
            ├── TicketCenter.jsx   # List of tickets with search/filters
            ├── TicketDetails.jsx  # Detailed ticket log with smart diagnostics
            ├── QueueMonitor.jsx   # Interactive queue pipelines visualizer
            ├── AIChat.jsx         # Simulated real-time AI assistant portal
            └── AdminDashboard.jsx # Admin aggregates, log streams, & backlog
```

---

## 2. Database Schema (PostgreSQL)

Nexus Support OS runs on PostgreSQL port `5433` using a database named `nexus_support_os`. The relational tables are:

### `users`
Stores user profile information.
* `id` (UUID, PK, default: `uuid_generate_v4()`)
* `name` (VARCHAR, not null)
* `email` (VARCHAR, unique, not null)
* `password_hash` (VARCHAR, not null)
* `role` (VARCHAR, default `'user'`)
* `created_at` (TIMESTAMP WITH TIME ZONE)

### `tickets`
Stores workspace complaints, statuses, priorities, and classification metadata.
* `id` (UUID, PK, default: `uuid_generate_v4()`)
* `ticket_number` (VARCHAR, unique, not null) - format: `NEX-2026-000XXX`
* `user_id` (UUID, FK -> `users(id)`, cascade delete)
* `category` (VARCHAR, not null)
* `subject` (VARCHAR, not null)
* `description` (TEXT, not null)
* `priority` (VARCHAR) - `Low`, `Medium`, `High`
* `status` (VARCHAR) - `Open`, `In Progress`, `Waiting`, `Resolved`, `Closed`
* `assigned_to` (UUID, FK -> `users(id)`, set null)
* `routing_decision` (VARCHAR) - Classifier category result
* `confidence_score` (NUMERIC) - AI confidence mapping
* `explanation` (TEXT) - Routing rationale
* `created_at` (TIMESTAMP WITH TIME ZONE)
* `updated_at` (TIMESTAMP WITH TIME ZONE)

### `ticket_queues`
Stores active items waiting for support specialist actions.
* `id` (UUID, PK, default: `uuid_generate_v4()`)
* `ticket_id` (UUID, unique, FK -> `tickets(id)`)
* `user_id` (UUID, FK -> `users(id)`)
* `position` (INTEGER, not null)
* `estimated_wait_mins` (INTEGER, not null)
* `created_at` (TIMESTAMP WITH TIME ZONE)

### `chat_messages`
Stores simulated AI chat interaction logs.
* `id` (UUID, PK, default: `uuid_generate_v4()`)
* `user_id` (UUID, FK -> `users(id)`)
* `message` (TEXT, not null)
* `response` (TEXT, not null)
* `timestamp` (TIMESTAMP WITH TIME ZONE)

### `logs`
Stores system audit events and queue updates.
* `id` (UUID, PK, default: `uuid_generate_v4()`)
* `action` (VARCHAR, not null) - e.g., `TICKET_CREATE`, `AGENT_AUTO_RESOLVE`
* `details` (TEXT)
* `timestamp` (TIMESTAMP WITH TIME ZONE)

---

## 3. Setup Instructions

### Prerequisites
* Node.js (v18+)
* PostgreSQL running locally on port `5433`

### Environment Configuration
Configure credentials in `server/.env`:
```env
PORT=5000
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=nexus_support_os
JWT_SECRET=nexus_secret_key_2026_soc
JWT_EXPIRES_IN=7d
```

### Run Database Migration & Seeding
In the `/server` directory, run:
```bash
# Apply schema columns alterations
node db/alter.js

# Populate default testing accounts, sample tickets, queues, and log records
node db/seed.js
```

### Start Servers

1. **Start Express Backend Server (Port 5000)**:
   ```bash
   cd server
   npm install
   npm run start
   ```

2. **Start Vite React Client (Port 5173)**:
   ```bash
   cd client
   npm install
   npm run dev
   ```

3. **Navigate to the Platform**:
   Access the app at: `http://localhost:5173/`

---

## 4. Test Sandbox Accounts

Use the following seeded credentials on the login screen to explore different user roles:

| Role | Email | Password | Features Accessible |
| :--- | :--- | :--- | :--- |
| **User** | `user@nexus.os` | `user123` | File complaints, view wait times, chat with AI, escalate ticket priority |
| **Admin** | `admin@nexus.os` | `admin123` | View executive metrics, logs list, category graphs, assign agents, resolve backlog |

---

## 5. API Documentation

All API requests should include the header `Authorization: Bearer <JWT_TOKEN>` for protected routes.

### Auth API
* `POST /api/register`: Register a new workspace account.
* `POST /api/login`: Authenticate credentials and receive a JWT.
* `GET /api/profile`: Retrieve profile information of the current session.

### Tickets API
* `POST /api/tickets`: File a complaint. Triggers the classification engine and places user in the queue.
* `GET /api/tickets`: Retrieve tickets. Normal users get their own; admins get all.
* `GET /api/tickets/:id`: Retrieve details for a specific ticket, including classification diagnostics.
* `PUT /api/tickets/:id`: Update ticket priority, status, or assignee (admin-only).

### Chat API
* `POST /api/chat`: Send a message to the support bot and get a pre-classified simulated reply.
* `GET /api/chat`: Fetch conversation history.

### Queue API
* `GET /api/queue`: Get current queue info (ahead count, estimated wait, ticket references).

### Dashboard & Analytics API
* `GET /api/dashboard`: Fetch summary stats (active/resolved counts) for the user.
* `GET /api/admin/analytics`: Fetch SOC dashboard aggregates, log arrays, category graphs (restricted to admins).
