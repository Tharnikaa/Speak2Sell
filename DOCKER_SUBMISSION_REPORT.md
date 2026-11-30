# Speak_2_Sell — Docker Submission Report

## 1. Overview & Architecture
The integrated **Speak_2_Sell** application (branch `new_design` from `https://github.com/Tharnikaa/Speak2Shell`) combines:
- **Frontend**: React 18 + Vite 5 + Tailwind CSS 3 + Chart.js PWA (`client/`)
- **Backend**: Node.js ESM + Express 4 (`server/index.js`) serving both `/api/*` endpoints and the compiled production frontend (`client/dist`) on port `3000`.

### Single-Container Multi-Stage Docker Architecture
1. **Stage 1 (`frontend-builder`, `node:22-alpine`)**
   - Installs frontend dependencies from `client/package*.json` using `npm ci`.
   - Builds the static production PWA bundle (`npm run build` → `/app/client/dist`).
2. **Stage 2 (`runtime`, `node:22-alpine`)**
   - Sets `NODE_ENV=production` and `PORT=3000`.
   - Installs backend production-only dependencies (`npm ci --omit=dev`).
   - Copies `server/` (including `server/data/sample_sales.json`, `server/gemini.js`, `server/index.js`, and all route files) and `/app/client/dist` from Stage 1.
   - Exposes port `3000`, configures a Docker `HEALTHCHECK` against `http://127.0.0.1:3000/api/health`, and starts the server with `node server/index.js`.
3. **Runtime Secret Injection**
   - `.dockerignore` blocks `.env`, `.env.*`, `node_modules`, `client/dist`, and `.git` from entering the build context.
   - `docker-compose.yml` passes `.env` at runtime via `env_file` so `GEMINI_API_KEY` is never baked into the image.

---

## 2. Files Created (in `Y:\Projects\Speak2Shell-docker`)
- `Dockerfile` — Multi-stage build (React/Vite builder + Node 22 Alpine production runtime) with `/api/health` healthcheck.
- `.dockerignore` — Excludes `.env`, `.env.*` (allowing `.env.example`), `node_modules`, `client/dist`, `.git`, `.module1-scratch`, logs, and local docs.
- `docker-compose.yml` — Builds `Dockerfile`, names container `speak2sell-app`, maps `3000:3000`, injects `.env` via `env_file`, and sets `restart: unless-stopped`.
- `DOCKER_SETUP.md` — Step-by-step setup and usage guide for Windows Docker Desktop.
- `DOCKER_SUBMISSION_REPORT.md` — This submission verification report.

*(Original Module 1 workspace at `Y:\Projects\Speak_2_Sell` was kept completely separate and untouched on branch `module1`.)*

---

## 3. Build & Run Commands
```powershell
cd Y:\Projects\Speak2Shell-docker

# 1. Configure runtime environment (add real GEMINI_API_KEY)
Copy-Item .env.example .env

# 2. Validate Compose file
docker compose config --quiet

# 3. Build and start container in background
docker compose up --build -d

# 4. Inspect running container & logs
docker compose ps
docker compose logs -f

# 5. Stop container
docker compose down
```

---

## 4. Executed Verification & Actual Test Results

### Environment Versions
- **Docker**: `29.9.3` (build `5457199`)
- **Docker Compose**: `v5.7.1`
- **Container**: `speak2sell-app` (image `speak2shell-docker-speak2sell`), status `Up 2 minutes (healthy)`, port `0.0.0.0:3000->3000/tcp`

### Checks Executed Directly

| Check | Command / Target | Observed Result |
| --- | --- | --- |
| Compose config validation | `docker compose -f Y:\Projects\Speak2Shell-docker\docker-compose.yml config --quiet` | **Passed** (exit code `0`) |
| Image secret & `.env` check | `docker run --rm --entrypoint sh speak2shell-docker-speak2sell -c "ls -la /app && ... && (env \| grep -i GEMINI \|\| echo 'NO_BAKED_GEMINI_ENV')"` | **Passed** — No `.env` in `/app`, `NO_BAKED_GEMINI_ENV` |
| Client bundle secret scan | `grep -rnE 'GEMINI_API_KEY\|AIza' /app/client/dist` inside image | **Passed** — `NO_CLIENT_BUNDLE_SECRETS` |
| Runtime data file check | `ls -la /app/server/data` inside image | **Passed** — `sample_sales.json` present |
| Frontend HTML serving | `GET http://localhost:3000/` | **Passed** — HTTP `200` (`id="root"` present) |
| PWA manifest serving | `GET http://localhost:3000/manifest.webmanifest` | **Passed** — HTTP `200` |
| Health endpoint | `GET http://localhost:3000/api/health` | **Passed** — HTTP `200` (`status: "ok"`, `demo: true`) |
| Insights endpoint | `GET http://localhost:3000/api/insights?language=en` | **Passed** — HTTP `200` (`bestSeller=Homemade ragi flour`, `totalOrders=311`) |
| Chat validation endpoint | `POST http://localhost:3000/api/chat` (empty `userText`) | **Passed** — HTTP `200` (`"I didn't catch that, please say it again."`) |
| Translate validation endpoint | `POST http://localhost:3000/api/translate` (empty `text`) | **Passed** — HTTP `400` validation response |
| Listing endpoint (fallback) | `POST http://localhost:3000/api/listing` (`{}`) | **Passed** — HTTP `200` (deterministic listing fallback, `published: false`) |
| Publish endpoint (simulated) | `POST http://localhost:3000/api/publish` | **Passed** — HTTP `200` (`ok: true`) |
| Server startup logs | `docker logs --tail 30 speak2sell-app` | Mounted `/api/photo`, `/api/listing`, `/api/publish`, `/api/insights`, `/api/chat`, `/api/translate`, and `client/dist` |
| Original Module 1 folder | `git -C Y:\Projects\Speak_2_Sell branch --show-current` | **Passed** — Still on `module1`, zero Module 1 files modified |

### Important Note on Live Gemini API Calls Inside the Container
- Container logs recorded `[chat] UPSTREAM got status: 400 Bad Request ... API_KEY_INVALID` on an earlier chat request, indicating that `Y:\Projects\Speak2Shell-docker\.env` currently holds a placeholder or invalid `GEMINI_API_KEY`.
- Therefore, **live Gemini AI responses inside the Docker container were not verified** in this check. After putting a valid `GEMINI_API_KEY` into `Y:\Projects\Speak2Shell-docker\.env`, run:
  ```powershell
  docker compose up -d --force-recreate
  ```
  and test a non-empty prompt at `http://localhost:3000`.
