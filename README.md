## UnionMaster CRM – Backend

### Overview
UnionMaster’s backend is a Node.js (Express) service that exposes JWT-secured REST APIs, Socket.IO real-time events, and background email/notification helpers for the CRM experience. A production instance is live at [https://backend-master-tpmq.onrender.com](https://backend-master-tpmq.onrender.com).

### Stack
- Node.js 20 + Express 4
- Sequelize ORM (PostgreSQL)
- Socket.IO for push updates (lead + activity events)
- JWT authentication + role-based guards
- Nodemailer (Gmail SMTP)

### ER Diagram
```mermaid
erDiagram
  USERS ||--o{ LEADS : "owns"
  LEADS ||--o{ ACTIVITIES : "timeline entries"
  USERS ||--o{ NOTIFICATIONS : "receives"
  NOTIFICATIONS }o--|| LEADS : "references"

  USERS {
    int id PK
    string name
    string email unique
    string role
    string password_hash
  }
  LEADS {
    int id PK
    string name
    string email
    string phone
    enum status
    int ownerId FK
  }
  ACTIVITIES {
    int id PK
    int leadId FK
    enum type
    string subject
    text description
    timestamptz scheduledAt
  }
  NOTIFICATIONS {
    int id PK
    int userId FK nullable
    text message
    jsonb data
    bool isRead
  }
```

### Project Structure
```
backend/
├── config/           # DB + Sequelize bootstrap
├── controllers/      # Route handlers
├── middleware/       # auth + role guards
├── models/           # Sequelize models + associations
├── routers/          # Express routers mounted under /api
├── utils/            # Email + socket helpers
├── tests/            # Supertest suites
└── start.js          # initApp exported for tests/server
```

### Setup Guide
```bash
cd backend
cp .env.example .env   # populate values below
npm install
npm run dev            # nodemon (uses PORT, defaults to 5000)
```

`.env` keys:
| Key | Description |
| --- | ----------- |
| `PORT` | API port (defaults 5000) |
| `DATABASE_URL` | Postgres connection string |
| `JWT_SECRET` | Token signing secret |
| `EMAIL_USER` / `EMAIL_PASS` | Gmail creds (optional; disables email if missing) |

### Scripts
| Command | Description |
| --- | --- |
| `npm run dev` | Nodemon development server |
| `npm start` | Production server (node index.js) |
| `npm test` | Jest + Supertest (auth smoke tests) |

### API Reference
Base path: `/api`

| Method & Path | Description | Auth | Body |
| --- | --- | --- | --- |
| `POST /auth/register` | Create user | — | `{name, email, password, role}` |
| `POST /auth/login` | JWT login | — | `{email, password}` |
| `GET /leads` | List leads | Bearer | — |
| `POST /leads` | Create lead | Bearer | `{name, email, phone?, ownerId?}` |
| `PUT /leads/:id` | Update lead | Bearer | Partial lead |
| `DELETE /leads/:id` | Delete lead | Bearer | — |
| `GET /activities/lead/:leadId` | Timeline entries | Bearer | — |
| `POST /activities` | Log activity | Bearer | `{leadId, type, description, ...}` |
| `GET /notifications` | Fetch user + broadcast notifications | Bearer | — |
| `PUT /notifications/mark-all-read` | Mark personal notifications read | Bearer | — |

Real-time events emitted via Socket.IO:
- `lead_created`, `lead_updated`, `lead_deleted`
- `activity_added`
- `notification_created`

### Testing
Local integration tests rely on a running Postgres. Configure `DATABASE_URL` with a dedicated schema and run:
```bash
npm test
```

### Deployment Notes
- Ensure `DATABASE_URL` provides SSL options if required by the host.
- For hosted frontends, expose `REACT_APP_API_URL` and `REACT_APP_SOCKET_URL` that point to this backend.
- When adding new columns (e.g., activities), remember to extend `ensureActivitySchema.js` if zero-downtime migrations are needed.

