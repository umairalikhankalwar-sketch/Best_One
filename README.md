# Student Management System (MERN)

Admin-only app to manage student records: JWT auth, full CRUD, search, filters, sorting,
pagination, photo upload, CSV export, print view, and a statistics dashboard.

## Requirements
Node.js 18+ and a MongoDB instance (local or MongoDB Atlas).

## Setup
```bash
# 1. Backend
cd backend
cp .env.example .env        # set MONGODB_URI and a long random JWT_SECRET
npm install
npm run seed                # optional: creates admin@school.com / Admin@12345 (change it after login)
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```
No seed? Open the login page and use "First time here? Set up the administrator".
That option works only while no admin exists; after that, `POST /api/auth/register` requires a logged-in admin.

## Production (single server)
```bash
cd frontend && npm run build
cd ../backend && NODE_ENV=production npm start   # serves API + built React app on PORT
```

## API (all /api/students routes need `Authorization: Bearer <token>`)
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/login | Log in |
| POST | /api/auth/register | Create admin (first run, or logged-in admin) |
| GET/PUT | /api/auth/me, /api/auth/profile | Current admin / update name or password |
| POST | /api/students | Add student (multipart, optional `profileImage`) |
| GET | /api/students | List: `search, className, gender, department, sortBy(fullName\|admissionDate), order, page, limit` |
| GET | /api/students/:id | One student |
| PUT | /api/students/:id | Update (multipart) |
| DELETE | /api/students/:id | Delete (also removes photo file) |
| GET | /api/students/stats, /filters, /export | Dashboard stats, filter options, CSV |

## Notes
- Passwords are hashed with `bcryptjs` (same algorithm as `bcrypt`, no native build step).
- Uploaded photos are stored in `backend/uploads`. For hosting on ephemeral disks, swap in cloud storage.
- Roll and registration numbers are unique (MongoDB unique index + friendly error message).
