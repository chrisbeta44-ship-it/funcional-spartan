'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 8765);
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};
const redirectPath = path.join(root, '_redirects');
const redirectRules = fs.existsSync(redirectPath)
  ? fs.readFileSync(redirectPath, 'utf8').split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#')).map(line => {
      const [source, destination, status] = line.split(/\s+/);
      return { source, destination, status: Number(status) || 302 };
    })
  : [];

http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let pathname;
  let requestUrl;
  try {
    requestUrl = new URL(request.url, `http://${request.headers.host || `127.0.0.1:${port}`}`);
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    response.writeHead(400).end('Bad request');
    return;
  }

  const redirect = redirectRules.find(rule => rule.source === pathname || (rule.source.endsWith('/*') && pathname.startsWith(rule.source.slice(0, -1))));
  if (redirect) {
    if (redirect.status === 404 && redirect.destination === '/404.html') {
      fs.readFile(path.join(root, '404.html'), (notFoundError, notFoundBody) => {
        response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
        response.end(request.method === 'HEAD' ? undefined : notFoundError ? 'Not found' : notFoundBody);
      });
      return;
    }
    const location = new URL(redirect.destination, requestUrl);
    if (requestUrl.search) location.search = requestUrl.search;
    response.writeHead(redirect.status, { Location: location.href, 'Cache-Control': 'no-store' }).end();
    return;
  }

  const relativePath = path.normalize(pathname.replace(/^[/\\]+/, ''));
  const filePath = path.resolve(root, relativePath, relativePath.endsWith(path.sep) || !path.extname(relativePath) ? 'index.html' : '');
  const relativeToRoot = path.relative(root, filePath);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      if (error.code === 'ENOENT') {
        fs.readFile(path.join(root, '404.html'), (notFoundError, notFoundBody) => {
          response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
          response.end(request.method === 'HEAD' ? undefined : notFoundError ? 'Not found' : notFoundBody);
        });
        return;
      }
      response.writeHead(500).end('Server error');
      return;
    }
    response.writeHead(200, {
      'Content-Type': contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store'
    });
    let body = data;
    const localProfilePath = path.join(root, 'data', 'seed-profile.js');
    if (filePath === path.join(root, 'admin', 'index.html')) {
      const localDevScripts = `<script src="../data/seed-profile.public.js"></script><script>window.SPARTAN_LOCAL_DEV=true;</script>${fs.existsSync(localProfilePath) ? '<script src="../data/seed-profile.js"></script>' : ''}`;
      body = data.toString('utf8').replace('<script src="../data/seed-profile.public.js"></script>', localDevScripts);
    }
    response.end(request.method === 'HEAD' ? undefined : body);
  });
}).listen(port, '127.0.0.1', () => {
  process.stdout.write(`Spartan Gym local: http://127.0.0.1:${port}/\n`);
});


