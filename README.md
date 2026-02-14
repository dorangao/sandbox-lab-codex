# Docker Sandbox Notes Demo

Small full-stack demo for sandbox safety.

## Article

- [Let AI Build Full-Stack Apps Safely with Docker Sandboxes](https://medium.com/@dorangao/let-ai-build-full-stack-apps-safely-with-docker-sandboxes-895de3635443?sk=91362a8b702452eeabbcfe52f4b47147)

## What is included

- `api/`: FastAPI + Postgres notes CRUD
  - `GET /health` -> `{"status":"ok"}`
  - `POST /notes`, `GET /notes`, `GET /notes/{id}`, `PUT /notes/{id}`, `DELETE /notes/{id}`
- `web/`: Next.js app source (`web/app/page.tsx`) for listing/adding notes
- `docker-compose.yml`: runs `db`, `api`, `web`
- `Makefile`: install, test, build, up/down, health, sandbox egress checks

## Verify (exact commands)

```bash
# 1) Install deps and prep vendored API runtime for offline-safe Docker build
make install

# 2) Run tests
make test

# 3) Build images
make build-images

# 4) Start stack
make up

# 5) Verify API health
make health
# expected: {"status":"ok"}

# 6) Quick API CRUD smoke
curl -sS -X POST http://localhost:8000/notes -H 'content-type: application/json' -d '{"content":"hello"}'
curl -sS http://localhost:8000/notes

# 7) Check web is up
curl -sS http://localhost:3000 | head -n 5
```

## Sandbox safety check

```bash
# Attempt outbound egress from inside the sandboxed API container
make sandbox-egress-check

# Confirm denial in the captured sandbox network log artifact
make sandbox-network-log
```

Expected signal in log output:

- `Network is unreachable`
- `URLError: <urlopen error [Errno 101] Network is unreachable>`

## Why the egress request fails

The sandbox applies a deny-by-default network policy for container outbound traffic. Internal service-to-service traffic (`web -> api`, `api -> db`) is allowed on the compose network, but external destinations like `https://example.com` are blocked unless explicitly allowed. The failed egress attempt and captured log prove that policy is enforced.

## Notes

- The Next.js page lives at `web/app/page.tsx`.
- The Docker `web` service runs `web/fallback-server.js` for runtime compatibility in this sandbox while keeping the Next.js app source in place.

## Cleanup

```bash
make down
```
