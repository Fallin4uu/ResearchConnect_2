# ResearchConnect (second version)

**The main, finished version is [Research-Connect](https://github.com/Fallin4uu/Research-Connect).** This one is kept for reference: it has the home page, a contact form, registration and login. It has no dashboards.

A small website with a Node.js and MySQL backend.

## What's included
- Express server with MySQL connection, security middleware, and session auth
- Pages: Home (`/`), Registration (`/register`), Login (`/login`)
- APIs: `POST /api/register`, `POST /api/login`, `POST /api/contact`, `GET /api/me`, `GET /logout`
- Auto-creates the `users` and `contact_messages` tables on first run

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

The app will create its tables automatically.

## Project Structure
```
researchconnect-site/
├─ server.js
├─ package.json
├─ .env.example
└─ public/
   ├─ home.html, home.css, main.js
   ├─ registration.html, registration.css, registration.js
   ├─ login.html, login.js
   └─ images/
```

## Notes
- Passwords are hashed with bcrypt.
- If you deploy, set strong SESSION_SECRET and DB credentials.
