const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const MIME = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((req, res) => {
  const rel = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = path.join(ROOT, rel === '/' ? 'index.html' : rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('Forbidden'); return; }
  if (rel === '/' && !fs.existsSync(file)) {
    res.writeHead(200, {'Content-Type':'text/html'}).end('<!doctype html><html><head><title>Playwright Guide</title></head><body><h1>Playwright Testing Guide</h1></body></html>');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, {'Content-Type':'text/plain'}).end('Not found'); return; }
    res.writeHead(200, {'Content-Type': MIME[path.extname(file)] || 'application/octet-stream'}).end(data);
  });
}).listen(PORT, () => console.log('Static server on http://localhost:' + PORT));
