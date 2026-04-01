# College Event Volunteer Management System (Groq AI + JWT + RBAC) ✅

Final-year BTech full-stack mini project.

✅ Frontend: React (Vite) + TailwindCSS (Glassmorphism / Liquid Glass UI)  
✅ Backend: Node.js + Express.js  
✅ MongoDB Atlas (free tier)  
✅ AI: Groq API → Recommend volunteer roles based on profile/skills  
✅ Security: JWT, bcrypt, RBAC, validation, sanitization, Helmet, rate limit, optional CSRF  

---

## Folder Structure
```
volunteer-management-groq-rbac/
  frontend/
  backend/
  README.md
```

---

# Features

## Volunteer
- Register as volunteer for an event
- Submit skills + availability + profile
- View assigned role & AI suggested roles

## Admin
- View all volunteers
- Assign/update volunteer roles
- Remove inactive volunteers
- AI Recommend roles for volunteer profile/skills

## Advanced
- Search/filter volunteers by skills/event/role
- Analytics: role distribution
- Optional email notifications (Resend)

---

# 1) Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm start
```

Backend: `http://localhost:5000`

Fill `.env`:
- `MONGODB_URI`
- `JWT_SECRET`
- `GROQ_API_KEY`

---

# 2) Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`

---

# 3) RBAC - Create Admin
All signups are created as `role=volunteer`.

To create admin:
1. Signup once from UI
2. MongoDB Atlas → Collections → `users`
3. Change:
```json
"role": "admin"
```

Login again → admin dashboard enabled.

---

# 4) Groq AI Setup
Backend `.env`:
```
GROQ_API_KEY=...
GROQ_MODEL=llama-3.1-8b-instant
```

---

# Optional Email (Resend)
Add:
```
RESEND_API_KEY=...
ADMIN_EMAIL=delivered@resend.dev
```

Now volunteers receive email when role assigned.

---

# Deployment (Free Tier)

## Backend → Render
- Root: `backend`
- Build: `npm install`
- Start: `npm start`
- Add env vars

## Frontend → Vercel
- Root: `frontend`
- Add env:
```
VITE_API_BASE_URL=https://<render-backend-url>
```

---

# Security Notes (Viva)
- bcrypt password hashing
- JWT auth + expiry
- logout invalidation with blacklist TTL
- helmet headers
- rate limiting
- validation + sanitization
- optional CSRF (`ENABLE_CSRF=1`)
- HTTPS ready

---

## Author
Final Year BTech Mini Project - Volunteer Management System
