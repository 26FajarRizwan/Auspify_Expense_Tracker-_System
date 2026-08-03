from fastapi import APIRouter, Depends, Query
from typing import Optional
from datetime import date
from database import get_conn
from auth_utils import get_current_user
from models import BudgetSet

router = APIRouter()


@router.get("")
def get_budget(
    month: Optional[str] = Query(None, description="YYYY-MM, default = current month"),
    user_id: str = Depends(get_current_user),
    conn=Depends(get_conn),
):
    if not month:
        today = date.today()
        month = f"{today.year:04d}-{today.month:02d}"

    cur = conn.cursor()
    cur.execute(
        "select amount from public.monthly_budgets where user_id = %s and month = %s",
        (user_id, f"{month}-01"),
    )
    row = cur.fetchone()
    return {"month": month, "amount": float(row["amount"]) if row else 0}


@router.post("")
def set_budget(payload: BudgetSet, user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute(
        """insert into public.monthly_budgets (user_id, month, amount)
           values (%s, %s, %s)
           on conflict (user_id, month) do update set amount = excluded.amount
           returning amount""",
        (user_id, f"{payload.month}-01", payload.amount),
    )
    row = cur.fetchone()
    return {"month": payload.month, "amount": float(row["amount"])}
