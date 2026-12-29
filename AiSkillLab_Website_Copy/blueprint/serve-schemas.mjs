// Shows academy-schemas.html at http://localhost:4330, on this computer only. Needs Node, no packages.
import http from 'node:http';
import fs from 'node:fs';

const FILE = new URL('./academy-schemas.html', import.meta.url);
const PORT = Number(process.env.PORT || 4330);
const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] !== '/') { res.writeHead(404).end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  fs.createReadStream(FILE).pipe(res);
});
server.on('error', err => { console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is in use. The page may already be open at http://localhost:${PORT}` : err); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => console.log(`Schemas: http://localhost:${PORT}`));
