# AI Resume Builder and Analyzer

A full-stack application for creating and managing resumes, analyzing resume content, matching resumes to job descriptions, and practicing interviews.

## Features

- Create, edit, and manage resumes with multiple templates.
- Analyze resumes with AI-powered feedback.
- Compare a resume with a job description.
- Practice interview questions and review evaluations.
- User authentication and account features.
- Upload and manage resume files and profile photos.

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, Axios
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Integrations:** Groq for AI features, Cloudinary for media, SMTP for email

## Prerequisites

- Node.js and npm (use a Node.js release supported by Vite 8).
- A MongoDB connection string.
- Credentials for the integrations used by the features you want to run (Groq, Cloudinary, and optionally SMTP).

## Getting started

1. Clone the repository and open its root directory.
2. Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies in a second terminal:

   ```bash
   cd frontend
   npm install
   ```

4. Create `backend/.env` and set the backend variables described below.
5. Start the backend and frontend in separate terminals, from the repository root:

   ```bash
   npm run dev:backend
   ```

   ```bash
   npm run dev:frontend
   ```

   The backend defaults to `http://localhost:5000`; Vite prints the frontend URL when it starts. The API health check is available at `http://localhost:5000/api/health`.

## Configuration

Create `backend/.env` locally. Do not commit this file or put real credentials in the README.

```dotenv
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GROQ_API_KEY=your_groq_api_key
```

Optional backend settings:

```dotenv
JWT_EXPIRES_IN=7d
GROQ_MODEL=llama-3.3-70b-versatile
DNS_SERVERS=
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
EMAIL_FROM=your_sender_address
```

Email settings are only needed for email delivery. `EMAIL_FROM` can be omitted when using Gmail. `DNS_SERVERS` accepts a comma-separated list and is only needed for custom DNS configuration.

The frontend defaults to the local backend API. To use a different backend, create `frontend/.env` and set:

```dotenv
VITE_API_URL=https://your-backend-host/api
```

Only expose public configuration through `VITE_` variables; values used by Vite are included in the frontend bundle.

## Available commands

Run these commands from the repository root unless noted:

| Command | Description |
| --- | --- |
| `npm run dev:backend` | Start the backend with nodemon |
| `npm run dev:frontend` | Start the Vite development server |
| `npm start` | Start the backend without nodemon |

Frontend commands (run from `frontend/`):

| Command | Description |
| --- | --- |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

## Project structure

```text
backend/
  src/
    config/       Database and service configuration
    controllers/  Request handlers
    middleware/   Authentication, validation, and error handling
    models/       Mongoose models
    routes/       API routes
    services/     AI, parsing, email, and other application services
frontend/
  src/
    api/          API clients
    components/   Reusable UI components
    context/      Application state
    pages/        Application pages
    routes/       Route guards
```

## Security

The frontend and backend `.gitignore` files exclude local `.env` files, dependencies, and generated files. Keep API keys, database URLs, email credentials, and JWT secrets in local environment files or your deployment platform's secret manager. If a secret has been committed or shared, rotate it.
