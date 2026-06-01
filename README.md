# QuickCrave - Full Stack Bakery Shop

## Project Structure
- `backend/`: Express.js + Mongoose API
- `frontend/`: Angular (Standalone Components)

## Prerequisites
- Node.js
- MongoDB (Running locally or Atlas URI)

## Setup Steps

### 1. Database Configuration
Update `backend/src/config/env.js` with your MongoDB URI if different from localhost.

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```
Server runs on port 3000.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
App runs on `http://localhost:4200`.

## Features
- **Public**: View products, details, add to cart.
- **Auth**: Login (JWT), Register.
- **Secure**: Order placement, Admin dashboard (backend routes ready).
- **Admin**: Routes protected by Role Middleware.

## Default Admin
You may need to manually seed an admin user in MongoDB or register and flip the `role` flag to `admin` in the database.
