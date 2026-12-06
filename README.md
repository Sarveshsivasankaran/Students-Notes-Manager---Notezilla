<div align="center">

<img src="public/images/notezilla-logo.png" alt="Notezilla Logo" width="120" />

# Notezilla 2.0

**Full-Stack Academic Repository, AI Tutor & Adaptive Learning Workspace**

[![Release](https://img.shields.io/badge/release-v1.0.0--stable-10b981?style=for-the-badge)](https://github.com/Sarveshsivasankaran/Students-Notes-Manager---Notezilla/releases/tag/v1.0.0)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)

</div>

---

## Overview

**Notezilla 2.0** is a full-stack academic notes management and AI-assisted learning platform built for **Rajalakshmi Engineering College**. It unifies a structured **Supabase PostgreSQL** curriculum and materials repository with synchronized **Google Drive faculty folders**, role-based portals (**Student**, **Staff**, and **Admin**), real-time **Socket.IO** activity synchronization, a resilient multi-provider **AI tutor (Aadhi)**, adaptive mastery analytics, **Smart Class Recorder (Engine 6)**, and an interactive **14-day Daily DSA trainer** with live sandbox code execution.

---

## System Architecture & Visual Graphs

### 1. Platform Architecture

> Reference diagram: [Proposed System Architecture](docs/architecture/notezilla-2-proposed-system-architecture.png)

```mermaid
flowchart TB
    subgraph Client["Frontend Layer (Vercel / Static public)"]
        LP["Landing & Public Stats (index.html)"]
        AUTH["Auth Portal (login.html / signup.html)"]
        SD["Student Workspace (student-dashboard.html)"]
        SP["Staff Portal (staff-upload.html)"]
        AP["Admin Console (admin.html)"]
    end

    subgraph Backend["Application Server (Node.js 20 + Express 5 + Socket.IO)"]
        API["REST API & JWT RBAC (server.js)"]
        RT["Real-Time Presence & Sync (socket-handler.js)"]
        CUR["Curriculum Engine (curriculum-utils.js)"]
        DOC["Document & OCR Extractor (document-text-utils.js)"]
        AI["AI Router & Class Recorder (ai-service.js)"]
        DSA["Sandbox Compiler Proxy (compiler-service.js)"]
    end

    subgraph DataAndAI["Storage, External Feeds & AI Providers"]
        SB["Supabase PostgreSQL (Users, Notes, Progress, DSA)"]
        GD["Google Drive Shared Repository"]
        LLM["Shadow API -> OpenRouter -> Gemini"]
        FS["Persistent Local Storage (Timetables & Fallback Enrollments)"]
        WB["Wandbox Code Execution Sandbox"]
    end

    LP --> API
    AUTH --> API
    SD --> API
    SD --> RT
    SP --> API
    AP --> API

    API --> CUR
    API --> DOC
    API --> AI
    API --> DSA
    API --> SB
    API --> GD
    API --> FS
    AI --> LLM
    DSA --> WB
```

---

### 2. Multi-Provider AI & Smart Class Recorder Pipeline

Notezilla routes AI requests through a fault-tolerant three-tier provider chain before degrading cleanly, ensuring **Aadhi Tutor**, **Document Summarizer**, **Recovery Engine**, and **Daily DSA Generation** stay available under load or transient upstream outages.

```mermaid
flowchart LR
    REQ["AI Request (Chat / Note Analysis / DSA / Recovery Plan)"] --> P1

    subgraph FallbackChain["Ordered AI Provider Chain (ai-service.js)"]
        P1["1. Primary: Shadow API (shadow-qwen)"]
        P2["2. Fallback 1: OpenRouter (meta-llama/llama-3.1-8b-instruct)"]
        P3["3. Fallback 2: Google Gemini (gemini-2.5-flash-lite)"]
        P1 -- "Success" --> OUT["Structured JSON / Markdown Reply"]
        P1 -- "Timeout / 4xx / 5xx" --> P2
        P2 -- "Success" --> OUT
        P2 -- "Timeout / Error" --> P3
        P3 -- "Success" --> OUT
    end

    subgraph Engine6["Engine 6: Smart Class Recorder Pipeline"]
        MIC["Live Mic / Audio Upload / Pasted Transcript"] --> STT["Whisper API / Gemini Multimodal Audio / Web Speech"]
        STT --> SYN["Structured Lecture Synthesis"]
        SYN --> SUM["Executive Summary & Concept Cards"]
        SYN --> NTS["Markdown + LaTeX Chapter Notes"]
        SYN --> ACT["Action Items -> 1-Click Planner Sync"]
        SYN --> QNA["Revision Questions & Timestamp Search"]
    end
```

---

### 3. Student Learning & Lecture-to-Mastery Workflow

```mermaid
sequenceDiagram
    actor Student
    participant UI as Student Dashboard
    participant Server as Express API
    participant DB as Supabase + Google Drive
    participant AI as Aadhi AI Engine

    Student->>UI: Select Stream, Department & Semester
    UI->>Server: GET /api/subjects & /api/drive/faculty-repository
    Server->>DB: Query Enriched Curriculum & Drive Folders
    DB-->>UI: Return Syllabi, Credits, Faculty Availability & Materials

    Student->>UI: Highlight PDF Passage or Click Analyze
    UI->>AI: POST /api/notes/:id/analyze (or /api/drive/chat)
    AI-->>UI: Markdown Summary, Concepts & Interactive Flashcards

    Student->>UI: Record Live Lecture or Paste Transcript
    UI->>Server: POST /api/ai/process-lecture
    Server->>AI: Transcribe + Extract Notes & Action Items
    AI-->>UI: Structured Session + Homework Action Items
    Student->>UI: Click "Add to Planner"
    UI->>Server: POST /api/user/planner
    Server->>DB: Save Session & Recalculate Study Progress

    Student->>UI: Open Progress Tracker & Weak Concepts
    UI->>Server: GET /api/user/analytics/learning-graph
    Server->>DB: Aggregate Activity, Bookmarks & Topic Mastery
    DB-->>UI: Render Knowledge Radar & AI Recovery Plans
```

---

### 4. Core Relational Data Model

```mermaid
erDiagram
    USERS ||--o{ TODO_TASKS : manages
    USERS ||--o{ STUDY_PLANNER : schedules
    USERS ||--o{ BOOKMARKS : saves
    USERS ||--o{ RATINGS : submits
    USERS ||--o| FACULTY : registers_as
    USERS ||--o{ DSA_USER_PROGRESS : tracks
    USERS ||--o{ LEARNING_PROGRESS : logs
    FACULTY ||--o{ NOTES : uploads
    SUBJECTS ||--o{ NOTES : categorizes
    NOTES ||--o{ BOOKMARKS : referenced_in
    NOTES ||--o{ RATINGS : evaluated_by

    USERS {
        uuid id PK
        string name
        string email
        string role
        string department
        int semester
        boolean is_approved
    }
    SUBJECTS {
        uuid id PK
        string code
        string name
        string department
        int semester
        int credits
        string stream
    }
    NOTES {
        uuid id PK
        string title
        uuid subject_id FK
        uuid faculty_id FK
        int unit
        string file_url
        boolean is_verified
    }
    DSA_USER_PROGRESS {
        uuid id PK
        uuid user_id FK
        string preferred_language
        int streak_count
        jsonb topic_status
        jsonb code_drafts
    }
```

---

## Project Snapshots

Real Chromium renders captured from the running Notezilla application:

| Landing Hero & Core Pillars | Live Activity & Platform Stats | Onboarding & Role Portal |
| :---: | :---: | :---: |
| ![Landing Hero](docs/snapshots/01-landing-hero.png) | ![Live Stats](docs/snapshots/02-landing-stats-features.png) | ![Signup Portal](docs/snapshots/03-auth-portal.png) |

| Student Dashboard Overview | Aadhi AI Tutor Widget (Text + Voice) | Curriculum & Course Explorer |
| :---: | :---: | :---: |
| ![Student Overview](docs/snapshots/04-student-overview.png) | ![Aadhi AI Chatbot](docs/snapshots/05-aadhi-chatbot.png) | ![Curriculum Explorer](docs/snapshots/06-subjects-curriculum.png) |

| Knowledge Radar & Learning Analytics | 14-Day Daily DSA Practice Lab | Smart Class Recorder (Engine 6) |
| :---: | :---: | :---: |
| ![Learning Analytics](docs/snapshots/07-learning-analytics.png) | ![Daily DSA Lab](docs/snapshots/08-daily-dsa-lab.png) | ![Smart Class Recorder](docs/snapshots/09-smart-class-recorder.png) |

---

## Key Features & Learning Engines

### Six Intelligent Learning Engines

1. **AI Content Studio**: Transforms uploaded PDFs, Office files, and shared Drive documents into structured summaries, context explanations, and interactive flashcards with KaTeX math support.
2. **Aadhi AI Tutor**: Context-aware academic chat and voice tutor powered primarily by the Shadow OpenAI-compatible API (`shadow-qwen`) with OpenRouter and Gemini fallbacks.
3. **Curriculum & Personalized Learning Engine**: Multi-stream Explorer (`Autonomous Engineering Reg 2023`, `GATE & Placement Core`, `Foundation STEM`), semester course pinning with credit tracking, and weak-concept diagnostics.
4. **AI Recovery & Diagnostics**: Real-time Knowledge Radar, 30-day engagement matrix, and targeted 3-step remedial recovery drills for low-mastery topics.
5. **14-Day Daily DSA Module**: Personalized topic delivery across Python, Java, C++, C, and JavaScript with local draft autosave, external practice links, and automated test-case checking via Wandbox.
6. **Smart Class Recorder (Engine 6)**: Live microphone capture with Web Speech recognition, audio upload, or manual transcript input generating summaries, Markdown + LaTeX chapter notes, revision quizzes, timestamp search, and 1-click Planner task sync.

### Student, Staff & Admin Workflows

- **Students**: Upload personal semester timetables (PNG/JPG/WebP up to 5 MB) with a zoomable lightbox viewer, manage tasks & daily study planner slots, bookmark DB/Drive notes, explore faculty folders with live timetable-derived availability status, and rate verified notes.
- **Staff**: Upload verified notes and unit materials, synchronize shared Google Drive faculty folders, update faculty qualification and timetable schedules (`GEMINI_TIMETABLE_MODEL`), and manage departmental bookmarks.
- **Administrators**: Review pending staff registrations and verify or reject submitted academic notes in real time.

---

## Technology Stack

- **Frontend**: Semantic HTML5, Glassmorphism CSS3, Vanilla ES6+ JavaScript, PDF.js, KaTeX, Marked, Boxicons
- **Backend**: Node.js 20+, Express 5, Socket.IO
- **Database**: Supabase PostgreSQL (`@supabase/supabase-js`)
- **Authentication & Security**: JWT (`jsonwebtoken`), password hashing (`bcryptjs`), role middleware
- **AI & Speech Providers**: Shadow OpenAI-compatible API (`shadow-qwen`), OpenRouter (`meta-llama/llama-3.1-8b-instruct`), Google Gemini (`gemini-2.5-flash-lite` / `gemini-2.5-flash`), Groq / OpenAI Whisper transcription
- **Document Processing**: `pdf-parse`, `mammoth`, `officeparser`, `tesseract.js`, `pdf-lib`
- **Code Execution Sandbox**: Wandbox API proxy (`compiler-service.js`)
- **Deployment**: Full-stack **Vercel** deployment (`.dist` static CDN frontend + `api/index.js` Express 5 Vercel Function on Fluid Compute) backed by Supabase PostgreSQL

---

## Installation & Local Setup

### Prerequisites

- **Node.js** 20 or newer and **npm**
- A **Supabase** project
- (Optional) A shared **Google Drive** root folder ID for Drive repository browsing
- API credentials for at least one AI provider (**Shadow API**, **OpenRouter**, or **Google Gemini**)

### Setup Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/Sarveshsivasankaran/Students-Notes-Manager---Notezilla.git
   cd Students-Notes-Manager---Notezilla
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Initialize the Supabase schema**

   Execute `UPDATED_SCHEMA.sql` in the Supabase SQL Editor. If migrating an older instance, also execute `FACULTY_PROFILE_MIGRATION.sql`. See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for full instructions.

4. **Configure `.env`**

   Copy `.env.example` to `.env` and fill in your credentials (never commit `.env`):

   ```env
   PORT=5000
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   JWT_SECRET=replace_with_a_long_random_secret
   GOOGLE_DRIVE_ROOT_FOLDER_ID=your_google_drive_root_folder_id

   # Primary Chatbot / AI Provider
   SHADOW_API_BASE_URL=https://shadow-api.tail200b02.ts.net/v1
   SHADOW_API_MODEL=shadow-qwen
   SHADOW_API_KEY=your_shadow_api_key

   # Fallback AI Providers
   OPENROUTER_API_KEY=your_openrouter_api_key
   OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_TIMETABLE_MODEL=gemini-2.5-flash

   # Daily DSA Compiler & Timezone
   FACULTY_TIMEZONE=Asia/Kolkata
   WANDBOX_API_URL=https://wandbox.org/api
   WANDBOX_TIMEOUT_MS=45000
   WANDBOX_MAX_RETRIES=2
   ```

5. **Run the application**

   ```bash
   # Development mode (nodemon)
   npm run dev

   # Production mode
   npm start
   ```

6. **Open in browser**

   - Landing Page: `http://localhost:5000/`
   - Login / Signup: `http://localhost:5000/login.html` / `http://localhost:5000/signup.html`
   - Student Dashboard: `http://localhost:5000/student-dashboard.html`
   - Staff Portal: `http://localhost:5000/staff-upload.html`
   - Admin Panel: `http://localhost:5000/admin.html`

---

## Testing & Verification

```bash
# Run all 6 unit & integration test suites
npm test

# Build and validate static frontend assets & exact filename casing into .dist
npm run check:frontend

# Verify Wandbox sandbox connectivity
npm run check:compiler
```

---

## Project Structure

```text
.
|-- api/
|   `-- index.js                   # Vercel serverless Express entrypoint exporting server.js app
|-- ai-service.js                  # Shadow API -> OpenRouter -> Gemini chain, Whisper & lecture AI
|-- compiler-service.js            # Wandbox sandbox code runner for Daily DSA
|-- curriculum-utils.js            # Multi-stream curriculum lookup & syllabus enrichment
|-- deployment-config.js           # Origin and Vercel preview/production CORS configuration
|-- document-text-utils.js         # Server-side PDF, DOCX, PPTX, spreadsheet & OCR extraction
|-- faculty-timetable-utils.js     # Structured faculty free-hours & live availability helper
|-- server.js                      # Express 5 API, RBAC, Drive tree, analytics & Socket server
|-- socket-handler.js              # Real-time Socket.IO presence and synchronization
|-- models/
|   |-- db.js                      # Supabase client initialization
|   `-- schemas.js                 # Schema reference models
|-- public/
|   |-- index.html                 # Public landing page, live stats & Aadhi chat widget
|   |-- login.html / signup.html   # Role-aware authentication portals
|   |-- student-dashboard.html     # Student workspace HTML
|   |-- student-dashboard.css      # Responsive glassmorphism theme & breakpoints
|   |-- student-dashboard.js       # Dashboard state, Explorer, PDF viewer, DSA & Class Recorder
|   |-- staff-upload.html          # Staff upload, Drive sync & faculty timetable tools
|   |-- admin.html                 # Staff approval & note moderation dashboard
|   |-- note-detail.html           # Detailed note preview, star ratings & bookmarks
|   |-- dsa-content-formatter.js   # Safe Markdown/text HTML formatter for chat & DSA
|   |-- document-formatter.js      # Browser-side document viewer formatting
|   |-- runtime-config.js          # Runtime API & Socket base-URL configuration
|   `-- images/                    # Branding & creator assets
|-- docs/
|   |-- architecture/              # Proposed system architecture diagram
|   `-- snapshots/                 # Live UI screenshots for documentation
|-- scripts/
|   |-- build-frontend.js          # Builds .dist & validates static asset references
|   `-- check-wandbox.js           # Compiler sandbox health check script
|-- tests/                         # Node test suites (AI fallback, compiler, recorder, utils)
|-- UPDATED_SCHEMA.sql             # Current Supabase database schema
|-- FACULTY_PROFILE_MIGRATION.sql  # Incremental faculty-profile schema migration
|-- SUPABASE_SETUP.md              # Database setup instructions
|-- DEPLOYMENT.md                  # Unified Vercel + Supabase production deployment guide
`-- package.json                   # Dependencies and npm scripts
```

---

## Core API Groups

Protected routes require an `Authorization: Bearer <jwt-token>` header.

| Domain | Key Endpoints |
| :--- | :--- |
| **Health & Stats** | `GET /api/health`, `GET /api/public/stats` |
| **Authentication** | `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/verify` |
| **Curriculum & Subjects** | `GET /api/subjects`, `GET /api/subjects/:id/curriculum`, `POST /api/subjects/:id/enroll`, `GET /api/user/enrolled-courses` |
| **Repository & Drive** | `GET /api/faculty`, `GET /api/notes`, `GET /api/drive/faculty-repository`, `POST /api/drive/sync` (staff) |
| **Bookmarks & Ratings** | `GET /api/bookmarks`, `GET /api/bookmarks/top`, `POST /api/bookmarks`, `DELETE /api/bookmarks/:noteId`, `GET /api/ratings/note/:id`, `POST /api/ratings` |
| **AI Tools & Chat** | `POST /api/chat`, `POST /api/notes/:id/analyze`, `POST /api/notes/:id/chat`, `POST /api/drive/analyze`, `POST /api/drive/chat` |
| **Smart Class Recorder** | `POST /api/ai/process-lecture`, `GET /api/user/class-recordings`, `GET|DELETE /api/user/class-recordings/:id`, `POST /api/user/class-recordings/:id/search` |
| **Productivity & Timetable** | `GET|POST /api/user/tasks`, `PUT|DELETE /api/user/tasks/:id`, `GET|POST /api/user/planner`, `PUT|DELETE /api/user/planner/:id`, `GET|POST /api/user/timetable` |
| **Learning Analytics** | `GET /api/user/progress`, `GET /api/user/analytics/learning-graph`, `POST /api/user/analytics/recovery-plan` |
| **Daily DSA** | `POST /api/dsa/preference`, `GET /api/dsa/daily`, `POST /api/dsa/run`, `POST /api/dsa/progress` |
| **Administration** | `GET /api/admin/pending-staff`, `POST /api/admin/approve-staff/:userId`, `DELETE /api/admin/reject-staff/:userId`, `GET /api/admin/pending-notes`, `POST /api/admin/verify-note/:id`, `DELETE /api/admin/reject-note/:id` |

---

## Security & Operational Notes

- Passwords are hashed with `bcryptjs` and sessions use signed JWT tokens with role-based middleware checks.
- Student signups enforce the configured institutional email domain; staff registrations require explicit administrator approval before uploads or Drive syncs.
- All user-rendered titles, chat replies, and AI outputs pass through HTML escaping or sanitized DOM formatters (`escapeHtml` / `NotezillaDsaContentFormatter.toSafeHtml`).
- Timetable uploads accept PNG, JPG, and WebP up to 5 MB and store assets on local/persistent disk (`data/timetables/`).
- Secrets remain strictly in `.env` and server environment configuration—never in frontend assets.

---

## License

Released under the **ISC** license as declared in [package.json](package.json).

## Authors

Built by the **Notezilla** team for Rajalakshmi Engineering College.
