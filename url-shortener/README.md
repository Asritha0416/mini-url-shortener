# Mini URL Shortener

This is a simple URL shortener (bit.ly-like) — Node.js + Express + MongoDB backend and a minimal frontend.
The app provides:
- Create short links
- Redirect short links and log clicks
- Basic dashboard listing links and click counts

## Requirements
- Node.js (16+)
- MongoDB (local or MongoDB Atlas). Alternatively set environment variable `MONGODB_URI`.

## Quick start (development)
1. Clone/upload this repo.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start MongoDB locally or set `MONGODB_URI`:
   ```bash
   export MONGODB_URI="mongodb://localhost:27017/urlshort"
   ```
4. Run:
   ```bash
   npm start
   ```
5. Open `http://localhost:4000` in your browser.

## Files
- `server.js` — Express server, API and redirect handler.
- `public/` — Simple frontend (index.html + app.js).
- `package.json` — Node dependencies and start script.

## Notes
- This is a minimal example for demonstration. For production, add rate-limiting, input sanitization, HTTPS, authentication, and proper logging.
