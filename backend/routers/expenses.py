from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from database import get_conn
from auth_utils import get_current_user
from models import ExpenseCreate, ExpenseUpdate

router = APIRouter()


@router.get("")
def list_expenses(
    month: Optional[str] = Query(None, description="YYYY-MM"),
    category_id: Optional[str] = None,
    limit: int = 100,
    user_id: str = Depends(get_current_user),
    conn=Depends(get_conn),
):
    cur = conn.cursor()
    sql = """
        select e.*, c.name as category_name, c.color as category_color
        from public.expenses e
        left join public.categories c on c.id = e.category_id
        where e.user_id = %s
    """
    params = [user_id]
    if month:
        sql += " and to_char(e.expense_date, 'YYYY-MM') = %s"
        params.append(month)
    if category_id:
        sql += " and e.category_id = %s"
        params.append(category_id)
    sql += " order by e.expense_date desc, e.created_at desc limit %s"
    params.append(limit)

    cur.execute(sql, params)
    rows = cur.fetchall()
    # shape category as a nested object to match frontend expectations
    result = []
    for r in rows:
        row = dict(r)
        row["categories"] = {"name": row.pop("category_name"), "color": row.pop("category_color")}
        result.append(row)
    return result


@router.post("")
def create_expense(payload: ExpenseCreate, user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute(
        """insert into public.expenses
           (user_id, category_id, title, amount, expense_date, payment_method, note, currency)
           values (%s,%s,%s,%s, coalesce(%s, current_date), %s, %s, %s)
           returning *""",
        (
            user_id,
            payload.category_id,
            payload.title,
            payload.amount,
            payload.expense_date,
            payload.payment_method,
            payload.note,
            payload.currency,
        ),
    )
    return cur.fetchone()


@router.put("/{expense_id}")
def update_expense(expense_id: str, payload: ExpenseUpdate, user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    data = payload.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(status_code=400, detail="No fields to update")

    set_clause = ", ".join(f"{k} = %s" for k in data.keys())
    values = list(data.values()) + [expense_id, user_id]

    cur = conn.cursor()
    cur.execute(
        f"""update public.expenses set {set_clause}
            where id = %s and user_id = %s returning *""",
        values,
    )
    row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Expense not found")
    return row


@router.delete("/{expense_id}")
def delete_expense(expense_id: str, user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute("delete from public.expenses where id = %s and user_id = %s", (expense_id, user_id))
    return {"status": "deleted", "id": expense_id}
