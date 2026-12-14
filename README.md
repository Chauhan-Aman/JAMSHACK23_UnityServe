# UnityServe

UnityServe is a campus-first peer-to-peer marketplace where college students can buy, sell, rent, donate, and request everyday essentials—such as textbooks, calculators, electronics, lab gear, and dorm items—directly within their student community with zero platform fees.

## Overview

- **Four Exchange Modes**: Browse or post items to **Buy/Sell**, **Rent** for a semester, **Donate** for free, or post a **Request** when you need something on campus.
- **Open Discovery & Smart Filtering**: Anyone can explore the marketplace without signing in first, then filter listings by category, campus/college, price sort, availability, or keyword search.
- **Simple Listing Creation**: Signed-in students can post items in seconds with pre-filled campus profile info, drag-and-drop photo uploads, a live card preview, and a full listing preview before publishing.
- **Listing Management**: Sellers can update prices or details anytime, mark items as completed once handed off, reopen listings, or remove posts from their dashboard.
- **Direct Peer Handoff**: Reach fellow students directly via WhatsApp, email, or Instagram and coordinate safe on-campus pickups using the built-in meetup safety checklist.

## Tech Stack

- **Frontend**: React, React Router, Bootstrap
- **Backend**: Node.js, Express, JWT Authentication
- **Database**: MongoDB

## Prerequisites

- **Node.js** `>= 22`
- **Docker Desktop** (or a local / MongoDB Atlas instance)

## Quick Start

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` in the project root and adjust if needed:
   ```env
   REACT_APP_MONGO_URL=mongodb://127.0.0.1:27017/unityserve
   REACT_APP_PORT=8000
   REACT_APP_JWT_SECRET=replace-with-a-secure-random-secret
   ```

3. **Start MongoDB**
   ```bash
   npm run db:up
   ```

4. **Load sample campus listings** *(optional)*
   ```bash
   npm run seed
   ```
   Creates sample listings across multiple campuses (`DTU`, `IIT Delhi`, `NSUT`) and demo accounts (password: `demo12345`, e.g., `demo.student@dtu.ac.in`).

5. **Start the application**
   ```bash
   npm run both
   ```
   - **Web App**: `http://localhost:3000` *(or set `PORT=3001` if port `3000` is already in use)*
   - **API Server**: `http://localhost:8000`

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run install:all` | Install frontend and backend dependencies |
| `npm run db:up` | Start local MongoDB container |
| `npm run db:down` | Stop local MongoDB container |
| `npm run seed` | Populate sample campus listings and demo accounts |
| `npm run both` | Start frontend and backend together for local development |
| `npm start` | Start the React frontend only |
| `npm run build` | Create a production frontend build |
| `npm test` | Run frontend tests |
| `npm run test:backend` | Run backend tests |
