// ================================================================
//  SMART LEARNING PATH — backend/server.js
//
//  Main entry point for the Express backend server.
//
//  WHAT THIS FILE DOES:
//  ────────────────────
//  1. Creates an Express application
//  2. Enables CORS so the browser can call this API
//     (important when frontend is on a different port)
//  3. Parses incoming JSON request bodies (req.body)
//  4. Serves the frontend HTML/CSS/JS files statically
//  5. Mounts the three route files (chatbot, recommender, contact)
//  6. Starts listening on port 3000
//
//  HOW TO RUN:
//  ────────────
//  Step 1)  Install Node.js from https://nodejs.org  (LTS version)
//  Step 2)  Open a terminal and cd into the backend folder
//           Example:  cd "Smart Learning Path/backend"
//  Step 3)  Install dependencies:   npm install
//  Step 4)  Start the server:       node server.js
//  Step 5)  Open your browser:      http://localhost:3000
//           → loads frontend/index.html automatically
//
//  API ENDPOINTS:
//  ──────────────
//  GET  /                 → health check (JSON)
//  GET  /api              → list all endpoints (JSON)
//  POST /api/chat         → chatbot reply
//  POST /api/recommend    → project recommendations
//  POST /api/contact      → save contact form message
//  GET  /api/contact      → list all saved messages
//
//  PROJECT STRUCTURE:
//  ──────────────────
//  Smart Learning Path/
//  ├── backend/
//  │   ├── server.js        ← YOU ARE HERE
//  │   ├── chatbot.js       ← POST /api/chat handler
//  │   ├── recommender.js   ← POST /api/recommend handler
//  │   ├── contact.js       ← POST /api/contact handler
//  │   ├── validate.js      ← shared input-validation helpers
//  │   ├── messages.json    ← contact form submissions (JSON store)
//  │   ├── api-client.js    ← copy to frontend to use fetch() helpers
//  │   └── package.json     ← npm dependencies (express, cors)
//  └── frontend/
//      ├── index.html
//      ├── about.html
//      ├── projects.html
//      ├── recommender.html
//      ├── chatbot.html
//      ├── contact.html
//      ├── style.css
//      ├── shared.js
//      └── nav-inject.js
// ================================================================

'use strict';

// ── npm dependencies (installed via: npm install) ───────────────
const express = require('express');  // Web framework
const cors    = require('cors');     // Cross-Origin Resource Sharing

// ── Node.js built-in modules (no install needed) ────────────────
const path = require('path');  // Safe cross-platform file path builder

// ────────────────────────────────────────────────────────────────
//  FIX 1 — CORRECTED ROUTE IMPORTS
//
//  BEFORE (broken):
//    require('./routes/chatbot')      ← no routes/ folder exists
//    require('./routes/recommender')
//    require('./routes/contact')
//
//  AFTER (correct):
//    require('./chatbot')             ← files sit directly in backend/
//    require('./recommender')
//    require('./contact')
// ────────────────────────────────────────────────────────────────
const chatbotRoutes     = require('./chatbot');      // POST /api/chat
const recommenderRoutes = require('./recommender');  // POST /api/recommend
const contactRoutes     = require('./contact');      // POST /api/contact

// ── Create the Express app and set the port ─────────────────────
const app  = express();
const PORT = process.env.PORT || 3000;

// ================================================================
//  MIDDLEWARE
//  Middleware runs before every request reaches a route handler.
//  The ORDER here matters — put these before your route mounts.
// ================================================================

// 1. CORS ─────────────────────────────────────────────────────────
//    Lets the browser make cross-origin requests to this server.
//    origin: '*' means "accept requests from any URL".
//    This is fine for a college project running locally.
//    In production you would restrict this to your domain.
app.use(cors({
  origin:         '*',
  methods:        ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 2. JSON body parser ─────────────────────────────────────────────
//    Parses the JSON body of incoming POST requests.
//    Without this, req.body would be undefined.
app.use(express.json());

// 3. URL-encoded body parser ──────────────────────────────────────
//    Handles traditional HTML <form> submissions.
app.use(express.urlencoded({ extended: true }));

// 4. Request logger ───────────────────────────────────────────────
//    Prints every incoming request to the terminal.
//    Very helpful when debugging — you can see exactly what
//    the frontend is calling.
app.use((req, res, next) => {
  const time = new Date().toLocaleTimeString();
  console.log(`[${time}]  ${req.method.padEnd(6)}  ${req.url}`);
  next(); // hand off to the next middleware or route
});

// ────────────────────────────────────────────────────────────────
//  FIX 2 — CORRECTED STATIC FILE PATH
//
//  BEFORE (broken):
//    express.static(path.join(__dirname, '../'))
//    → served the whole project root, not just frontend/
//    → index.html was never found at the right relative path
//
//  AFTER (correct):
//    express.static(path.join(__dirname, '../frontend'))
//    → __dirname is  .../Smart Learning Path/backend
//    → '../frontend' resolves to .../Smart Learning Path/frontend
//    → Express now serves index.html, style.css, shared.js etc.
//    → Visiting http://localhost:3000 automatically loads index.html
// ────────────────────────────────────────────────────────────────

// 5. Serve frontend static files ──────────────────────────────────
//    Any file inside frontend/ is now accessible at the root URL.
//    Examples:
//      http://localhost:3000           → frontend/index.html
//      http://localhost:3000/style.css → frontend/style.css
//      http://localhost:3000/about.html→ frontend/about.html
app.use(express.static(path.join(__dirname, '../frontend')));

// ================================================================
//  ROOT ROUTE  —  GET /
//
//  A simple health-check endpoint.
//  Because the static middleware above serves index.html for GET /,
//  we place this AFTER express.static so the HTML page takes
//  priority in the browser.
//  You can still test the JSON response with:
//    curl http://localhost:3000/
//  or by adding Accept: application/json in the request header.
// ================================================================
app.get('/', (req, res) => {
  // If the request explicitly wants JSON (e.g. from curl or Postman),
  // respond with JSON.  Otherwise the static middleware already
  // served index.html before this handler is reached.
  res.json({
    status:  'Server running',
    project: 'AI Developer Assistant'
  });
});

// ================================================================
//  API HEALTH ROUTE  —  GET /api
//  Lists all available API endpoints.
//  Open http://localhost:3000/api to confirm the server is up.
// ================================================================
app.get('/api', (req, res) => {
  res.json({
    status:    'API is running! ✅',
    version:   '1.0.0',
    endpoints: {
      chat:      'POST /api/chat',
      recommend: 'POST /api/recommend',
      contact:   'POST /api/contact'
    }
  });
});

// ================================================================
//  MOUNT API ROUTES
//
//  Each require()'d file exports an express.Router().
//  app.use('/api/chat', chatbotRoutes) means:
//    • the router handles POST /  internally
//    • mounted at /api/chat  →  full URL is  POST /api/chat
// ================================================================
app.use('/api/chat',      chatbotRoutes);
app.use('/api/recommend', recommenderRoutes);
app.use('/api/contact',   contactRoutes);

// ================================================================
//  404 HANDLER
//  Catches any request that did not match a route above.
// ================================================================
app.use((req, res) => {
  res.status(404).json({
    error:     'Route not found',
    requested: `${req.method} ${req.url}`,
    hint:      'Available API routes: GET /api | POST /api/chat | POST /api/recommend | POST /api/contact'
  });
});

// ================================================================
//  GLOBAL ERROR HANDLER
//  If any route throws an error, this catches it and returns a
//  clean JSON response instead of crashing the whole server.
//  Note: Express requires all four parameters (err,req,res,next)
//  to recognise this as an error-handling middleware.
// ================================================================
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('⚠️  Server error:', err.message);
  res.status(500).json({
    error:   'Internal server error',
    message: err.message
  });
});

// ================================================================
//  START THE SERVER
// ================================================================
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║        Smart Learning Path — Backend             ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Website  →  http://localhost:${PORT}                ║`);
  console.log(`║  API      →  http://localhost:${PORT}/api             ║`);
  console.log('╠══════════════════════════════════════════════════╣');
  console.log('║  API Endpoints:                                  ║');
  console.log(`║  POST  http://localhost:${PORT}/api/chat              ║`);
  console.log(`║  POST  http://localhost:${PORT}/api/recommend         ║`);
  console.log(`║  POST  http://localhost:${PORT}/api/contact           ║`);
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
  console.log('  Frontend  →  http://localhost:3000  (opens index.html)');
  console.log('  Press Ctrl+C to stop.');
  console.log('');
});
