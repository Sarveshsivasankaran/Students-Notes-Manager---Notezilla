# Deploying Notezilla on Vercel + Supabase

Notezilla deploys as a unified full-stack application on **Vercel** backed by **Supabase PostgreSQL**:

- **Frontend CDN (`outputDirectory: ".dist"`)**: Built from `public/` by `scripts/build-frontend.js` (`npm run build`), validating every HTML, CSS, script, audio, and image asset path with Linux case-sensitivity.
- **Backend API (`api/index.js` -> `server.js`)**: Runs Express 5 on **Vercel Functions with Fluid Compute** (`maxDuration: 300`, `fluid: true`), serving all `/api/*` endpoints from the same origin with zero CORS mismatch.
- **Persistence (`Supabase`)**: Users, notes, bookmarks, ratings, tasks, planner slots, analytics, DSA state, class recordings, course enrollments, and user timetables persist cleanly in Supabase (`TIMETABLE_DIR=/tmp/timetables` used only as local cache when running serverless).

## 1. Required Vercel Environment Variables

Set these variables in **Vercel Project Settings → Environment Variables** for Production and Preview:

```env
NODE_ENV=production
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
JWT_SECRET=replace-with-a-long-random-secret
GOOGLE_DRIVE_ROOT_FOLDER_ID=your-google-drive-root-folder-id
SHADOW_API_BASE_URL=https://your-shadow-api.example.com/v1
SHADOW_API_MODEL=shadow-qwen
SHADOW_API_KEY=your-shadow-api-key
OPENROUTER_API_KEY=your-openrouter-api-key
OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct
GEMINI_API_KEY=your-gemini-api-key
GEMINI_TIMETABLE_MODEL=gemini-2.5-flash
FACULTY_TIMEZONE=Asia/Kolkata
WANDBOX_API_URL=https://wandbox.org/api
WANDBOX_TIMEOUT_MS=45000
WANDBOX_MAX_RETRIES=2
VERCEL_SUPPORT_LARGE_FUNCTIONS=1
FRONTEND_URL=https://notezilla-ai.vercel.app
```

> `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` enables up to 5 GB uncompressed bundles under Fluid Compute for document parsers (`googleapis`, `officeparser`, `pdf-parse`, `tesseract.js`).

## 2. Optional Split-Origin Hosting

If you ever host the Express backend (`npm start` / `server.js`) on an external Always-On Node host (such as Render or Fly.io) instead of Vercel Functions, set `BACKEND_URL=https://your-backend.example.com` in Vercel Environment Variables so `scripts/build-frontend.js` injects it into `.dist/runtime-config.js`.

## 3. Local Development & Preview

`public/runtime-config.js` defaults to same-origin `/api` cleanly:

```bash
npm install
npm run dev
```

To test the built static output locally:

```bash
npm run build
npm run preview
```
