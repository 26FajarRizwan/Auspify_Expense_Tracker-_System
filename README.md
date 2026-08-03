# FinLedge

**Track it. Understand it. Own it.**

FinLedge is a full-stack expense tracking system built for **Auspify Task 5 (Advanced) — Expense Tracker System**. It records and analyzes daily expenses through three connected pieces that all share one **Neon Postgres** database:

1. A **Python CLI** for quick terminal-based logging
2. A **FastAPI backend** with its own JWT auth, exposing expense/category/budget/report endpoints
3. A **Next.js web dashboard** with a working sidebar (Dashboard, Add Expense, Categories, Reports, Settings), charts, and monthly profit/loss tracking

---

## ✨ Features (Task Requirements)

| Requirement | Where it lives |
|---|---|
| Add expense details | CLI `finledge_cli.py`, web `/dashboard/add` page |
| Categorize expenses | `categories` table + `/dashboard/categories` page |
| Store records in CSV or SQLite | CLI exports to CSV; primary storage is Neon Postgres (SQL) |
| Generate spending summaries | `/api/reports/summary` endpoint + dashboard charts |
| Display monthly reports | `/dashboard/reports` page — budget, profit/loss, month-over-month comparison |

**Budget & Profit/Loss tracking:** Set "how much money I have this month" on the Settings page. Every expense you log is subtracted from it automatically. The dashboard and Reports page show your remaining balance (profit) or overspend (loss), plus how this month compares to last month.

**Skills demonstrated:** CSV & database handling, data processing, file management.

---

## 📁 Project Structure

```
finledge/
├── neon/
│   └── schema.sql          # Run this against your Neon database first (safe to re-run — idempotent)
├── cli/
│   ├── finledge_cli.py     # Terminal app (has its own login/signup)
│   ├── requirements.txt
│   └── .env.example
├── backend/                 # FastAPI service
│   ├── main.py
│   ├── database.py          # Neon connection (fresh connection per request)
│   ├── auth_utils.py        # JWT + password hashing (bcrypt directly)
│   ├── models.py
│   ├── routers/
│   │   ├── auth.py
│   │   ├── expenses.py
│   │   ├── categories.py
│   │   ├── budget.py         # Monthly budget get/set (for profit/loss tracking)
│   │   └── reports.py        # Summary, budget comparison, month-over-month trend
│   ├── requirements.txt
│   └── .env.example
└── frontend/                 # Next.js app (deploy to Vercel)
    ├── app/
    │   ├── page.tsx                     # Landing page
    │   ├── login/page.tsx
    │   ├── dashboard/
    │   │   ├── page.tsx                 # Overview: budget, spend, profit/loss, charts
    │   │   ├── add/page.tsx             # Add Expense page
    │   │   ├── categories/page.tsx      # Manage categories
    │   │   ├── reports/page.tsx         # Full monthly report + comparison
    │   │   └── settings/page.tsx        # Account info + set monthly budget
    │   ├── lib/
    │   │   ├── api.ts                   # JWT auth client (talks to backend)
    │   │   └── useAuthGuard.ts          # Shared "redirect to /login if signed out" hook
    │   └── components/
    ├── package.json
    └── .env.example
```

---

## 🚀 Setup Guide

### 1. Neon (database)

1. Create a free project at [neon.tech](https://neon.tech).
2. Open the **SQL Editor** in the Neon Console → paste the contents of `neon/schema.sql` → Run.
   This creates `users`, `categories`, `expenses`, and `monthly_budgets` tables, plus a trigger that auto-seeds 8 default categories whenever a new user signs up. The script uses `create table if not exists`, so it's safe to re-run against a database you already set up.
3. Copy your **pooled connection string** from **Connection Details** (looks like `postgresql://user:password@ep-xxxxx-pooler.region.aws.neon.tech/dbname?sslmode=require`). You'll use this for both the backend and the CLI.

> Neon has no built-in auth or Row Level Security like Supabase — the FastAPI backend handles password hashing (bcrypt, called directly — not through passlib, which has a known bcrypt 4.1+ compatibility bug) and issues its own JWT tokens, and every query explicitly filters by the logged-in user's id.

### 2. Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
```
Fill in `.env`:
- `NEON_DATABASE_URL` → your Neon connection string
- `JWT_SECRET_KEY` → any long random string (used to sign login tokens)

```bash
uvicorn main:app --reload --port 8000
```

Deploy to **Render**, **Railway**, or **Fly.io** (Vercel doesn't run long-lived Python servers). A `Procfile` is included. Note the live URL for the frontend's `NEXT_PUBLIC_API_URL`.

### 3. Python CLI

```bash
cd cli
pip install -r requirements.txt
cp .env.example .env
# paste your NEON_DATABASE_URL
python finledge_cli.py
```
On first run it'll ask for an email + password — it logs in or creates an account directly against the same `users` table the web app uses, so **the same email/password works on both the CLI and the website.**

### 4. Frontend (Next.js → Vercel)

```bash
cd frontend
npm install
cp .env.example .env.local
# set NEXT_PUBLIC_API_URL to your backend URL (local or deployed)
npm run dev
```

**Deploy to Vercel:**
```bash
npm i -g vercel
vercel
```
Or in the Vercel dashboard: Import Project → set **Root Directory** to `frontend` → add `NEXT_PUBLIC_API_URL` under Environment Variables → Deploy.

---

## 🎨 Design

Purple/violet gradient theme with glassmorphism cards. Fonts: **Space Grotesk** (headings), **Inter** (body), **JetBrains Mono** (code/labels). Fully responsive with subtle entrance and hover animations.

## 🧰 Tech Stack

- **CLI:** Python, psycopg2, passlib, tabulate
- **Backend:** FastAPI, psycopg2, python-jose (JWT), passlib (bcrypt)
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts, Lucide Icons
- **Database:** Neon (serverless Postgres)

## 📄 License

MIT License — see [LICENSE](./LICENSE). Free to use and modify for learning and portfolio purposes.

---

Built by **Fajar Rizwan** ([@26FajarRizwan](https://github.com/26FajarRizwan)) for the Oasis Infobyte Internship Program (Auspify).
