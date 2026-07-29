# IronGym — React + Node/Express (converted from PHP/MySQL)

Full rewrite of the original IronGym PHP app into a modern stack, same features and data model,
same brand (black + acid-green, Bebas Neue / Outfit), now with animated, componentized React pages.

```
irongym/
├── backend/     Express REST API (Node.js, MySQL via mysql2, JWT auth)
└── frontend/    React 18 + Vite + Tailwind + Framer Motion
```

## What changed vs. the PHP version
- Every `.php` page is now a React route/component with Framer Motion transitions,
  hover states, animated counters, skeleton/loading states and toast notifications
  instead of full-page reloads + session flash messages.
- PHP sessions → JWT (httpOnly cookie + bearer fallback for the SPA).
- Server-rendered forms → controlled React forms with inline validation.
- All business rules (role permissions, capacity checks, subscription renewal logic,
  card-payment simulation, subadmin management) were ported 1:1 into Express routes.
- The MySQL schema (`backend/database.sql`) is unchanged — point it at your existing
  `irongym` database and everything (including your current members/courses/history) still works.

## 1. Database
Import the schema (same as before):
```bash
mysql -u root -p < backend/database.sql
```
Default admin login: `admin@gymmro.com` / `password`

## 2. Backend
```bash
cd backend
cp .env.example .env      # edit DB credentials / JWT secret
npm install
npm run dev                # http://localhost:4000
```

## 3. Frontend
```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```
The Vite dev server proxies `/api` and `/uploads` to `http://localhost:4000` (see `vite.config.js`),
so just open http://localhost:5173.

## 4. Production build
```bash
cd frontend && npm run build   # outputs frontend/dist
cd backend  && npm start       # serve the API (put dist behind nginx or express.static)
```

## Uploaded files
Equipment photos and profile pictures are stored on disk in `backend/uploads/` and served at
`/uploads/<filename>`, matching the old `uploads/<file>` PHP paths. Your existing uploaded files
folder can be copied straight into `backend/uploads/`.

## Creating a sub-admin from the CLI
There's no CLI script anymore — use the in-app "Sous-admins" page (owner-admin only) at `/subadmins`.
