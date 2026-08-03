from fastapi import APIRouter, Depends, HTTPException
from database import get_conn
from models import SignupRequest, LoginRequest
from auth_utils import hash_password, verify_password, create_access_token

router = APIRouter()


@router.post("/signup")
def signup(payload: SignupRequest, conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute("select id from public.users where email = %s", (payload.email,))
    if cur.fetchone():
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    password_hash = hash_password(payload.password)
    cur.execute(
        """insert into public.users (email, password_hash, full_name)
           values (%s, %s, %s) returning id, email, full_name""",
        (payload.email, password_hash, payload.full_name),
    )
    user = cur.fetchone()
    # trg_create_default_categories fires automatically on this insert

    token = create_access_token(str(user["id"]), user["email"])
    return {
        "access_token": token,
        "user": {"id": user["id"], "email": user["email"], "full_name": user["full_name"]},
    }


@router.post("/login")
def login(payload: LoginRequest, conn=Depends(get_conn)):
    cur = conn.cursor()
    cur.execute(
        "select id, email, full_name, password_hash from public.users where email = %s",
        (payload.email,),
    )
    user = cur.fetchone()
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(str(user["id"]), user["email"])
    return {
        "access_token": token,
        "user": {"id": user["id"], "email": user["email"], "full_name": user["full_name"]},
    }
