# AdFlow Pro — Gig-Based Service Marketplace

A production-style, full-stack gig marketplace platform (Fiverr-like) built with the MERN stack. Features multi-role workflows, escrow-style payments, content moderation, automation, and analytics.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) |
| Validation | express-validator |
| Automation | node-cron |
| Charts | Recharts |

---

## Roles

| Role | Access |
|---|---|
| Client | Browse, order, pay, review |
| Provider | Create gigs, manage orders, deliver work |
| Moderator | Review and approve/reject/flag gigs |
| Admin | Verify payments, manage users, handle disputes, analytics |
| SuperAdmin | Full system access |

---

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone / Extract the project

```bash
cd project
```

### 2. Setup Server

```bash
cd server
cp .env.example .env   # Edit .env with your MongoDB URI and JWT secret
npm install
```

**.env variables:**
```
MONGO_URI=mongodb://localhost:27017/adflowpro
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
```

### 3. Seed the Database

```bash
node seed.js
```

This creates:
- 5 user roles (admin, moderator, 3 providers, 3 clients)
- 5 categories
- 18 gigs with packages and media
- Provider profiles

**Seed credentials:**
| Role | Email | Password |
|---|---|---|
| Admin | admin@adflow.com | Admin123! |
| Moderator | mod@adflow.com | Mod123! |
| Provider | sara@provider.com | Pass123! |
| Provider | ahmed@provider.com | Pass123! |
| Client | client1@adflow.com | Pass123! |

### 4. Start Server

```bash
npm run dev       # Development (nodemon)
npm start         # Production
```

Server runs at: `http://localhost:5000`

### 5. Setup Client

```bash
cd ../client
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Deployment

### Deploy to Render (Backend)

1. Push code to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Root directory: `server`
4. Build command: `npm install`
5. Start command: `node src/index.js`
6. Add environment variables (MONGO_URI, JWT_SECRET, NODE_ENV=production)

### Deploy to Vercel (Frontend)

1. Create a new project on [vercel.com](https://vercel.com)
2. Root directory: `client`
3. Framework: Vite
4. Add env variable: `VITE_API_URL=https://your-render-backend.onrender.com/api`
5. Update `client/src/services/api.js` to use `import.meta.env.VITE_API_URL`

### MongoDB Atlas (Cloud Database)

1. Create cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Get your connection string
3. Set `MONGO_URI=mongodb+srv://...` in your environment

---

## API Documentation

Import `AdFlowPro_API_Collection.json` into Postman for the full API reference.

**Base URL:** `http://localhost:5000/api`

| Group | Endpoints |
|---|---|
| Auth | POST /auth/register, /auth/login, /auth/forgot-password, /auth/reset-password |
| Public | GET /gigs, /gigs/:slug, /categories, /profiles/provider/:id |
| Client | GET/POST /client/dashboard, /client/orders, /client/payments |
| Provider | GET/POST /provider/dashboard, /provider/gigs, /provider/orders |
| Moderator | GET/PATCH /moderator/gig-review-queue, /moderator/gigs/:id/review |
| Admin | GET/PATCH /admin/payment-queue, /admin/users, /admin/disputes, /admin/analytics |

---

## Scheduled Automation (node-cron)

| Job | Schedule | Purpose |
|---|---|---|
| Deadline Reminder | Every hour | Notify client + provider 24h before deadline |
| Mark Delayed Orders | Every 30 min | Flag overdue in-progress orders |
| Auto-Close Completed | Daily at 2 AM | Close orders 3 days after completion |
| System Heartbeat | Every 15 min | Insert health log into audit_logs |

---

## Gig Lifecycle

```
Draft → Submitted → Under Review → Approved → Active
                                           ↓
                                    Order Placed → Payment Pending → Payment Verified
                                                                           ↓
                                                                      In Progress → Delivered → Completed → Closed
                                                                           ↑               ↓
                                                                    Revision Requested ←──┘
```

---

## Project Structure

```
project/
├── client/                   # React frontend
│   └── src/
│       ├── pages/            # All route pages
│       ├── components/       # Shared components
│       ├── hooks/            # useAuth hook
│       └── services/         # Axios API instance
└── server/                   # Node.js backend
    └── src/
        ├── controllers/      # Business logic
        ├── models/           # Mongoose schemas
        ├── routes/           # Express routers
        ├── middlewares/      # Auth & role guards
        ├── validators/       # Input validation rules
        ├── cron/             # Scheduled jobs
        ├── utils/            # Audit logger, notify
        └── config/           # DB connection
```
