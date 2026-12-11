# UnityServe

Campus-centric marketplace for students to buy, sell, rent, donate, and request products within their college community.

## Tech Stack

- **Frontend**: React 18, React Router v5, Bootstrap 5 (CDN)
- **Backend**: Node.js, Express, Mongoose, JWT authentication, `bcryptjs`, `express-validator`, `helmet`, `express-rate-limit`
- **Database**: MongoDB

## Prerequisites

- Node.js `>= 22` (verified on `v24.19.0`)
- Docker Desktop (or a local/Atlas MongoDB instance)

## Local Setup

1. **Install dependencies** for both frontend and backend:
   ```bash
   npm run install:all
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` in the repository root and set your values:
   ```env
   REACT_APP_MONGO_URL=mongodb://127.0.0.1:27017/unityserve
   REACT_APP_PORT=8000
   REACT_APP_JWT_SECRET=replace-with-a-secure-random-secret
   ```
   Optional frontend override: `REACT_APP_API_URL` (defaults to `http://localhost:8000`).

3. **Start local MongoDB** (via Docker Compose):
   ```bash
   npm run db:up
   ```
   Stop the container later with `npm run db:down`.

4. **Run frontend and backend together**:
   ```bash
   npm run both
   ```
   - Frontend: `http://localhost:3000` (override with `PORT=3001` if port `3000` is in use)
   - Backend API: `http://localhost:8000` (health check at `GET /api/health`)

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run install:all` | Install root frontend and `backend/` dependencies |
| `npm run db:up` | Start local `mongo:7` Docker container on port `27017` |
| `npm run db:down` | Stop local MongoDB container |
| `npm run both` | Run React dev server and Express `nodemon` server concurrently |
| `npm start` | Run React frontend dev server only |
| `npm run build` | Build production React bundle into `build/` |
| `npm test` | Run React Testing Library unit tests |
| `npm run test:backend` | Run backend API integration tests against MongoDB |
| `npm --prefix backend start` | Run backend server with `nodemon` |
