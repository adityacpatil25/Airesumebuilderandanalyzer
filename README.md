<div align="center">

# 📄 AI Resume Builder & Interview Coach

**Build a one-page resume → match it to a job → practice the interview.**
A full-stack MERN + AI platform that takes you from a blank page to an interview-ready candidate.

![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Groq](https://img.shields.io/badge/LLM-Groq_API-F55036)
![Puppeteer](https://img.shields.io/badge/PDF-Puppeteer-40B5A4?logo=puppeteer&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Images-Cloudinary-3448C5?logo=cloudinary&logoColor=white)

</div>

---

## 📚 Table of Contents

- [About](#-about)
- [Features](#-features)
- [How It Works](#-how-it-works)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [Design Decisions](#-design-decisions)
- [Security](#-security)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 💡 About

Most resume tools stop at generating a PDF. This project covers the **whole job-prep journey**:

```text
Create / Upload Resume → Analyze & Improve → Match a Job Description → Mock Interview → Feedback Report
```

You can build a clean one-page resume from four ATS-friendly templates, upload an existing PDF or DOCX for analysis, compare your resume against a real job description, and rehearse interview questions that are generated **from your own projects and skills**.

> **A note on scores:** the resume score, job-match percentage and interview scores are **AI-assisted estimates meant for practice**. They are not the output of a real ATS and do not predict hiring outcomes.

---

## ✨ Features

### 🧾 Resume Builder
- **4 structurally different one-page templates** (A4): Classic Blue, Formal Serif, Centered Serif, and a Profile template with photo
- **Live preview** that updates as you type, with **auto-save**
- **One-page guarantee:** the font scales down automatically (never below 9 pt) and you are warned if the content is still too long
- **PDF download** with real, selectable text (rendered with Puppeteer)
- **Profile photo upload** (Template 4) stored on Cloudinary
- Sections: personal info, summary, skills, experience & internships, projects, education, certifications, achievements, languages, interests

### 📊 Resume Analyzer
- Analyze a resume **built in the app** or **upload a PDF / DOCX** from your computer
- Overall score with a breakdown: ATS compatibility, skills, experience, projects, keywords, achievements, formatting
- Missing sections, strengths, **before / after rewrites** of weak statements, and keywords to consider for your target role
- History of past analyses

### 🎯 Job Match
- Paste a job description and compare it with any of your resumes
- Matched vs. missing requirements, each tagged **must-have** or **nice-to-have**, with evidence from your resume
- Match percentage calculated **in code** (must-haves count double), plus tips to improve

### 🎤 AI Mock Interview
- Questions follow a realistic flow: introduction → resume → project → technical → problem solving → behavioral → scenario → closing
- **Adaptive follow-up questions** based on what you actually said
- Instant feedback on every answer: score, relevance, technical depth, communication, and one concrete tip
- Final **interview report** with strengths, areas to improve, a STAR-method reminder and a question-by-question review
- Interviews are saved, so you can leave and **continue later**

### 🔐 Accounts & Admin
- Registration with **email OTP verification**, login, and **forgot / reset password via OTP**
- JWT authentication, protected routes and role-based access
- **Admin panel:** usage stats, searchable user list and user deletion (resume content is intentionally not visible to admins)

### 🎨 Polish
- Landing page, responsive layout with a mobile menu, loading skeletons, empty states and an error boundary

---

## 🔄 How It Works

```mermaid
flowchart TD
  A[Register and verify email OTP] --> B{Your resume}
  B -->|Build in the app| C[Pick 1 of 4 templates]
  B -->|Upload PDF or DOCX| D[Resume Analyzer]
  C --> E[Download one-page PDF]
  C --> D
  D --> F[Job description match]
  F --> G[AI mock interview]
  G --> H[Report and feedback]
  H -->|Improve and practice again| C
```

---

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React (Vite), React Router, Axios, Tailwind CSS v4 |
| **Backend** | Node.js, Express.js, Mongoose |
| **Database** | MongoDB Atlas |
| **AI** | Groq LLM API (model is configurable via `.env`) |
| **PDF** | Puppeteer (HTML templates → A4 PDF) |
| **File handling** | Multer, pdf-parse, mammoth (PDF / DOCX text extraction) |
| **Media** | Cloudinary (profile photos) |
| **Email** | Nodemailer (Gmail SMTP) for OTP emails |
| **Security** | JWT, bcrypt, Helmet, CORS, express-rate-limit |

---

## 🏗 Architecture

```mermaid
flowchart LR
  U[User / Browser] --> F["React + Vite + Tailwind"]
  F -->|"REST + JWT"| B[Express API]
  B --> M[("MongoDB Atlas")]
  B --> L["Groq LLM API"]
  B --> C[Cloudinary]
  B --> P["Puppeteer (PDF)"]
  B --> S["Gmail SMTP (OTP emails)"]
```

The LLM API key never reaches the browser: every AI call goes through the Express server, and a single service file (`ai.service.js`) is the only place that talks to the LLM.

---

## 📁 Project Structure

```text
ai-resume-coach/
├── backend/
│   └── src/
│       ├── config/          # db.js, cloudinary.js
│       ├── controllers/     # auth, resume, analysis, job, interview, admin
│       ├── middleware/      # auth (JWT), role, error handler, upload (multer)
│       ├── models/          # User, Resume, Analysis, JobDescription, Interview
│       ├── routes/          # one router per feature
│       ├── services/        # ai, otp, pdf, photo, fileParser,
│       │                    # resumeAnalyzer, jobMatch, interview
│       ├── templates/       # shared.js + 4 HTML resume templates
│       ├── utils/           # ApiError, asyncHandler, sendEmail, helpers
│       ├── app.js           # express app, middleware, routes
│       └── server.js        # DB connection + server start
│
└── frontend/
    └── src/
        ├── api/             # axios instance + one file per feature
        ├── components/      # common, layout, resume, analyzer, job, interview
        ├── context/         # AuthContext
        ├── hooks/           # useAuth, usePageTitle, useResumeSources
        ├── pages/           # auth, resume, interview, admin, dashboard, ...
        ├── routes/          # ProtectedRoute, AdminRoute
        ├── utils/           # constants, resume helpers
        ├── App.jsx          # all routes
        └── main.jsx
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** and npm
- A **MongoDB Atlas** cluster (or a local MongoDB)
- A **Groq API key** — [console.groq.com](https://console.groq.com)
- A **Cloudinary** account (free) — only needed for the Template 4 photo upload
- A **Gmail account with 2-Step Verification** and a Google **App Password** — for sending OTP emails

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env` using the [variables below](#-environment-variables), then start the server:

```bash
npm run dev
```

You should see `MongoDB connected` and `Server running on port 5000`.

> The first `npm install` downloads Chromium for Puppeteer (roughly 150–300 MB), so it can take a few minutes.

### 3. Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open **http://localhost:5173**.

### 4. Create an admin (optional)

There is intentionally no admin sign-up. Register a normal account, then in MongoDB Atlas open **Browse Collections → `users`**, edit your user and change `role` from `"user"` to `"admin"`. Refresh the app and an **Admin** link appears in the navbar.

> **Developing without email set up?** When `NODE_ENV` is not `production`, each OTP is also printed in the backend terminal as `[DEV] OTP for ...`.

---

## 🔑 Environment Variables

### `backend/.env`

```env
PORT=5000
MONGO_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ai-resume-coach?retryWrites=true&w=majority"

JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# AI (any text model available on your Groq account, e.g. openai/gpt-oss-120b)
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b

# Cloudinary (profile photos)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# OTP emails (use a Google App Password, not your normal password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your_16_character_app_password
EMAIL_FROM="AI Resume Coach <your-gmail@gmail.com>"
```

### `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️ **Never commit `.env` files.** Make sure both are listed in `.gitignore`.

---

## 🔌 API Overview

All routes are prefixed with `/api`. Everything except the auth routes below requires `Authorization: Bearer <token>`.

| Area | Method & Endpoint | Description |
|---|---|---|
| **Auth** | `POST /auth/register` | Create account and send OTP |
| | `POST /auth/verify-email` | Verify OTP, returns JWT |
| | `POST /auth/resend-otp` | Send a new OTP (60 s cooldown) |
| | `POST /auth/login` | Login (verified emails only) |
| | `POST /auth/forgot-password` · `/reset-password` | Reset password with OTP |
| | `GET /auth/me` | Current user |
| **Resumes** | `GET/POST /resumes` | List / create |
| | `GET/PUT/DELETE /resumes/:id` | Read / update / delete |
| | `GET /resumes/templates` | Available templates |
| | `GET /resumes/:id/preview` | HTML preview |
| | `GET /resumes/:id/pdf` | One-page PDF download |
| | `POST/DELETE /resumes/:id/photo` | Upload / remove profile photo |
| **Analyzer** | `POST /analysis/resume` | Analyze a built resume |
| | `POST /analysis/upload` | Analyze an uploaded PDF / DOCX |
| | `GET /analysis` · `/analysis/:id` | History / one analysis |
| **Job Match** | `POST /job/analyze` | Match a resume to a job description |
| | `GET /job` · `/job/:id` | History / one match |
| **Interview** | `POST /interview/start` | Start an interview |
| | `POST /interview/answer` | Submit an answer, get feedback and the next question |
| | `GET /interview` · `/interview/:id` | History / resume an interview |
| | `GET /interview/:id/result` | Final report |
| **Admin** | `GET /admin/stats` · `/admin/users` | Usage stats / user list |
| | `DELETE /admin/users/:id` | Delete a user and their data |

---

## 🧠 Design Decisions

- **ATS-friendly by structure.** Templates are single-column in the body, use real text and real bullet lists, standard section headings, and no text boxes, tables or contact details hidden in headers. Links show their actual address as text.
- **Numbers come from code, not from the AI.** The AI judges language (scores per category, matched skills, answer quality), while overall scores, the match percentage, interview percentages and missing-section checks are calculated deterministically so they always match what is shown.
- **One page, guaranteed.** The same fit-to-page logic runs in the live preview and in the PDF renderer, so what you see is what you download.
- **Adaptive interviews.** The question plan is fixed, but each answer is evaluated and can trigger a follow-up on something the candidate said, which takes one of the available question slots.
- **Honest wording.** The interview report does not claim to measure "confidence" from text; it reports technical knowledge, communication and answer relevance.

---

## 🛡 Security

- Passwords hashed with **bcrypt**; sessions use **JWT**
- OTPs are **hashed**, expire in 10 minutes, allow limited attempts and have a resend cooldown
- Every query is scoped to the logged-in user, so users can never read each other's data
- **Rate limiting** on auth, AI, PDF and upload routes; **Helmet** and CORS configured
- User-supplied text is **HTML-escaped** before it is rendered into PDFs; links are validated
- Uploads are limited by size and type, and file **signatures** are checked, not just file names
- The LLM API key and all other secrets stay on the server

---

## 🗺 Roadmap

- [ ] Voice answers for the mock interview (speech-to-text)
- [ ] More resume templates and section reordering
- [ ] Cover letter generator
- [ ] Deployment guide (Render + Vercel + Atlas)
- [ ] Automated tests

---

## 👤 Author

**Aditya Patil**



If you found this project useful, consider giving it a ⭐

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
