# MAISON — Luxury Fashion Designer Portfolio & E-Commerce Platform

Complete MERN stack fashion house storefront, bespoke couture appointment scheduler, and protected atelier administration dashboard.

## Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Framer Motion, React Hot Toast, Context API
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, Cloudinary (with local `/uploads` fallback), Razorpay (test mode + built-in simulation fallback)

## Quick Start

1. **Ensure MongoDB is running** (e.g., `mongodb://127.0.0.1:27017/maison`) and configure `server/.env` (see `server/.env.example`).
2. **Seed the database** with all 7 fashion categories, 13 luxury products, sample orders, appointments, coupons (`MAISON10`, `ATELIER5000`), and demo accounts:
   ```bash
   npm run seed
   ```
3. **Start the backend API** (port `5000`):
   ```bash
   npm run dev:server
   ```
4. **Start the React storefront** (port `5173`):
   ```bash
   npm run dev:client
   ```

## Demo Accounts
- **Admin Atelier:** `admin@maison.com` / `Password123!`
- **Customer Client:** `client@maison.com` / `Password123!`
