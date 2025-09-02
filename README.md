# ResearchConnect (Working Website)

This is a complete, working website based on your files, with fixes and a Node.js backend.

## What's included
- Express server with MySQL connection, security middleware, and session auth
- Pages: Home (`/`), Registration (`/register`), Login (`/login`)
- APIs: `POST /api/register`, `POST /api/login`, `GET /api/me`, `GET /logout`
- Auto-creates a `users` table on first run

## Setup
1. Install Node.js LTS.
2. Create a MySQL database named `researchconnect` (or change in `.env`).
3. Copy `.env.example` to `.env` and adjust values.
4. In the project folder:
   ```bash
   npm install
   npm run start
   ```
5. Open http://localhost:4000

### MySQL quick start
```sql
CREATE DATABASE IF NOT EXISTS researchconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The app will create the `users` table automatically.

## Project Structure
```
researchconnect-site/
├─ server.js
├─ package.json
├─ .env.example
└─ public/
   ├─ home.html
   ├─ registration.html
   ├─ login.html
   ├─ assets/
   │  ├─ home.css
   │  └─ registration.css
   └─ js/
      ├─ main.js
      ├─ registration.js
      └─ login.js
```

## Notes
- Passwords are hashed with bcrypt.
- Registration HTML action was fixed to call `/api/register` via fetch.
- Original routing bugs fixed (missing leading slashes, static serving, logout redirect).
- If you deploy, set strong SESSION_SECRET and DB credentials.
