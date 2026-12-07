const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3008;
const ROOT = path.resolve(__dirname);

const ctfMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'ctf-map.json'), 'utf8'));
const ctfBaseMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'ctf-base-map.json'), 'utf8'));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.riv': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

function serveFileWithRange(req, res, filePath, contentType) {
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
      const chunksize = (end - start) + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stats.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': stats.size,
        'Accept-Ranges': 'bytes',
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(filePath).pipe(res);
    }
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://127.0.0.1:${PORT}`);
  let reqPath = decodeURI(parsedUrl.pathname);

  // Redirect root to /us/en so SvelteKit router matches cleanly
  if (reqPath === '/' || reqPath === '') {
    res.writeHead(302, { Location: '/us/en' });
    return res.end();
  }

  // API & Telemetry local handlers
  if (reqPath === '/1.0/features/get-flags') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify({ flags: {} }));
  }
  if (reqPath === '/shop/hardware/us/en/api/v1/item_count') {
    const f = path.join(ROOT, 'rest-cache', 'item_count.json');
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '{"item_count":0}');
  }
  if (reqPath === '/api-sq/api/v1/plangroup/us/en/square-one-group-v1') {
    const f = path.join(ROOT, 'rest-cache', 'square-one-group-v1.json');
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '{}');
  }
  if (reqPath === '/mp/status') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify({ logged_in: false, status: 401 }));
  }
  if (reqPath === '/v1/cdp/batch' || reqPath.startsWith('/rest-noop/')) {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end('{}');
  }

  // Handle Contentful images mapped by path + query string
  if (reqPath.startsWith('/ctfassets-img/')) {
    const ctfPathname = reqPath.replace('/ctfassets-img', '');
    const fullKey = ctfPathname + parsedUrl.search;
    const mapped = ctfMap[fullKey] || ctfBaseMap[ctfPathname];
    if (mapped) {
      const filePath = path.join(ROOT, mapped.replace(/^\//, ''));
      const ext = path.extname(filePath).toLowerCase();
      return serveFileWithRange(req, res, filePath, MIME_TYPES[ext] || 'application/octet-stream');
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('404 CTF Image Not Found: ' + fullKey);
  }

  let filePath = path.join(ROOT, reqPath);
  if (!path.extname(filePath)) {
    if (fs.existsSync(filePath + '.html')) {
      filePath = filePath + '.html';
    } else if (fs.existsSync(path.join(filePath, 'index.html'))) {
      filePath = path.join(filePath, 'index.html');
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  serveFileWithRange(req, res, filePath, contentType);
});

server.listen(PORT, () => {
  console.log(`Squareup Clone running at http://localhost:${PORT}/us/en and http://127.0.0.1:${PORT}/us/en`);
});
