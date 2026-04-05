# ZorvynLedger — Finance Dashboard API

> Backend Developer Intern Assignment · Zorvyn FinTech  
> A production-style REST API for a role-based finance dashboard system.

---

## Tech Stack

| Layer      | Choice              |
|------------|---------------------|
| Runtime    | Node.js             |
| Framework  | Express.js          |
| Database   | SQLite via Prisma   |
| Auth       | JWT                 |
| Validation | Zod                 |

---

## Quick Start

```bash
# 1. Install dependencies + generate Prisma client + push schema + seed DB
npm run setup

# 2. Start the server
npm run dev          # with nodemon (auto-reload)
npm start            # production
```

Server starts at **http://localhost:3000**

---

## Demo Credentials

All accounts use password: `password123`

| Email                  | Role    |
|------------------------|---------|
| admin@zorvyn.com       | ADMIN   |
| analyst@zorvyn.com     | ANALYST |
| viewer@zorvyn.com      | VIEWER  |

---

## API Reference

### Auth

| Method | Endpoint              | Description         | Auth |
|--------|-----------------------|---------------------|------|
| POST   | /api/auth/register    | Create account      | ❌   |
| POST   | /api/auth/login       | Login, get JWT      | ❌   |

**Register body:**
```json
{
  "name":     "Jane Doe",
  "email":    "jane@example.com",
  "password": "secret123",
  "role":     "VIEWER"
}
```

**Login body:**
```json
{ "email": "admin@zorvyn.com", "password": "password123" }
```

**Response** (both):
```json
{
  "success": true,
  "data": {
    "user":  { "id": 1, "name": "Alice Admin", "role": "ADMIN", ... },
    "token": "eyJhbGci..."
  }
}
```

> All subsequent requests require: `Authorization: Bearer <token>`

---

### Users `(ADMIN only)`

| Method | Endpoint                  | Description        |
|--------|---------------------------|--------------------|
| GET    | /api/users                | List all users     |
| PATCH  | /api/users/:id/role       | Change user role   |
| PATCH  | /api/users/:id/status     | Activate/deactivate|

**PATCH role body:** `{ "role": "ANALYST" }`  
**PATCH status body:** `{ "status": "INACTIVE" }`

---

### Transactions

| Method | Endpoint               | Roles              | Description        |
|--------|------------------------|--------------------|--------------------|
| GET    | /api/transactions      | ALL                | List + filter      |
| GET    | /api/transactions/:id  | ALL                | Single record      |
| POST   | /api/transactions      | ADMIN              | Create             |
| PATCH  | /api/transactions/:id  | ADMIN              | Update             |
| DELETE | /api/transactions/:id  | ADMIN              | Soft delete        |

**Query parameters for GET /api/transactions:**

| Param      | Type   | Example            | Description             |
|------------|--------|--------------------|-------------------------|
| page       | number | `?page=2`          | Page number (default 1) |
| limit      | number | `?limit=10`        | Per page (max 100)      |
| type       | string | `?type=EXPENSE`    | INCOME or EXPENSE       |
| category   | string | `?category=Salary` | Partial match           |
| startDate  | string | `?startDate=2025-01-01` | ISO date          |
| endDate    | string | `?endDate=2025-03-31`   | ISO date          |
| minAmount  | number | `?minAmount=1000`  | Min amount filter       |
| maxAmount  | number | `?maxAmount=50000` | Max amount filter       |
| sortBy     | string | `?sortBy=amount`   | date/amount/category    |
| sortOrder  | string | `?sortOrder=asc`   | asc or desc             |

**POST body:**
```json
{
  "amount":   42000,
  "type":     "EXPENSE",
  "category": "Salaries",
  "date":     "2025-03-01T00:00:00.000Z",
  "notes":    "March payroll"
}
```

---

### Dashboard

| Method | Endpoint                      | Roles           | Description              |
|--------|-------------------------------|-----------------|--------------------------|
| GET    | /api/dashboard/summary        | ALL             | Income / expenses / net  |
| GET    | /api/dashboard/recent         | ALL             | Last 10 transactions     |
| GET    | /api/dashboard/by-category    | ANALYST, ADMIN  | Grouped totals           |
| GET    | /api/dashboard/trends         | ANALYST, ADMIN  | Monthly breakdown        |

**GET /api/dashboard/trends** accepts `?months=6` (default: 6, max: 24)

**Summary response:**
```json
{
  "totalIncome":       582000,
  "totalExpenses":     345600,
  "netBalance":        236400,
  "transactionCount":  42,
  "status":            "surplus"
}
```

---

## Role Permission Matrix

| Action                      | VIEWER | ANALYST | ADMIN |
|-----------------------------|--------|---------|-------|
| View transactions           | ✅     | ✅      | ✅    |
| Filter & search             | ✅     | ✅      | ✅    |
| Dashboard summary + recent  | ✅     | ✅      | ✅    |
| Advanced insights           | ❌     | ✅      | ✅    |
| Create / Edit / Delete      | ❌     | ❌      | ✅    |
| Manage users                | ❌     | ❌      | ✅    |

---

## Architecture

```
Request
   ↓
Router       → defines endpoints
   ↓
Middleware   → authenticate (JWT) + roleGuard (RBAC)
   ↓
Controller  → parses req, sends res
   ↓
Service     → all business logic
   ↓
Prisma      → data access only (SQLite)
```

---

## Key Design Decisions

**Soft Delete** — `deletedAt` timestamp instead of hard delete preserves financial history, mirroring real compliance requirements.

**Audit Log** — every admin CREATE / UPDATE / DELETE / ROLE_CHANGE writes a tamper-evident log entry with `userId`, `action`, `entity`, `entityId`, and `timestamp`.

**SQL-level Aggregation** — dashboard data is computed by iterating DB results in the service layer, keeping controllers thin and avoiding N+1 queries.

**Zod Validation** — all inputs are validated in the service layer before touching the database, with clear per-field error messages bubbled up to the client.

**Standardised Responses** — every endpoint returns `{ success, message, data }` via `apiResponse.js` helpers.

---

## Folder Structure

```
zorvyn-ledger/
├── prisma/
│   ├── schema.prisma       ← User, Transaction, AuditLog models
│   └── seed.js             ← Demo users + 42 transactions
├── src/
│   ├── routes/             ← Express routers (thin)
│   ├── controllers/        ← Parse req → call service → send res
│   ├── services/           ← All business logic + validation
│   ├── middleware/
│   │   ├── authenticate.js ← JWT verification
│   │   └── roleGuard.js    ← RBAC factory
│   ├── utils/
│   │   ├── auditLog.js     ← logAction() helper
│   │   └── apiResponse.js  ← success/error response helpers
│   └── app.js              ← Express app + middleware registration
├── .env                    ← DB URL + JWT secret
├── server.js               ← Entry point
└── README.md
```

---

## Environment Variables

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=3000
```
