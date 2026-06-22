# simple-redirect

A tiny, zero-framework Node.js server that redirects all incoming HTTP requests
to a configurable target URL.

## Setup

```bash
npm install
cp .env.example .env   # then edit .env
npm start
```

## Configuration (`.env`)

| Variable          | Required | Default | Description                                                                            |
| ----------------- | -------- | ------- | -------------------------------------------------------------------------------------- |
| `PORT`            | no       | `3000`  | Port the server listens on.                                                            |
| `TARGET_URL`      | yes\*    | —       | URL to redirect requests to. Required unless `SAME_HOST=true`.                         |
| `REDIRECT_STATUS` | no       | `302`   | Redirect HTTP status code (`301` permanent, `302` temporary).                          |
| `PRESERVE_PATH`   | no       | `false` | When `true`, append the incoming path and query string to the target.                  |
| `SAME_HOST`       | no       | `false` | When `true`, redirect to the same host the request arrived on, ignoring `TARGET_URL`.  |
| `TARGET_SCHEME`   | no       | `http`  | Scheme used in same-host mode.                                                         |
| `TARGET_PORT`     | no       | —       | Port used in same-host mode. Leave empty for no explicit port.                         |

## Examples

**Fixed target URL** — with `TARGET_URL=https://example.com` and `PRESERVE_PATH=true`,
a request to `http://localhost:3000/foo?bar=1` redirects to `https://example.com/foo?bar=1`.

**Same host, different port** — with `SAME_HOST=true`, `TARGET_SCHEME=https`,
`TARGET_PORT=443` and `PRESERVE_PATH=true`, a request to `http://myserver:3000/foo`
redirects to `https://myserver:443/foo`. The hostname is taken from the request's
`Host` header, so it works without hardcoding the server's address.
