#!/usr/bin/env python3
"""
FinLedge CLI — Track and analyze your daily expenses from the terminal.
Connects directly to your Neon Postgres database, so every entry
you add here shows up instantly on the FinLedge web dashboard too.

Usage:
    python finledge_cli.py
"""

import os
import sys
import csv
import getpass
from datetime import datetime, date
from decimal import Decimal, InvalidOperation

import psycopg2
import psycopg2.extras
import bcrypt
from dotenv import load_dotenv
from tabulate import tabulate

load_dotenv()

DB_URL = os.getenv("NEON_DATABASE_URL")


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8")[:72], bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8")[:72], password_hash.encode("utf-8"))

BANNER = r"""
 _____ _       _              _
|  ___(_)     | |            | |
| |_   _ _ __ | |     ___  __| | __ _  ___
|  _| | | '_ \| |    / _ \/ _` |/ _` |/ _ \
| |   | | | | | |___|  __/ (_| | (_| |  __/
\_|   |_|_| |_|_____/\___|\__,_|\__, |\___|
                                  __/ |
   Track it. Understand it.     |___/  Own it.
       (running on Neon Postgres)
"""


def get_conn():
    if not DB_URL:
        sys.exit(
            "ERROR: NEON_DATABASE_URL is not set. Copy .env.example to .env "
            "and paste your Neon connection string."
        )
    return psycopg2.connect(DB_URL, cursor_factory=psycopg2.extras.RealDictCursor)


def login_or_signup(cur, conn):
    """Since Neon has no built-in auth, the CLI logs in / signs up against
    the same public.users table the FastAPI backend uses, so your CLI
    account and web account are one and the same."""
    print("\n--- FinLedge Login ---")
    email = input("Email: ").strip().lower()
    cur.execute("select id, password_hash, full_name from public.users where email = %s", (email,))
    user = cur.fetchone()

    if user:
        password = getpass.getpass("Password: ")
        if not verify_password(password, user["password_hash"]):
            sys.exit("Incorrect password.")
        print(f"\n✔ Welcome back, {user['full_name'] or email}!")
        return str(user["id"])
    else:
        print(f"No account found for {email}. Let's create one.")
        full_name = input("Full name: ").strip()
        password = getpass.getpass("Choose a password: ")
        password_hash = hash_password(password)
        cur.execute(
            """insert into public.users (email, password_hash, full_name)
               values (%s,%s,%s) returning id""",
            (email, password_hash, full_name),
        )
        new_id = cur.fetchone()["id"]
        conn.commit()
        print(f"\n✔ Account created! Default categories were added for you.")
        return str(new_id)


def list_categories(cur, user_id):
    cur.execute(
        "select id, name, color from public.categories where user_id = %s order by name",
        (user_id,),
    )
    return cur.fetchall()


def add_expense(cur, conn, user_id):
    print("\n--- Add New Expense ---")
    title = input("Title (e.g. 'Lunch with friends'): ").strip()
    if not title:
        print("Title cannot be empty.")
        return

    while True:
        amount_raw = input("Amount: ").strip()
        try:
            amount = Decimal(amount_raw)
            if amount <= 0:
                raise InvalidOperation
            break
        except InvalidOperation:
            print("Enter a valid positive number.")

    categories = list_categories(cur, user_id)
    print("\nCategories:")
    for i, c in enumerate(categories, 1):
        print(f"  {i}. {c['name']}")
    while True:
        choice = input(f"Choose category [1-{len(categories)}]: ").strip()
        if choice.isdigit() and 1 <= int(choice) <= len(categories):
            category_id = categories[int(choice) - 1]["id"]
            break
        print("Invalid choice.")

    date_raw = input("Date (YYYY-MM-DD, blank = today): ").strip()
    expense_date = date.today()
    if date_raw:
        try:
            expense_date = datetime.strptime(date_raw, "%Y-%m-%d").date()
        except ValueError:
            print("Invalid date format, using today instead.")

    payment_method = input("Payment method (cash/card/bank/other) [cash]: ").strip() or "cash"
    note = input("Note (optional): ").strip() or None

    cur.execute(
        """insert into public.expenses
           (user_id, category_id, title, amount, expense_date, payment_method, note)
           values (%s,%s,%s,%s,%s,%s,%s)""",
        (user_id, category_id, title, amount, expense_date, payment_method, note),
    )
    conn.commit()
    print(f"\n✔ Added: {title} — {amount} on {expense_date}")


def view_expenses(cur, user_id):
    cur.execute(
        """select e.expense_date, e.title, c.name as category, e.amount,
                  e.payment_method
           from public.expenses e
           left join public.categories c on c.id = e.category_id
           where e.user_id = %s
           order by e.expense_date desc, e.created_at desc
           limit 50""",
        (user_id,),
    )
    rows = cur.fetchall()
    if not rows:
        print("\nNo expenses recorded yet.")
        return
    table = [[r["expense_date"], r["title"], r["category"], f"{r['amount']:.2f}", r["payment_method"]] for r in rows]
    print("\n" + tabulate(table, headers=["Date", "Title", "Category", "Amount", "Payment"], tablefmt="fancy_grid"))


def monthly_report(cur, user_id):
    month_raw = input("Month to report (YYYY-MM, blank = current): ").strip()
    if month_raw:
        try:
            year, month = map(int, month_raw.split("-"))
        except ValueError:
            print("Invalid format.")
            return
    else:
        today = date.today()
        year, month = today.year, today.month

    cur.execute(
        """select c.name as category, count(*) as tx, sum(e.amount) as total
           from public.expenses e
           left join public.categories c on c.id = e.category_id
           where e.user_id = %s
             and extract(year from e.expense_date) = %s
             and extract(month from e.expense_date) = %s
           group by c.name
           order by total desc""",
        (user_id, year, month),
    )
    rows = cur.fetchall()
    if not rows:
        print(f"\nNo expenses found for {year}-{month:02d}.")
        return

    grand_total = sum(r["total"] for r in rows)
    table = [[r["category"], r["tx"], f"{r['total']:.2f}", f"{(r['total']/grand_total*100):.1f}%"] for r in rows]
    print(f"\n=== Monthly Report: {year}-{month:02d} ===")
    print(tabulate(table, headers=["Category", "Transactions", "Total", "% of Spend"], tablefmt="fancy_grid"))
    print(f"\nGRAND TOTAL: {grand_total:.2f}")


def export_csv(cur, user_id):
    cur.execute(
        """select e.expense_date, e.title, c.name as category, e.amount,
                  e.currency, e.payment_method, e.note
           from public.expenses e
           left join public.categories c on c.id = e.category_id
           where e.user_id = %s
           order by e.expense_date desc""",
        (user_id,),
    )
    rows = cur.fetchall()
    if not rows:
        print("\nNothing to export.")
        return
    filename = f"finledge_export_{date.today().isoformat()}.csv"
    with open(filename, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
    print(f"\n✔ Exported {len(rows)} rows to {filename}")


def manage_categories(cur, conn, user_id):
    while True:
        categories = list_categories(cur, user_id)
        print("\n--- Your Categories ---")
        for c in categories:
            print(f"  • {c['name']}")
        print("\n1. Add category   2. Delete category   3. Back")
        choice = input("Choose: ").strip()
        if choice == "1":
            name = input("New category name: ").strip()
            if name:
                try:
                    cur.execute(
                        "insert into public.categories (user_id, name) values (%s, %s)",
                        (user_id, name),
                    )
                    conn.commit()
                    print(f"✔ Added category '{name}'")
                except psycopg2.errors.UniqueViolation:
                    conn.rollback()
                    print("That category already exists.")
        elif choice == "2":
            name = input("Category name to delete: ").strip()
            cur.execute(
                "delete from public.categories where user_id=%s and name=%s",
                (user_id, name),
            )
            conn.commit()
            print(f"✔ Deleted '{name}' (if it existed)")
        else:
            return


def main():
    print(BANNER)
    conn = get_conn()
    cur = conn.cursor()

    user_id = login_or_signup(cur, conn)

    while True:
        print("\n===== FinLedge CLI =====")
        print("1. Add expense")
        print("2. View recent expenses")
        print("3. Monthly report")
        print("4. Manage categories")
        print("5. Export to CSV")
        print("6. Exit")
        choice = input("Choose an option: ").strip()

        if choice == "1":
            add_expense(cur, conn, user_id)
        elif choice == "2":
            view_expenses(cur, user_id)
        elif choice == "3":
            monthly_report(cur, user_id)
        elif choice == "4":
            manage_categories(cur, conn, user_id)
        elif choice == "5":
            export_csv(cur, user_id)
        elif choice == "6":
            print("Goodbye! Keep tracking. 👋")
            break
        else:
            print("Invalid option.")

    cur.close()
    conn.close()


if __name__ == "__main__":
    main()
