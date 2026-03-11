# InternTrack Backend API

Node.js + Express + PostgreSQL + Prisma backend for the InternTrack platform.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your values
cp .env.example .env

# 3. Setup database
npx prisma migrate dev --name init
npx prisma generate

# 4. Seed demo data
npm run db:seed

# 5. Start development server
npm run dev
```

Server runs at: `http://localhost:5000`

---

## Demo Accounts (after seeding)

| Role    | Email                    | Password |
|---------|--------------------------|----------|
| Student | arjun@student.com        | demo123  |
| Faculty | prof@college.com         | demo123  |
| Company | hr@google.com            | demo123  |
| Admin   | admin@interntrack.com    | demo123  |

---

## API Reference

### Auth
| Method | Route                        | Access  | Description        |
|--------|------------------------------|---------|--------------------|
| POST   | /api/auth/register           | Public  | Register new user  |
| POST   | /api/auth/login              | Public  | Login              |
| GET    | /api/auth/me                 | All     | Get current user   |
| PUT    | /api/auth/change-password    | All     | Change password    |

### Colleges
| Method | Route           | Access  | Description        |
|--------|-----------------|---------|--------------------|
| GET    | /api/colleges   | Public  | Get all colleges   |
| GET    | /api/colleges/:id | Public | Get one college  |

### Internships
| Method | Route                        | Access   | Description              |
|--------|------------------------------|----------|--------------------------|
| GET    | /api/internships             | All      | Browse with filters       |
| GET    | /api/internships/:id         | All      | Get one internship        |
| POST   | /api/internships             | Company  | Post new internship       |
| PUT    | /api/internships/:id         | Company  | Edit internship           |
| DELETE | /api/internships/:id         | Company  | Remove internship         |
| POST   | /api/internships/:id/apply   | Student  | Apply to internship       |
| GET    | /api/internships/recommendations | Student | AI-matched internships |

### Students
| Method | Route                    | Access  | Description             |
|--------|--------------------------|---------|-------------------------|
| GET    | /api/students/profile    | Student | Get profile             |
| PUT    | /api/students/profile    | Student | Update profile          |
| POST   | /api/students/resume     | Student | Upload resume (PDF)     |
| GET    | /api/students/applications | Student | My applications        |
| GET    | /api/students/skill-gaps | Student | Skill gap analysis      |
| POST   | /api/students/skill-gaps | Student | Update skill gap        |
| GET    | /api/students/ratings    | Student | Company ratings         |
| POST   | /api/students/ratings    | Student | Rate a company          |
| GET    | /api/students/calendar   | Student | Get calendar events     |
| POST   | /api/students/calendar   | Student | Add calendar event      |
| DELETE | /api/students/calendar/:id | Student | Delete event          |

### Applications
| Method | Route                        | Access  | Description             |
|--------|------------------------------|---------|-------------------------|
| GET    | /api/applications/company    | Company | All applicants          |
| PUT    | /api/applications/:id/status | Company | Update status           |
| GET    | /api/applications/faculty    | Faculty | Students to validate    |

### Certificates
| Method | Route                        | Access         | Description       |
|--------|------------------------------|----------------|-------------------|
| GET    | /api/certificates            | Student        | Get certificates  |
| POST   | /api/certificates            | Student        | Upload certificate|
| PUT    | /api/certificates/:id/verify | Faculty/Admin  | Verify certificate|
| DELETE | /api/certificates/:id        | Student/Admin  | Delete            |

### Notifications
| Method | Route                        | Access | Description          |
|--------|------------------------------|--------|----------------------|
| GET    | /api/notifications           | All    | Get notifications    |
| PUT    | /api/notifications/read-all  | All    | Mark all read        |
| PUT    | /api/notifications/:id/read  | All    | Mark one read        |
| DELETE | /api/notifications/:id       | All    | Delete one           |

### Faculty
| Method | Route                    | Access  | Description             |
|--------|--------------------------|---------|-------------------------|
| GET    | /api/faculty/profile     | Faculty | Get faculty profile     |
| GET    | /api/faculty/students    | Faculty | Students from college   |
| POST   | /api/faculty/feedback    | Faculty | Submit mentor feedback  |
| POST   | /api/faculty/validate    | Faculty | Validate student intern |

### Company
| Method | Route                               | Access  | Description         |
|--------|-------------------------------------|---------|---------------------|
| GET    | /api/companies/profile              | Company | Get company profile |
| PUT    | /api/companies/profile              | Company | Update profile      |
| GET    | /api/companies/applicants           | Company | All applicants      |
| PUT    | /api/companies/applicants/:id/status| Company | Update app status   |

### Admin
| Method | Route                           | Access | Description              |
|--------|---------------------------------|--------|--------------------------|
| GET    | /api/admin/stats                | Admin  | Dashboard statistics     |
| GET    | /api/admin/colleges             | Admin  | Manage colleges          |
| POST   | /api/admin/colleges             | Admin  | Add college              |
| GET    | /api/admin/users                | Admin  | Manage users             |
| PUT    | /api/admin/users/:id/toggle     | Admin  | Activate/deactivate user |
| GET    | /api/admin/companies/pending    | Admin  | Pending company approvals|
| PUT    | /api/admin/companies/:id/verify | Admin  | Verify company           |
| GET    | /api/admin/internships          | Admin  | Monitor all internships  |
| GET    | /api/admin/reports              | Admin  | System reports           |

---

## Deployment (Render)

1. Push to GitHub
2. Go to render.com → New Web Service
3. Connect your repo
4. Set:
   - Build Command: `npm install && npx prisma generate`
   - Start Command: `npm start`
5. Add all `.env` variables in the Environment tab
6. Deploy

---

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: JWT + bcryptjs
- **File Upload**: Multer + Cloudinary
- **Real-time**: Socket.io (notifications)
- **Email**: Nodemailer
