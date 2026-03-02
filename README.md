# 🤖 ResumeAI — AI-Powered Resume Analyzer

A full-stack intelligent web application that evaluates resumes against job descriptions using AI (optional OpenAI) or a built-in rule-based engine.

---

## ✨ Features

### 5 Core Modules

| Module | Description |
|---|---|
| **Resume Upload** | Drag-and-drop PDF/DOC/DOCX upload with text extraction |
| **AI Processing** | Keyword matching + skill gap identification (OpenAI or rule-based) |
| **Scoring Dashboard** | Compatibility score, skill %, experience & education match |
| **Suggestions** | Prioritized improvement tips: missing skills, keywords, formatting |
| **Data Privacy** | Auto-delete files after 1hr, rate limiting, secure handling |

---

## 🛠 Tech Stack

- **Frontend**: React 18, Framer Motion, react-dropzone, recharts
- **Backend**: Node.js, Express, Multer, pdf-parse, mammoth
- **AI**: OpenAI GPT-3.5 (optional) → falls back to intelligent rule-based analysis
- **Security**: Helmet, rate limiting, CORS, UUID file naming, auto-cleanup

---

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd resume-analyzer

# Install all dependencies at once
npm install
npm run install:all
```

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
FRONTEND_URL=http://localhost:3000

# Optional: enables AI-powered analysis
# Leave empty to use smart rule-based analysis (still great!)
OPENAI_API_KEY=sk-your-key-here
```

### 3. Run Development Servers

```bash
# From root directory — runs both frontend + backend
npm run dev
```

Or run separately:
```bash
# Terminal 1 - Backend (port 5000)
npm run dev:backend

# Terminal 2 - Frontend (port 3000)
npm run dev:frontend
```

### 4. Open the App

Visit **http://localhost:3000**

---

## 📁 Project Structure

```
resume-analyzer/
├── backend/
│   ├── routes/
│   │   ├── upload.js        # File upload + text extraction
│   │   └── analyze.js       # AI/rule-based analysis
│   ├── utils/
│   │   └── ruleAnalyzer.js  # Smart rule-based engine
│   ├── uploads/             # Temp file storage (auto-cleaned)
│   ├── server.js            # Express app + security
│   └── .env.example
│
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── UploadPage.js     # Upload + job description input
│       │   └── AnalysisPage.js   # Results dashboard
│       ├── components/
│       │   ├── ScoreRing.js      # Animated circular score
│       │   ├── MetricsBar.js     # Progress bars
│       │   ├── SkillsPanel.js    # Matched/missing skills
│       │   └── SuggestionsPanel.js  # Actionable improvements
│       └── App.js
│
└── package.json             # Root scripts (runs both services)
```

---

## 🔒 Security & Privacy

- Files stored with random UUID filenames — no original names exposed
- Auto-deleted after **1 hour** via scheduled cleanup + per-file timers
- Manual delete endpoint available
- Rate limited: 50 requests/15min (API), 20 uploads/hour
- File type validation (MIME + extension)
- Max 5MB file size
- No long-term storage of resume data

---

## 🧠 Analysis Engine

### With OpenAI API Key
Uses GPT-3.5-turbo for deep semantic analysis:
- Natural language understanding of skills
- Context-aware compatibility scoring
- Rich, personalized suggestions

### Without API Key (Rule-Based)
Still powerful! Covers:
- **200+ technology skills** across 12 categories
- Keyword frequency matching
- Experience year detection (regex patterns)
- Education level detection
- Formatting analysis
- ATS optimization tips

---

## 📊 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/upload` | Upload resume file, returns extracted text |
| `DELETE` | `/api/upload/:fileId` | Manually delete uploaded file |
| `POST` | `/api/analyze` | Analyze resume vs job description |
| `GET` | `/api/health` | Server health + AI mode status |

---

## 🔧 Configuration

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Backend server port |
| `FRONTEND_URL` | `http://localhost:3000` | CORS allowed origin |
| `OPENAI_API_KEY` | (empty) | Optional OpenAI key |
| `MAX_FILE_SIZE_MB` | `5` | Max upload size in MB |
| `UPLOAD_CLEANUP_HOURS` | `1` | Auto-delete timer in hours |

---

## 🌐 Production Deployment

### Backend (e.g., Railway, Render, Heroku)
```bash
cd backend && npm start
```
Set `NODE_ENV=production` and all env vars.

### Frontend (e.g., Vercel, Netlify)
```bash
cd frontend && npm run build
```
Update `REACT_APP_API_URL` or the proxy in `package.json`.

---

## 📝 License

MIT License — built for HR teams and job seekers everywhere.
