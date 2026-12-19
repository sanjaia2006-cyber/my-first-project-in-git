const API = "/api/expenses";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const form = document.getElementById("expense-form");
const errorBox = document.getElementById("error");
const listEl = document.getElementById("list");
const emptyEl = document.getElementById("empty");
const totalEl = document.getElementById("total");
const breakdownEl = document.getElementById("breakdown");

async function loadExpenses() {
  const res = await fetch(API);
  const expenses = await res.json();
  render(expenses);
}

function render(expenses) {
  // Total
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  totalEl.textContent = money.format(total);

  // Per-category breakdown
  const byCategory = {};
  expenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });
  breakdownEl.replaceChildren();
  Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .forEach(([name, amount]) => {
      const li = document.createElement("li");

      const meta = document.createElement("div");
      meta.className = "meta";
      const label = document.createElement("span");
      label.textContent = name;
      const amt = document.createElement("span");
      amt.className = "amt";
      amt.textContent = money.format(amount);
      meta.append(label, amt);

      const bar = document.createElement("div");
      bar.className = "bar";
      const fill = document.createElement("span");
      fill.style.width = `${(amount / total) * 100}%`;
      bar.append(fill);

      li.append(meta, bar);
      breakdownEl.append(li);
    });

  // History list
  listEl.replaceChildren();
  emptyEl.hidden = expenses.length > 0;
  expenses.forEach((e) => {
    const li = document.createElement("li");

    const info = document.createElement("div");
    const name = document.createElement("div");
    name.className = "name";
    name.textContent = e.title;
    const sub = document.createElement("div");
    sub.className = "sub";
    sub.textContent = `${e.category} on ${e.date}`;
    info.append(name, sub);

    const amount = document.createElement("div");
    amount.className = "money";
    amount.textContent = money.format(e.amount);

    const del = document.createElement("button");
    del.className = "del";
    del.type = "button";
    del.textContent = "Delete";
    del.setAttribute("aria-label", `Delete ${e.title}`);
    del.addEventListener("click", () => deleteExpense(e.id));

    li.append(info, amount, del);
    listEl.append(li);
  });
}

async function deleteExpense(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadExpenses();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.textContent = "";

  const payload = {
    title: document.getElementById("title").value,
    amount: document.getElementById("amount").value,
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json();
    errorBox.textContent = data.error || "Something went wrong. Try again.";
    return;
  }

  document.getElementById("title").value = "";
  document.getElementById("amount").value = "";
  document.getElementById("title").focus();
  loadExpenses();
});

loadExpenses();
