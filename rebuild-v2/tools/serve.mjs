import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const roots = {
  production: 'dist/browser',
  prototype: 'prototype',
  transport: 'transport',
};

const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.ttf': 'font/ttf',
  '.webmanifest': 'application/manifest+json',
};
function targetPath(mode, pathname) {
  const base = resolve(root, roots[mode]);
  const path = pathname === '/' ? '/index.html' : pathname;
  let directory = base;
  let relative = path;

  if (mode === 'prototype' && path.startsWith('/input/')) {
    directory = resolve(root, 'input');
    relative = path.slice('/input'.length);
  }
  if (mode === 'prototype' && path.startsWith('/fonts/')) {
    directory = resolve(root, 'input/fonts');
    relative = path.slice('/fonts'.length);
  }
  if (mode !== 'production' && path === '/study.css') {
    return resolve(root, 'design/study.css');
  }
  if (mode === 'transport' && path.startsWith('/fixtures/')) {
    directory = resolve(root, 'input/transport');
    relative = path.slice('/fixtures'.length);
  }
  const target = resolve(directory, '.' + relative);
  return target.startsWith(directory + sep) ? target : null;
}

export async function serve(mode, port) {
  if (!Object.hasOwn(roots, mode)) {
    throw new Error('Supply production, prototype or transport.');
  }

  const host = '127.0.0.1';
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://' + host);
    try {
      const target = targetPath(mode, decodeURIComponent(pathname));
      const info = target && await stat(target);
      if (!info?.isFile()) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, {
        'Content-Type': types[extname(target)] ?? 'application/octet-stream',
        'Content-Length': info.size,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      });
      createReadStream(target).pipe(response);
    } catch {
      if (!response.headersSent) {
        response.writeHead(404);
      }
      response.end();
    }
  });

  await new Promise((ready, fail) => {
    server.once('error', fail);
    server.listen(Number(port), host, ready);
  });
  const origin = 'http://' + host + ':' + server.address().port;
  return { origin, close: () => server.close() };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode = 'production', port = '4291'] = process.argv.slice(2);
  const server = await serve(mode, port);
  console.log(mode + ' ' + server.origin + '/');
}
