from pydantic import BaseModel, Field
from typing import Optional
from datetime import date


class ExpenseCreate(BaseModel):
    title: str
    amount: float = Field(gt=0)
    category_id: Optional[str] = None
    expense_date: Optional[date] = None
    payment_method: str = "cash"
    note: Optional[str] = None
    currency: str = "PKR"


class ExpenseUpdate(BaseModel):
    title: Optional[str] = None
    amount: Optional[float] = Field(default=None, gt=0)
    category_id: Optional[str] = None
    expense_date: Optional[date] = None
    payment_method: Optional[str] = None
    note: Optional[str] = None


class CategoryCreate(BaseModel):
    name: str
    color: str = "#8b5cf6"
    icon: str = "tag"


class SignupRequest(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class BudgetSet(BaseModel):
    month: str  # "YYYY-MM"
    amount: float = Field(ge=0)
