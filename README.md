# Genoid Tech — Certificate Verification System

A minimal full-stack certificate verification system built with Node.js, Express, and MongoDB.

## File Structure

```
genoid-cert/
├── server.js        ← All backend (Express + MongoDB + JWT + API routes)
├── package.json
├── .env.example     ← Copy to .env for local dev
└── public/
    └── index.html   ← Full frontend (public verify + admin panel)
```

## Features

- 🔐 Admin login with JWT authentication
- 📜 Issue certificates with auto-generated IDs (e.g. `GT-A1B2C3D4`)
- 🗑️ Delete certificates from admin panel
- 🔍 Public certificate verification by ID
- 💾 Session persists across page refresh (localStorage)

## Local Setup

```bash
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT_SECRET in .env
npm start
```

## Deploy on Render

1. Push this folder to a GitHub repo
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set these environment variables in Render dashboard:
   - `MONGO_URI` → your MongoDB Atlas connection string
   - `JWT_SECRET` → any long random string
   - `ADMIN_USER` → your chosen admin username
   - `ADMIN_PASS` → your chosen admin password
5. Build Command: `npm install`
6. Start Command: `node server.js`
7. Click **Deploy**

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/login` | — | Admin login |
| GET | `/api/verify/:certId` | — | Public verify |
| POST | `/api/certificates` | JWT | Issue cert |
| GET | `/api/certificates` | JWT | List all certs |
| DELETE | `/api/certificates/:certId` | JWT | Delete cert |
