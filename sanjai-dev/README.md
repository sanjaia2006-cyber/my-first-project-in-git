# Selavu - Expense Tracker

A simple web app to record daily expenses, see the total, and view spending by category.

## Tech used
- **Python (Flask)** - backend and REST API
- **HTML** - page structure (Jinja template)
- **CSS** - responsive layout
- **JavaScript** - talks to the API without reloading the page
- **JSON file** - stores the data

## Features
- Add an expense with title, amount, category and date
- Delete an expense
- Total spent and category-wise bars
- Input validation on the server

## Run it on your computer
```bash
git clone https://github.com/sanjaia2006-cyber/sanjai-dev.git
cd sanjai-dev
pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000 in your browser.

## Folder structure
```
sanjai-dev/
├── app.py              # Flask server + API
├── requirements.txt
├── templates/index.html
├── static/style.css
├── static/script.js
└── data/               # expenses.json is created here
```

## Ideas to extend
- Monthly filter
- Edit an expense
- Export to CSV
- Switch from JSON to SQLite (SQL practice)
