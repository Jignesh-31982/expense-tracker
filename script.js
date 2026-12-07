// ---------- 1. Get elements from the page ----------
const form = document.getElementById("expense-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const expenseList = document.getElementById("expense-list");
const totalDisplay = document.getElementById("total");
const summaryList = document.getElementById("summary-list");
const filterCategory = document.getElementById("filter-category");
const filterMonth = document.getElementById("filter-month");
const clearFilters = document.getElementById("clear-filters");
let chart = null; // will hold the chart object
let editId = null; // remembers which expense is being edited

// ---------- 2. Load saved expenses (or start with an empty list) ----------
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// ---------- 3. Save expenses in the browser ----------
function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

// ---------- 4. Get expenses after applying filters ----------
function getFilteredExpenses() {
  return expenses.filter(function (expense) {
    const categoryMatch =
      filterCategory.value === "All" || expense.category === filterCategory.value;
    const monthMatch =
      filterMonth.value === "" || expense.date.startsWith(filterMonth.value);
    return categoryMatch && monthMatch;
  });
}

// ---------- 5. Show expenses on the page ----------
function showExpenses() {
  const filtered = getFilteredExpenses();
  expenseList.innerHTML = "";

  if (filtered.length === 0) {
    expenseList.innerHTML = "<p>No expenses found.</p>";
  }

  filtered.forEach(function (expense) {
    const li = document.createElement("li");
    li.className = "expense-item";

    li.innerHTML = `
      <div>
        <strong>${expense.title}</strong>
        <small>${expense.category} • ${expense.date}</small>
      </div>
      <div>
        <span class="amount">₹${expense.amount}</span>
        <button class="edit-btn" onclick="editExpense(${expense.id})">Edit</button>
        <button class="delete-btn" onclick="deleteExpense(${expense.id})">✕</button>
      </div>
    `;

    expenseList.appendChild(li);
  });

  updateTotal(filtered);
  updateSummary(filtered);
}

// ---------- 6. Calculate and show the total ----------
function updateTotal(list) {
  let total = 0;
  list.forEach(function (expense) {
    total += expense.amount;
  });
  totalDisplay.textContent = "₹" + total;
}

// ---------- 7. Category summary and chart ----------
function updateSummary(list) {
  const totals = {};
  list.forEach(function (expense) {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
  });

  // Text summary
  summaryList.innerHTML = "";
  Object.keys(totals).forEach(function (category) {
    const li = document.createElement("li");
    li.className = "expense-item";
    li.innerHTML = `<span>${category}</span><span class="amount">₹${totals[category]}</span>`;
    summaryList.appendChild(li);
  });

  // Chart
  if (chart) chart.destroy(); // remove the old chart before drawing a new one
  chart = new Chart(document.getElementById("category-chart"), {
    type: "pie",
    data: {
      labels: Object.keys(totals),
      datasets: [{ data: Object.values(totals) }]
    }
  });
}

// ---------- 8. Add a new expense OR update an existing one ----------
form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (editId !== null) {
    // We are editing: update the existing expense
    expenses = expenses.map(function (expense) {
      if (expense.id === editId) {
        return {
          id: editId,
          title: titleInput.value,
          amount: Number(amountInput.value),
          category: categoryInput.value,
          date: dateInput.value
        };
      }
      return expense;
    });
    editId = null;
    form.querySelector("button[type='submit']").textContent = "Add Expense";
  } else {
    // Normal case: add a new expense
    const newExpense = {
      id: Date.now(),
      title: titleInput.value,
      amount: Number(amountInput.value),
      category: categoryInput.value,
      date: dateInput.value
    };
    expenses.push(newExpense);
  }

  saveExpenses();
  showExpenses();
  form.reset();
});

// ---------- 9. Delete an expense ----------
function deleteExpense(id) {
  expenses = expenses.filter(function (expense) {
    return expense.id !== id;
  });
  saveExpenses();
  showExpenses();
}

// ---------- 10. Edit an expense ----------
function editExpense(id) {
  const expense = expenses.find(function (item) {
    return item.id === id;
  });

  // Put the old values back into the form
  titleInput.value = expense.title;
  amountInput.value = expense.amount;
  categoryInput.value = expense.category;
  dateInput.value = expense.date;

  editId = id;
  form.querySelector("button[type='submit']").textContent = "Update Expense";
  window.scrollTo({ top: 0, behavior: "smooth" }); // go up to the form
}

// ---------- 11. Filter events ----------
filterCategory.addEventListener("change", showExpenses);
filterMonth.addEventListener("change", showExpenses);
clearFilters.addEventListener("click", function () {
  filterCategory.value = "All";
  filterMonth.value = "";
  showExpenses();
});

// ---------- 12. Show everything when the page first loads ----------
showExpenses();