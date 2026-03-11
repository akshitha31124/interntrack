# 🎓 InternTrack — Full Stack

Complete internship management platform with React frontend and Node.js/Express backend.

---

## 📁 Project Structure

```
interntrack-fullstack/
├── frontend/          ← React + Vite app
│   ├── src/
│   │   ├── App.jsx    ← Main InternTrack component
│   │   └── main.jsx   ← Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/           ← Node.js + Express API
│   ├── src/
│   │   ├── index.js
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── config/
│   │   └── utils/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── .env.example
│   └── package.json
│
└── README.md          ← This file
```

---

## 🚀 Setup Guide

### Step 1 — Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy env file and fill in your values
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/interntrack"
JWT_SECRET="your-secret-key"
PORT=5000
CLIENT_URL=http://localhost:5173
```

```bash
# Create database tables
npx prisma migrate dev --name init
npx prisma generate

# Seed demo data (optional)
npm run db:seed

# Start backend
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### Step 2 — Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🔐 Demo Login Accounts (after seeding)

| Role    | Email                      | Password |
|---------|----------------------------|----------|
| Student | arjun@student.com          | demo123  |
| Faculty | prof@college.com           | demo123  |
| Company | hr@google.com              | demo123  |
| Admin   | admin@interntrack.com      | demo123  |

---

## 🌐 Deploy to Production

### Frontend → Vercel
1. Push `frontend/` folder to GitHub
2. Go to [vercel.com](https://vercel.com) → Import repo
3. Framework: **Vite** — Deploy ✅

### Backend → Render
1. Push `backend/` folder to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Build: `npm install && npx prisma generate`
4. Start: `npm start`
5. Add environment variables → Deploy ✅

### Database → Supabase (Free)
1. Go to [supabase.com](https://supabase.com) → New project
2. Copy the **Connection URI** from Settings → Database
3. Paste as `DATABASE_URL` in your backend `.env`

---

## 🛠 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Vite, CSS-in-JS         |
| Backend   | Node.js, Express.js               |
| Database  | PostgreSQL + Prisma ORM           |
| Auth      | JWT + bcryptjs                    |
| Files     | Multer + Cloudinary               |
| Realtime  | Socket.io (notifications)         |
| Fonts     | Cabinet Grotesk + Satoshi         |

---

## 📡 API Endpoints Summary

```
POST  /api/auth/register
POST  /api/auth/login
GET   /api/auth/me

GET   /api/colleges
GET   /api/internships          ?domain=&mode=&type=&search=
POST  /api/internships/:id/apply
GET   /api/internships/recommendations

GET   /api/students/profile
PUT   /api/students/profile
POST  /api/students/resume
GET   /api/students/applications
GET   /api/students/skill-gaps
GET   /api/students/calendar

GET   /api/companies/applicants
PUT   /api/companies/applicants/:id/status

GET   /api/faculty/students
POST  /api/faculty/feedback
POST  /api/faculty/validate

GET   /api/notifications
PUT   /api/notifications/read-all

GET   /api/admin/stats
GET   /api/admin/colleges
GET   /api/admin/users
GET   /api/admin/reports
```
