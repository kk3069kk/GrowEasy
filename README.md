# GrowEasy — AI-Powered CSV Importer

Upload a CSV exported from **any** source (Facebook/Google Ads, real-estate CRMs, sales
reports, marketing spreadsheets, hand-made sheets) and let AI intelligently map its
columns into the **GrowEasy CRM** format — regardless of column names, order, or layout.

> The challenge isn't parsing CSV. It's mapping messy, real-world lead exports into a
> single, consistent CRM schema. That mapping is done by an LLM (Google Gemini), with a
> deterministic validation layer enforcing every business rule.

---

## ✨ Features

| Requirement | Status |
| --- | --- |
| Upload CSV (drag & drop + file picker) | ✅ |
| Local preview (parse only, no AI) with sticky headers + horizontal/vertical scroll | ✅ |
| Confirm button → only then call the backend | ✅ |
| AI extraction into GrowEasy CRM format (Gemini, batched) | ✅ |
| Structured JSON result: imported / skipped / totals | ✅ |
| Enforces allowed `crm_status` & `data_source` values | ✅ |
| `created_at` normalized to a `new Date()`-parseable value | ✅ |
| First email/mobile kept, extras appended to `crm_note` | ✅ |
| Single-row CSV safety (escapes newlines) | ✅ |
| Skips records with neither email nor mobile | ✅ |

### Bonus points implemented

- **Drag & drop upload** with validation
- **Progress indicators** during AI processing (indeterminate + read progress)
- **Incremental/streaming CSV parsing** on the client (PapaParse `step`)
- **Retry mechanism** for failed AI batches (exponential backoff) + heuristic fallback
- **Virtualized results table** for large CSVs (windowed rendering)
- **Dark mode** (persisted, no flash-of-wrong-theme)
- **Unit tests** (Vitest) for parsing, validation and the import pipeline
- **Docker** setup for both apps + `docker-compose`
- **CSV export** of the mapped CRM records
- This **README** with full setup instructions

---

## 🧱 Tech Stack

- **Frontend:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS
- **Backend:** Node.js · Express · TypeScript
- **AI:** Google Gemini (`@google/generative-ai`)
- **Parsing / validation:** PapaParse · Zod
- **Database:** none — the service is stateless (as allowed by the assignment)

---

## 📁 Project Structure

```
GrowEasy/
├── backend/                  # Express + TypeScript API
│   └── src/
│       ├── config/           # env-driven configuration
│       ├── domain/           # CRM schema + allowed values (single source of truth)
│       ├── services/         # csv, prompt, ai (Gemini), heuristic, normalize, import
│       ├── controllers/      # request handlers
│       ├── routes/           # /api/import
│       ├── middleware/       # multer upload + error handler
│       └── server.ts
├── frontend/                 # Next.js app
│   ├── app/                  # layout + page (4-step flow)
│   ├── components/           # dropzone, tables, stepper, badges, theme toggle …
│   └── lib/                  # api client, csv preview, types, export
├── samples/                  # example CSVs (standard, messy, real-estate)
├── docker-compose.yml
└── README.md
```

---

## 🚀 Getting Started (local)

### Prerequisites
- Node.js **18.18+** (Node 20+ recommended)
- A **Gemini API key** → https://aistudio.google.com/app/apikey

### 1) Backend

```bash
cd backend
cp .env.example .env        # then set GEMINI_API_KEY
npm install
npm run dev                 # http://localhost:4000
```

Health check: `GET http://localhost:4000/api/health`

> Without a `GEMINI_API_KEY`, the backend still works using a built-in heuristic
> column mapper, so you can run the whole flow offline.

### 2) Frontend

```bash
cd frontend
cp .env.local.example .env.local   # NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
npm install
npm run dev                        # http://localhost:3000
```

Open http://localhost:3000, upload one of the files in [`samples/`](./samples), preview,
then **Confirm & Import**.

---

## 🐳 Run with Docker

```bash
cp .env.example .env        # set GEMINI_API_KEY
docker compose up --build
```

- Frontend → http://localhost:3000
- Backend → http://localhost:4000

---

## 🔌 API

### `POST /api/import`
Multipart upload of a single CSV file.

**Request** — form field `file` (`.csv`, ≤ 5 MB).

**Response** `200`:
```json
{
  "records": [ { "created_at": "...", "name": "...", "email": "...", "...": "..." } ],
  "skipped": [ { "row": 4, "reason": "Record has neither an email nor a mobile number.", "data": {} } ],
  "totalRows": 4,
  "totalImported": 3,
  "totalSkipped": 1,
  "batches": 1,
  "aiUsed": true,
  "fileName": "leads.csv"
}
```

### `GET /api/health`
Returns service + AI configuration status.

---

## 🧠 How the AI mapping works

1. **Parse** the CSV without assuming any column names (PapaParse).
2. **Batch** rows (`AI_BATCH_SIZE`, default 25) to stay within token limits and keep
   requests fast.
3. **Prompt** Gemini with a strict system instruction: the target schema, allowed enum
   values, date rules, multi-email/mobile handling, and a JSON-only output contract.
   Rows are numbered so order is preserved and outputs align to inputs.
4. **Retry** a failed batch with exponential backoff; if it still fails, fall back to a
   deterministic heuristic mapper so no rows are silently lost.
5. **Normalize & validate** every record deterministically (a safety net independent of
   the model): enforce allowed `crm_status`/`data_source`, drop unparseable `created_at`,
   escape newlines, and skip records without an email or mobile.

See [`backend/src/services/prompt.ts`](./backend/src/services/prompt.ts) for the full
prompt and [`backend/src/services/normalize.service.ts`](./backend/src/services/normalize.service.ts)
for the rule enforcement.

---

## 🎯 GrowEasy CRM Fields

`created_at`, `name`, `email`, `country_code`, `mobile_without_country_code`, `company`,
`city`, `state`, `country`, `lead_owner`, `crm_status`, `crm_note`, `data_source`,
`possession_time`, `description`

**Allowed `crm_status`:** `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, `SALE_DONE`
**Allowed `data_source`:** `leads_on_demand`, `meridian_tower`, `eden_park`, `varah_swamy`, `sarjapur_plots`

---

## 🧪 Tests

```bash
cd backend
npm test
```

Covers CSV parsing/chunking, rule enforcement (status/source/date/skip/newlines) and the
end-to-end import pipeline in heuristic mode.

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | Set to `production` when deployed |
| `PORT` | `4000` | API port (injected automatically by Render) |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed origins (comma-separated); set to your frontend URL in prod. `*` allows all (dev only) |
| `GEMINI_API_KEY` | — | Gemini API key (falls back to heuristic if unset) |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model |
| `AI_BATCH_SIZE` | `25` | Rows per AI request |
| `MAX_UPLOAD_MB` | `5` | Max upload size |
| `AI_MAX_RETRIES` | `3` | Retry attempts per batch |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate-limit window (15 min) |
| `RATE_LIMIT_MAX` | `60` | Max requests per window per IP |

### Frontend (`frontend/.env.local`)
| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000` | Backend base URL (set to your Render URL in prod) |

---

## ☁️ Deployment

The app is split so the frontend deploys to **Vercel** and the backend to **Render**.

### Backend → Render

A [`render.yaml`](./render.yaml) blueprint is included. Either:

**Option A — Blueprint (recommended):** In Render, *New → Blueprint*, point it at your
repo. It provisions the web service from `render.yaml`. Then set the two secret env vars
in the dashboard: `GEMINI_API_KEY` and `CORS_ORIGIN` (your Vercel URL).

**Option B — Manual:** *New → Web Service* with:
- **Root Directory:** `backend`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Env vars:** `NODE_ENV=production`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash`,
  `CORS_ORIGIN=https://your-app.vercel.app`

> Render injects `PORT` automatically — the server reads it from the environment.

### Frontend → Vercel

1. *Add New → Project*, import the repo.
2. Set **Root Directory** to `frontend` (a [`vercel.json`](./frontend/vercel.json) is
   included; framework is auto-detected as Next.js).
3. Add env var **`NEXT_PUBLIC_API_BASE_URL`** = your Render backend URL
   (e.g. `https://groweasy-backend.onrender.com`).
4. Deploy.

### Final wiring

After both are live, make sure the backend's `CORS_ORIGIN` equals the exact Vercel URL
(no trailing slash) and redeploy the backend if you change it.

---

## 🔒 Production hardening

- **Helmet** security headers
- **CORS allow-list** (configurable, normalized, allows non-browser clients)
- **Rate limiting** on `/api` (protects the AI-cost-bearing endpoint)
- **Upload limits** (single `.csv`, max 5 MB, in-memory)
- `trust proxy` enabled for correct client IPs behind Render/Vercel
- No secrets in the repo — all keys come from environment variables
- Central error handler that never leaks stack traces

---

## 📄 License

MIT
