from fastapi import APIRouter, Depends, Query
from typing import Optional
from datetime import date
from collections import defaultdict
from database import get_conn
from auth_utils import get_current_user

router = APIRouter()


def _prev_month(month: str) -> str:
    """'2026-07' -> '2026-06', '2026-01' -> '2025-12'"""
    year, mon = map(int, month.split("-"))
    if mon == 1:
        return f"{year - 1}-12"
    return f"{year}-{mon - 1:02d}"


def _total_for_month(cur, user_id: str, month: str) -> float:
    cur.execute(
        """select coalesce(sum(amount), 0) as total from public.expenses
           where user_id = %s and to_char(expense_date, 'YYYY-MM') = %s""",
        (user_id, month),
    )
    return float(cur.fetchone()["total"])


@router.get("/summary")
def summary(
    month: Optional[str] = Query(None, description="YYYY-MM, default = current month"),
    user_id: str = Depends(get_current_user),
    conn=Depends(get_conn),
):
    if not month:
        today = date.today()
        month = f"{today.year:04d}-{today.month:02d}"

    cur = conn.cursor()

    # Category breakdown for this month
    cur.execute(
        """select e.amount, c.name as category_name, c.color as category_color
           from public.expenses e
           left join public.categories c on c.id = e.category_id
           where e.user_id = %s and to_char(e.expense_date, 'YYYY-MM') = %s""",
        (user_id, month),
    )
    rows = cur.fetchall()

    total = sum(float(r["amount"]) for r in rows)
    count = len(rows)
    avg = total / count if count else 0

    by_category = defaultdict(float)
    colors = {}
    for r in rows:
        name = r["category_name"] or "Uncategorized"
        by_category[name] += float(r["amount"])
        colors[name] = r["category_color"] or "#64748b"

    breakdown = sorted(
        [{"category": k, "total": v, "color": colors.get(k, "#64748b")} for k, v in by_category.items()],
        key=lambda x: -x["total"],
    )
    top_category = breakdown[0]["category"] if breakdown else None

    # Monthly budget ("total amount of the month") set by the user
    cur.execute(
        "select amount from public.monthly_budgets where user_id = %s and month = %s",
        (user_id, f"{month}-01"),
    )
    budget_row = cur.fetchone()
    budget = float(budget_row["amount"]) if budget_row else 0.0

    remaining = round(budget - total, 2)
    # Profit = money left over after spending; Loss = spent more than the budgeted amount
    status = "profit" if remaining >= 0 else "loss"

    # Comparison vs previous month's total spend
    prev_month = _prev_month(month)
    prev_total = _total_for_month(cur, user_id, prev_month)
    if prev_total > 0:
        change_pct = round(((total - prev_total) / prev_total) * 100, 1)
    elif total > 0:
        change_pct = 100.0
    else:
        change_pct = 0.0
    trend = "up" if total > prev_total else ("down" if total < prev_total else "same")

    return {
        "month": month,
        "total": round(total, 2),
        "transaction_count": count,
        "average_transaction": round(avg, 2),
        "top_category": top_category,
        "breakdown": breakdown,
        "budget": budget,
        "remaining": remaining,
        "status": status,
        "previous_month": prev_month,
        "previous_month_total": round(prev_total, 2),
        "change_amount": round(total - prev_total, 2),
        "change_percent": change_pct,
        "trend": trend,
    }


@router.get("/trend")
def trend(months: int = 6, user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute(
        """select to_char(expense_date, 'YYYY-MM') as month, sum(amount) as total
           from public.expenses
           where user_id = %s
           group by 1
           order by 1 desc
           limit %s""",
        (user_id, months),
    )
    rows = cur.fetchall()
    return [{"month": r["month"], "total": round(float(r["total"]), 2)} for r in reversed(rows)]
