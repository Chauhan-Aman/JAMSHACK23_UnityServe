# UnityServe

Campus-centric marketplace for students to buy, sell, rent, donate, and request essentials within their college community.

## Key Features

- **Open Campus Discovery**: Guests and signed-in students can browse `/marketplace/all` or filter by category (`Buy`, `Rent`, `Donate`, `Request`), campus/college (`CustomSelect` + `My Campus` quick filter), `Active only` availability, price/date sorting, and debounced search.
- **Guided Listing Creation (`/marketplace/sell`)**: Auto-fills seller details (`Owner_Name`, `College`, `Email`) from the signed-in profile, defaults `Amount` to `0` for `DONATE`/`REQUEST`, provides a drag-and-drop image uploader (`PNG`, `JPG`, `WEBP`, up to `5 MB`), and shows a live card preview with a **`Preview Details`** modal.
- **Listing Lifecycle Management (`/myproducts`)**: View summary stats (`Total Listings`, `Available`, `Completed`), toggle listings between `AVAILABLE` and `COMPLETED` (`Mark Completed` / `Reopen`), edit details via `UpdateModal`, or delete listings.
- **Product Details (`/product/:productName`)**: Supports direct links/page refreshes, shows pickup `Address`, copyable phone/email controls, WhatsApp and Email contact CTAs, and a Campus Meetup Safety checklist.
- **Unified Design System**: Built on `src/styles/design-system.css` with custom accessible dropdowns (`CustomSelect`), inline SVG icons (`Icons.jsx`), floating toast notifications, and reactive `AuthState`/`ProductState`.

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

4. **Seed sample campus listings** (optional, idempotent):
   ```bash
   npm run seed
   ```
   Inserts 11 dummy listings across `DTU`, `IIT Delhi`, and `NSUT` (`SELL`, `RENT`, `DONATE`, `REQUEST`) along with 3 demo accounts (password `demo12345`), e.g.:
   - `demo.student@dtu.ac.in` (`DTU`)
   - `rohan.mehta@iitd.ac.in` (`IIT Delhi`)
   - `ananya.verma@nsut.ac.in` (`NSUT`)

5. **Run frontend and backend together**:
   ```bash
   npm run both
   ```
   - Frontend: `http://localhost:3000` (override with `PORT=3001` if port `3000` is in use)
   - Backend API: `http://localhost:8000` (health check at `GET /api/health`)

## API Overview

| Method & Endpoint | Auth | Description |
| :--- | :--- | :--- |
| `GET /api/health` | Public | Server & MongoDB connection status |
| `POST /api/auth/createuser` | Public | Register user and return JWT + sanitized profile |
| `POST /api/auth/login` | Public | Authenticate user and return JWT + sanitized profile |
| `POST /api/auth/getuser` | `auth-token` | Fetch logged-in user profile |
| `GET /api/product/fetchallproducts` | Public | List products (optional `category`, `college`, `search`, `status`, `sort`) |
| `GET /api/product/fetchuserproducts` | `auth-token` | List products owned by the logged-in user |
| `POST /api/product/addproduct` | `auth-token` | Create a new product listing |
| `GET /api/product/search` | `auth-token` | Case-insensitive regex search by `product` query |
| `PUT /api/product/updateproduct/:id` | `auth-token` | Update `Product_Name`, `Description`, `Options`, `Amount`, or `status` |
| `DELETE /api/product/deleteproduct/:id` | `auth-token` | Delete a listing owned by the logged-in user |

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run install:all` | Install root frontend and `backend/` dependencies |
| `npm run db:up` | Start local `mongo:7` Docker container on port `27017` |
| `npm run db:down` | Stop local MongoDB container |
| `npm run seed` | Seed idempotent demo users and 11 sample campus products |
| `npm run both` | Run React dev server and Express `nodemon` server concurrently |
| `npm start` | Run React frontend dev server only |
| `npm run build` | Build production React bundle into `build/` |
| `npm test` | Run React Testing Library unit tests |
| `npm run test:backend` | Run backend API integration tests against MongoDB |
| `npm --prefix backend start` | Run backend server with `nodemon` |
