/**
 * She Can Foundation — Node.js Backend
 * Run: node server.js
 * Visit: http://localhost:3000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'volunteers.json');

// ===== HELPERS =====

// Read body from request stream
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

// Send JSON response
function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Serve a static file
function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html; charset=utf-8',
      '.css':  'text/css',
      '.js':   'text/javascript',
      '.png':  'image/png',
      '.jpg':  'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.ico':  'image/x-icon',
      '.svg':  'image/svg+xml',
      '.json': 'application/json',
    };
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

// Load volunteers from file
function loadVolunteers() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (_) {}
  return [];
}

// Save volunteers to file
function saveVolunteers(volunteers) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(volunteers, null, 2), 'utf8');
}

// Simple input validation
function validate(data) {
  const { name, email, role } = data;
  if (!name || typeof name !== 'string' || name.trim().length < 2)
    return 'Name must be at least 2 characters.';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return 'Please provide a valid email address.';
  const validRoles = ['Volunteer', 'Mentor', 'Donor', 'Partner Organisation', 'Spread Awareness'];
  if (!role || !validRoles.includes(role))
    return 'Please select a valid role.';
  return null;
}

// ===== HTTP SERVER =====
const server = http.createServer(async (req, res) => {
  // CORS headers (useful during development)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url.split('?')[0]; // strip query string

  // ---- API: Submit volunteer form ----
  if (url === '/api/volunteer' && req.method === 'POST') {
    try {
      const rawBody = await readBody(req);
      const data = JSON.parse(rawBody);

      const error = validate(data);
      if (error) {
        json(res, 400, { error });
        return;
      }

      const entry = {
        id: Date.now(),
        name:    data.name.trim(),
        email:   data.email.trim().toLowerCase(),
        role:    data.role,
        message: (data.message || '').trim().slice(0, 500),
        submittedAt: new Date().toISOString(),
      };

      const volunteers = loadVolunteers();

      // Prevent duplicate email submissions
      const duplicate = volunteers.find(v => v.email === entry.email);
      if (duplicate) {
        json(res, 409, { error: 'This email has already been registered. We will be in touch!' });
        return;
      }

      volunteers.push(entry);
      saveVolunteers(volunteers);

      console.log(`✅ New application: ${entry.name} (${entry.role}) — ${entry.email}`);
      json(res, 201, { success: true, message: 'Application received!' });

    } catch (err) {
      console.error('POST /api/volunteer error:', err.message);
      json(res, 500, { error: 'Server error. Please try again.' });
    }
    return;
  }

  // ---- API: List all volunteers (admin view) ----
  if (url === '/api/volunteers' && req.method === 'GET') {
    const volunteers = loadVolunteers();
    json(res, 200, { count: volunteers.length, volunteers });
    return;
  }

  // ---- API: Health check ----
  if (url === '/api/health' && req.method === 'GET') {
    json(res, 200, {
      status: 'ok',
      service: 'She Can Foundation',
      uptime: Math.floor(process.uptime()) + 's',
      volunteers: loadVolunteers().length,
    });
    return;
  }

  // ---- Static files ----
  let filePath = path.join(PUBLIC_DIR, url === '/' ? 'index.html' : url);

  // Security: prevent path traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  // If path has no extension, try serving as directory index
  if (!path.extname(filePath)) {
    filePath = path.join(filePath, 'index.html');
  }

  serveFile(res, filePath);
});

server.listen(PORT, () => {
  console.log('');
  console.log('🌸  She Can Foundation — Server Running');
  console.log(`🌐  http://localhost:${PORT}`);
  console.log(`📋  Volunteers API: http://localhost:${PORT}/api/volunteers`);
  console.log(`❤️   Health check:  http://localhost:${PORT}/api/health`);
  console.log('');
  console.log('Press Ctrl+C to stop.\n');
});
