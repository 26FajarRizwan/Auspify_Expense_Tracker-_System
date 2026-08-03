"""
FinLedge Backend — FastAPI service that sits between the Next.js frontend
and Neon Postgres. Handles its own JWT auth (signup/login), expense CRUD,
and report generation.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from routers import expenses, categories, reports, auth, budget

load_dotenv()

app = FastAPI(
    title="FinLedge API",
    description="Backend API for the FinLedge expense tracker.",
    version="1.0.0",
)

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(expenses.router, prefix="/api/expenses", tags=["expenses"])
app.include_router(categories.router, prefix="/api/categories", tags=["categories"])
app.include_router(reports.router, prefix="/api/reports", tags=["reports"])
app.include_router(budget.router, prefix="/api/budget", tags=["budget"])


@app.get("/")
def root():
    return {"status": "ok", "service": "FinLedge API"}


@app.get("/api/health")
def health():
    return {"status": "healthy"}
