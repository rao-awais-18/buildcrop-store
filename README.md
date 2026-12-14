# Hafiz-BuildCrop — Full-Stack MERN E-Commerce Platform

A production-ready dual-division e-commerce storefront and operations portal for **Building & Structural Materials** and **Crop Protection & Fertilizers**, engineered with the MERN stack and **Upstash Cloud Redis** caching.

## Key Features
- **High-Speed Redis Cache-Aside Layer:** Caches product catalogs (`300s` TTL) and categories (`600s` TTL) in Upstash Cloud Redis over TLS (`rediss://`), exposing `X-Cache` (`HIT`/`MISS`) and `X-Response-Time` headers with graceful MongoDB fallback.
- **Automatic Post-Mutation Cache Invalidation:** Uses non-blocking `SCAN` streams (`invalidateCache`) on `POST`, `PATCH`, and `DELETE` admin actions so stale prices or stock levels are never served.
- **Role-Based Access Control (RBAC):** JWT authentication separating `admin`, `staff`, and `customer` privileges across order fulfillment, inventory CRUD, promo coupons, user management, and review moderation.
- **Modern Storefront UX:** Server-side 16-item pagination, live search and sorting, multi-image product gallery, wishlist, selective cart checkout, and direct Buy Now flow.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, JWT
- **Database & Cache:** MongoDB Atlas, Upstash Cloud Redis (`ioredis`)

## Local Setup
1. Clone the repository and install dependencies in both `backend` and `frontend` (`npm install`).
2. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`, then fill in your credentials.
3. Run `npm run dev` inside `backend` and `frontend`.