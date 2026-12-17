# 📚 Digital Library

A full-stack library management web app with a dark UI.

**Live demo:** https://digital-library-ten-xi.vercel.app
(The first load can take about 50 seconds while the free server wakes up.)

## Features
- **Readers:** register, log in, search books, borrow for 14 days, return books and set a borrow limit
- **Admin:** add and delete books, and view all borrow records
- **Security:** JWT authentication and role-based access

## Tech Stack
React (Vite), Axios, Node.js, Express, MongoDB Atlas

## Run Locally
1. Backend: create `backend/.env` with `MONGO_URI` and `JWT_SECRET`, then run:
   ```
   cd backend
   npm install
   npm run dev
   ```
2. Frontend (in a second terminal):
   ```
   cd library-ui
   npm install
   npm run dev
   ```
