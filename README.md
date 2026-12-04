# MOTION — fresh MVP

MOTION is a learning platform prototype for HTML, CSS, JavaScript and Python.

## Requirements
- Node.js 18 or newer
- Internet connection for Google Fonts and the in-browser Python runtime (Pyodide)

## Run on Windows
1. Install Node.js from https://nodejs.org/ if it is not installed.
2. Extract the `MOTION` folder.
3. Open the folder in VS Code.
4. Open Terminal → New Terminal.
5. Run:

   ```bash
   npm install
   npm start
   ```

6. Open http://localhost:3000 in your browser.

## Included
- Responsive landing page and RU/EN interface toggle
- Account registration and login
- Password hashing with bcryptjs
- Server-side session cookie (httpOnly, sameSite=lax)
- Local JSON data store (`data/db.json`, created automatically)
- Dashboard with lesson/project progress
- Four starter learning tracks (6 lessons each)
- Project briefs
- HTML/CSS/JavaScript playground with live iframe preview
- Python playground powered by Pyodide

## Important notes
- This is a local MVP, not production deployment. Before publishing, set a strong `SESSION_SECRET`, use HTTPS, add CSRF protection, rate limiting, email verification, password reset and a production database.
- The starter lessons and project briefs are intentionally compact. They are a foundation to expand and review together.
- The web playground runs user code in a sandboxed iframe. Do not remove the iframe sandbox.
- Python execution downloads Pyodide from a CDN on first use and needs internet access.
- Do not upload real user data to this development build.
