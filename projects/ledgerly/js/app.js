const STORAGE_KEY = "ledgerly.transactions.v1";
const SAMPLE_TRANSACTIONS = [
  {
    id: 1,
    description: "Office supplies purchase",
    date: "2026-11-10",
    debitAccount: "Office Supplies Expense",
    creditAccount: "Cash",
    amount: 250.00,
    category: "Expenses"
  },
  {
    id: 2,
    description: "Service revenue received",
    date: "2026-11-11",
    debitAccount: "Cash",
    creditAccount: "Service Revenue",
    amount: 1200.00,
    category: "Income"
  },
  {
    id: 3,
    description: "Computer equipment purchased",
    date: "2026-11-12",
    debitAccount: "Computer Equipment",
    creditAccount: "Cash",
    amount: 850.00,
    category: "Assets"
  },
  {
    id: 4,
    description: "Electricity bill paid",
    date: "2026-11-13",
    debitAccount: "Utilities Expense",
    creditAccount: "Cash",
    amount: 175.50,
    category: "Expenses"
  },
  {
    id: 5,
    description: "Owner capital contribution",
    date: "2026-11-14",
    debitAccount: "Cash",
    creditAccount: "Owner Capital",
    amount: 3000.00,
    category: "Equity"
  }
];

const state = {
  transactions: [],
  editingId: null
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(Number(value || 0));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  $("#toastRegion").appendChild(toast);
  window.setTimeout(() => toast.remove(), 3600);
}

function readTransactions() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_TRANSACTIONS));
    return SAMPLE_TRANSACTIONS.map(item => ({...item}));
  }
  const records = JSON.parse(saved);
  if (!Array.isArray(records)) throw new Error("Invalid local workspace data.");
  return records;
}
function persistTransactions(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  state.transactions = records;
}
async function loadTransactions() {
  try { state.transactions = readTransactions(); renderAll(); }
  catch (error) { showToast("Could not access local browser storage: " + error.message, "error"); }
}

function renderStats() {
  const count = state.transactions.length;
  const total = state.transactions.reduce((sum, item) => sum + Number(item.amount), 0);

  $("#stat-count").textContent = count;
  $("#stat-debit").textContent = money(total);
  $("#stat-credit").textContent = money(total);
  $("#stat-value").textContent = money(total);
}

function emptyState(title, description, button = true) {
  return `<div class="empty-state">
    <div class="empty-icon">⇄</div>
    <h3>${escapeHtml(title)}</h3>
    <p>${escapeHtml(description)}</p>
    ${button ? '<button class="btn btn-primary" data-action="new">＋ Create your first transaction</button>' : ""}
  </div>`;
}

function transactionRows(items) {
  if (!items.length) {
    return emptyState("No transactions found", "Your records will appear here after you add a transaction.", true);
  }

  return `<div class="table-wrap"><table class="data-table">
    <thead><tr><th>ID</th><th>Description</th><th>Date</th><th>Debit account</th><th>Credit account</th><th>Amount</th><th>Category</th><th>Actions</th></tr></thead>
    <tbody>${items.map((item) => `<tr>
      <td class="id-cell">#${item.id}</td>
      <td class="desc-cell">${escapeHtml(item.description)}</td>
      <td>${escapeHtml(item.date)}</td>
      <td>${escapeHtml(item.debitAccount)}</td>
      <td>${escapeHtml(item.creditAccount)}</td>
      <td class="amount-cell">${money(item.amount)}</td>
      <td><span class="category-pill">${escapeHtml(item.category)}</span></td>
      <td><div class="actions">
        <button class="action-btn" data-action="view" data-id="${item.id}" title="View">View</button>
        <button class="action-btn" data-action="edit" data-id="${item.id}" title="Edit">Edit</button>
        <button class="action-btn delete" data-action="delete" data-id="${item.id}" title="Delete">Delete</button>
      </div></td>
    </tr>`).join("")}</tbody>
  </table></div>`;
}

function renderAll() {
  renderStats();
  const notice = $("#workspaceNotice");
  if (notice) {
    notice.hidden = false;
    notice.querySelector("span:last-child").textContent = state.transactions.length
      ? "Records are saved locally in this browser. You can edit or delete them and add your own records."
      : "Your workspace is empty. Add a transaction to begin managing your ledger.";
  }
  $("#dashboardTable").innerHTML = transactionRows(state.transactions.slice(0, 5));
  applyTransactionFilters();
  updateCategoryOptions();
}

function applyTransactionFilters() {
  const query = ($("#searchInput")?.value || "").trim().toLowerCase();
  const category = ($("#categoryFilter")?.value || "").toLowerCase();

  const filtered = state.transactions.filter((item) => {
    const matchesText = !query ||
      item.description.toLowerCase().includes(query) ||
      item.debitAccount.toLowerCase().includes(query) ||
      item.creditAccount.toLowerCase().includes(query);
    const matchesCategory = !category || item.category.toLowerCase() === category;
    return matchesText && matchesCategory;
  });

  $("#transactionsTable").innerHTML = transactionRows(filtered);
}

function updateCategoryOptions() {
  const select = $("#categoryFilter");
  if (!select) return;
  const current = select.value;
  const categories = [...new Set(state.transactions.map((item) => item.category))].sort();
  select.innerHTML = '<option value="">All categories</option>' +
    categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("");
  if (categories.includes(current)) select.value = current;
}

function switchView(viewName) {
  const validViews = ["dashboard", "transactions", "new", "settings"];
  const view = validViews.includes(viewName) ? viewName : "dashboard";

  $$(".view").forEach((element) => element.classList.toggle("active", element.id === `view-${view}`));
  $$(".nav-item").forEach((element) => element.classList.toggle("active", element.dataset.view === view));
  $("#breadcrumbCurrent").textContent = ({
    dashboard: "Dashboard",
    transactions: "Transactions",
    new: state.editingId ? "Edit transaction" : "New transaction",
    settings: "Settings"
  })[view];

  $("#sidebar").classList.remove("open");
  if (view === "transactions") applyTransactionFilters();
}

function resetForm() {
  $("#transactionForm").reset();
  $("#editingId").value = "";
  state.editingId = null;
  $("#formTitle").innerHTML = 'New transaction<span class="heading-period">.</span>';
  $("#formEyebrow").textContent = "JOURNAL ENTRY";
  $("#saveButton").innerHTML = 'Save transaction <span>→</span>';
  $("#date").value = new Date().toISOString().slice(0, 10);
}

function openNewForm() {
  resetForm();
  switchView("new");
}

function openEditForm(id) {
  const item = state.transactions.find((transaction) => transaction.id === Number(id));
  if (!item) return showToast("Transaction not found.", "error");

  state.editingId = item.id;
  $("#editingId").value = item.id;
  $("#description").value = item.description;
  $("#date").value = item.date;
  $("#debitAccount").value = item.debitAccount;
  $("#creditAccount").value = item.creditAccount;
  $("#amount").value = item.amount;
  $("#category").value = item.category;
  $("#formTitle").innerHTML = 'Edit transaction<span class="heading-period">.</span>';
  $("#formEyebrow").textContent = `EDITING ENTRY #${item.id}`;
  $("#saveButton").innerHTML = 'Update transaction <span>→</span>';
  switchView("new");
}

function getFormData() {
  return {
    description: $("#description").value.trim(),
    date: $("#date").value,
    debitAccount: $("#debitAccount").value.trim(),
    creditAccount: $("#creditAccount").value.trim(),
    amount: Number($("#amount").value),
    category: $("#category").value.trim()
  };
}

function validateForm(data) {
  for (const [field, value] of Object.entries(data)) {
    if (field !== "amount" && !value) {
      return "Please complete all required fields.";
    }
  }
  if (!Number.isFinite(data.amount) || data.amount <= 0) {
    return "Amount must be greater than zero.";
  }
  if (data.debitAccount.toLowerCase() === data.creditAccount.toLowerCase()) {
    return "Debit and credit accounts must be different.";
  }
  return null;
}

async function saveTransaction(event) {
  event.preventDefault();
  const data = getFormData();
  const validationMessage = validateForm(data);
  if (validationMessage) return showToast(validationMessage, "error");

  const id = state.editingId;

  $("#saveButton").disabled = true;
  $("#saveButton").textContent = id ? "Updating..." : "Saving...";

  try {
    const records = readTransactions();
    if (id && !records.some(item => item.id === id)) throw new Error("Transaction not found.");
    const nextId = Math.max(0, ...records.map(item => item.id)) + 1;
    persistTransactions(id ? records.map(item => item.id === id ? {id, ...data} : item) : [...records, {id: nextId, ...data}]);
    showToast(id ? "Transaction updated successfully." : "Transaction created successfully.");
    resetForm();
    await loadTransactions();
    switchView("transactions");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    $("#saveButton").disabled = false;
    $("#saveButton").innerHTML = id ? 'Update transaction <span>→</span>' : 'Save transaction <span>→</span>';
  }
}

async function deleteTransaction(id) {
  const item = state.transactions.find((transaction) => transaction.id === Number(id));
  if (!item) return;

  const confirmed = window.confirm(`Delete transaction #${item.id} — ${item.description}? This cannot be undone.`);
  if (!confirmed) return;

  try {
    persistTransactions(readTransactions().filter(record => record.id !== Number(id)));
    showToast("Transaction deleted successfully.");
    await loadTransactions();
  } catch (error) {
    showToast(error.message, "error");
  }
}

function viewTransaction(id) {
  const item = state.transactions.find((transaction) => transaction.id === Number(id));
  if (!item) return;

  $("#detailContent").innerHTML = `<div class="detail-grid">
    <div class="detail-item"><span>Transaction ID</span><strong>#${item.id}</strong></div>
    <div class="detail-item"><span>Date</span><strong>${escapeHtml(item.date)}</strong></div>
    <div class="detail-item"><span>Description</span><strong>${escapeHtml(item.description)}</strong></div>
    <div class="detail-item"><span>Category</span><strong>${escapeHtml(item.category)}</strong></div>
    <div class="detail-item"><span>Debit account</span><strong>${escapeHtml(item.debitAccount)}</strong></div>
    <div class="detail-item"><span>Credit account</span><strong>${escapeHtml(item.creditAccount)}</strong></div>
    <div class="detail-item detail-amount"><span>Balanced amount (Debit = Credit)</span><strong>${money(item.amount)}</strong></div>
  </div>`;
  $("#detailModal").hidden = false;
}

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    if (viewButton.dataset.view === "new") openNewForm();
    else switchView(viewButton.dataset.view);
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const { action, id } = actionButton.dataset;
  if (action === "new") openNewForm();
  if (action === "view") viewTransaction(id);
  if (action === "edit") openEditForm(id);
  if (action === "delete") deleteTransaction(id);
});

$("#transactionForm").addEventListener("submit", saveTransaction);
$("#cancelForm").addEventListener("click", () => {
  resetForm();
  switchView("transactions");
});
$("#searchInput").addEventListener("input", applyTransactionFilters);
$("#categoryFilter").addEventListener("change", applyTransactionFilters);
$("#refreshBtn").addEventListener("click", loadTransactions);
$("#closeModal").addEventListener("click", () => { $("#detailModal").hidden = true; });
$("#detailModal").addEventListener("click", (event) => {
  if (event.target.id === "detailModal") $("#detailModal").hidden = true;
});
$("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

resetForm();
loadTransactions();
