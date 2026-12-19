"""Selavu - a simple expense tracker built with Flask (Python) + HTML, CSS, JavaScript."""
import json
import uuid
from datetime import date, datetime
from pathlib import Path

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

DATA_FILE = Path(__file__).parent / "data" / "expenses.json"
CATEGORIES = ["Food", "Travel", "Study", "Shopping", "Bills", "Other"]


def load_expenses():
    """Read all expenses from the JSON file."""
    if not DATA_FILE.exists():
        return []
    try:
        return json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return []


def save_expenses(expenses):
    """Write all expenses to the JSON file."""
    DATA_FILE.parent.mkdir(exist_ok=True)
    DATA_FILE.write_text(
        json.dumps(expenses, ensure_ascii=False, indent=2), encoding="utf-8"
    )


@app.route("/")
def index():
    return render_template("index.html", categories=CATEGORIES, today=date.today().isoformat())


@app.get("/api/expenses")
def list_expenses():
    expenses = sorted(load_expenses(), key=lambda e: (e["date"], e["id"]), reverse=True)
    return jsonify(expenses)


@app.post("/api/expenses")
def add_expense():
    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = data.get("category")
    try:
        amount = round(float(data.get("amount")), 2)
    except (TypeError, ValueError):
        return jsonify(error="Enter the amount as a number."), 400
    try:
        spent_on = datetime.strptime(str(data.get("date")), "%Y-%m-%d").date().isoformat()
    except ValueError:
        return jsonify(error="Pick a valid date."), 400

    if not title or len(title) > 60:
        return jsonify(error="Title is required (60 characters max)."), 400
    if amount <= 0:
        return jsonify(error="Amount must be more than 0."), 400
    if category not in CATEGORIES:
        return jsonify(error="Choose a category from the list."), 400

    expense = {
        "id": uuid.uuid4().hex[:8],
        "title": title,
        "amount": amount,
        "category": category,
        "date": spent_on,
    }
    expenses = load_expenses()
    expenses.append(expense)
    save_expenses(expenses)
    return jsonify(expense), 201


@app.delete("/api/expenses/<expense_id>")
def delete_expense(expense_id):
    expenses = load_expenses()
    remaining = [e for e in expenses if e["id"] != expense_id]
    if len(remaining) == len(expenses):
        return jsonify(error="Expense not found."), 404
    save_expenses(remaining)
    return "", 204


if __name__ == "__main__":
    app.run(debug=True)
