from fastapi import APIRouter, Depends
from database import get_conn
from auth_utils import get_current_user
from models import CategoryCreate

router = APIRouter()


@router.get("")
def list_categories(user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute("select * from public.categories where user_id = %s order by name", (user_id,))
    return cur.fetchall()


@router.post("")
def create_category(payload: CategoryCreate, user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute(
        """insert into public.categories (user_id, name, color, icon)
           values (%s,%s,%s,%s) returning *""",
        (user_id, payload.name, payload.color, payload.icon),
    )
    return cur.fetchone()


@router.delete("/{category_id}")
def delete_category(category_id: str, user_id: str = Depends(get_current_user), conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute("delete from public.categories where id = %s and user_id = %s", (category_id, user_id))
    return {"status": "deleted", "id": category_id}
