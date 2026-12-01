import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain',
};

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

export function createAppServer({ distDir = path.join(root, 'dist') } = {}) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/api/health' && req.method === 'GET') {
        return json(res, 200, { status: 'ok' });
      }
      if (url.pathname.startsWith('/api/')) return json(res, 404, { error: 'API route not found.' });
      if (!['GET', 'HEAD'].includes(req.method)) {
        res.setHeader('Allow', 'GET, HEAD');
        return json(res, 405, { error: 'Method not allowed.' });
      }
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); }
      catch { return json(res, 400, { error: 'Invalid path.' }); }
      const base = path.resolve(distDir);
      let file = path.resolve(base, '.' + pathname);
      if (file !== base && !file.startsWith(base + path.sep)) return json(res, 403, { error: 'Forbidden.' });
      try {
        if (!(await stat(file)).isFile()) file = path.join(base, 'index.html');
      } catch {
        if (path.extname(pathname)) return json(res, 404, { error: 'File not found.' });
        file = path.join(base, 'index.html');
      }
      let contents;
      try { contents = await readFile(file); }
      catch { return json(res, 503, { error: 'Build the website first with npm run build.' }); }
      res.writeHead(200, {
        'Content-Type': contentTypes[path.extname(file)] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(req.method === 'HEAD' ? undefined : contents);
    } catch (error) {
      console.error('Request failed:', error.message);
      if (!res.headersSent) json(res, 500, { error: 'Unable to complete the request. Please try again.' });
      else res.end();
    }
  });
}

export function startServer() {
  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be between 1 and 65535.');
  const server = createAppServer();
  server.listen(port, process.env.HOST || '127.0.0.1', () => {
    console.log('Node.js server: http://localhost:' + port);
  });
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) startServer();
