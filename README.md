# Blogging Site (Option 1) - Node.js + Express (Admin CRUD)

## What you get
- A simple Express server that serves a static frontend (`/public`) and provides REST APIs at `/api/*`.
- Blogs are stored in `blogs.json` (JSON file) in project root.
- Admin login (demo): POST `/api/login` with `{ "password": "1234" }` (or set `ADMIN_PASSWORD` env var).
- Token returned must be sent as `Authorization: Bearer <token>` for protected routes:
  - `POST /api/blogs` - create
  - `PUT /api/blogs/:id` - update
  - `DELETE /api/blogs/:id` - delete

## Run locally
1. Install Node.js (v18+ recommended).
2. Unzip project and in project folder run:
   ```
   npm install
   npm start
   ```
3. Open http://localhost:3000
4. Admin panel: http://localhost:3000/admin.html (default password `1234`)

## Deploy to GitHub & Render
1. Create a GitHub repository and push this project (include `package.json` and `server.js`).
2. On Render (https://render.com) create a new Web Service, connect your GitHub repo.
3. Set `npm start` as start command and (optionally) environment variable `ADMIN_PASSWORD`.
4. Deploy. Render will run `npm install` and start the server.

## Notes / Next steps
- This is a demo. For production:
  - Use a real database (Postgres, MongoDB).
  - Use secure auth (bcrypt, JWT) and HTTPS.
  - Add input sanitization and CSRF protection.
