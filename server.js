require('dotenv').config();

const http = require('http');

const PORT = process.env.PORT || 3000;
const TARGET_URL = process.env.TARGET_URL;
const STATUS_CODE = Number(process.env.REDIRECT_STATUS) || 302;
const PRESERVE_PATH = process.env.PRESERVE_PATH === 'true';

// Same-host mode: redirect to the host from the incoming request, only
// changing the scheme and/or port. Useful for e.g. HTTP -> HTTPS or
// forwarding one port to another on the same server.
const SAME_HOST = process.env.SAME_HOST === 'true';
const TARGET_SCHEME = process.env.TARGET_SCHEME; // e.g. https
const TARGET_PORT = process.env.TARGET_PORT;     // e.g. 443

if (!SAME_HOST && !TARGET_URL) {
  console.error('Error: set TARGET_URL, or enable SAME_HOST=true. Define it in your .env file.');
  process.exit(1);
}

function buildSameHostLocation(req) {
  // Host header may include a port (e.g. "example.com:3000"); strip it.
  const requestHost = (req.headers.host || 'localhost').split(':')[0];
  const scheme = TARGET_SCHEME || 'http';
  const portPart = TARGET_PORT ? `:${TARGET_PORT}` : '';
  const path = PRESERVE_PATH ? req.url : '';
  return `${scheme}://${requestHost}${portPart}${path}`;
}

function buildTargetUrlLocation(req) {
  if (!PRESERVE_PATH) return TARGET_URL;
  // Append the incoming path/query onto the target URL.
  const base = TARGET_URL.replace(/\/+$/, '');
  return base + req.url;
}

const server = http.createServer((req, res) => {
  const location = SAME_HOST ? buildSameHostLocation(req) : buildTargetUrlLocation(req);

  res.writeHead(STATUS_CODE, { Location: location });
  res.end(`Redirecting to ${location}`);

  console.log(`${req.method} ${req.url} -> ${STATUS_CODE} ${location}`);
});

server.listen(PORT, () => {
  console.log(`Redirect server listening on port ${PORT}`);
  if (SAME_HOST) {
    const scheme = TARGET_SCHEME || 'http';
    const portPart = TARGET_PORT ? `:${TARGET_PORT}` : '';
    console.log(`Redirecting to same host on ${scheme}${portPart} (${STATUS_CODE})`);
  } else {
    console.log(`Redirecting requests to ${TARGET_URL} (${STATUS_CODE})`);
  }
});
