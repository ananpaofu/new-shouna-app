import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 8000);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/__amap_proxy') {
    const upstream = https.get('https://webapi.amap.com/maps' + url.search, {
      headers: {
        Referer: 'https://ananpaofu.github.io/new-shouna-app/',
        'User-Agent': 'Mozilla/5.0'
      }
    }, (r) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => {
        res.writeHead(r.statusCode || 200, { 'Content-Type': 'text/javascript; charset=utf-8' });
        res.end(Buffer.concat(chunks));
      });
    });
    upstream.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Amap proxy failed');
    });
    return;
  }
  if (url.pathname.indexOf('/__amap_api_proxy/') === 0) {
    const apiPath = url.pathname.slice('/__amap_api_proxy'.length);
    const apiURL = new URL(url.search, 'https://restapi.amap.com');
    apiURL.pathname = apiPath;
    apiURL.searchParams.set('appname', 'https://ananpaofu.github.io/new-shouna-app/');
    const upstream = https.get(apiURL.toString(), {
      headers: {
        Referer: 'https://ananpaofu.github.io/new-shouna-app/',
        'User-Agent': 'Mozilla/5.0'
      }
    }, (r) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => {
        res.writeHead(r.statusCode || 200, { 'Content-Type': r.headers['content-type'] || 'application/json; charset=utf-8' });
        res.end(Buffer.concat(chunks));
      });
    });
    upstream.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' }).end('{"status":"error","info":"Amap API proxy failed"}');
    });
    return;
  }
  const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const file = path.resolve(root, `.${rel}`);
  if (!file.startsWith(root)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => {
  console.log(`Serving ${root} at http://localhost:${port}`);
});
