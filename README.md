# Smart PG & Student Living Management System

A production-grade, real-time, multi-tenant SaaS web application built with the MERN stack (React, Node, Express, MongoDB).

## Modules Set up (Phase 1)
- **Role-Based Access Control (RBAC):** Supports 5 user roles (Super Admin, PG Owner, Warden, Student, Staff).
- **Multi-Tenant Property Setup:** Scopes data elements properly with `pgId`/`propertyId` indexes.
- **Design System:** Custom theme with modern typography, smooth gradients, and premium colors (deep indigo primary, amber CTA, warm violet accents).

## Getting Started

### Local Setup

1. **Backend setup:**
   - Go to `backend/`
   - Copy `.env.example` to `.env` and fill the variables
   - Run `npm install`
   - Start the server using `npm run dev`

2. **Frontend setup:**
   - Go to `frontend/`
   - Run `npm install`
   - Start the Vite app using `npm run dev`

### Docker setup
Run at root level:
```bash
docker-compose up --build
```
