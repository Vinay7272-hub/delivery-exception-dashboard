const STORAGE_KEY = "greyatom_delivery_exceptions_v1";

let exceptions = [];

const form = document.getElementById("exceptionForm");
const deliveryIdInput = document.getElementById("deliveryId");
const customerNameInput = document.getElementById("customerName");
const issueTypeInput = document.getElementById("issueType");
const notesInput = document.getElementById("notes");

const deliveryIdError = document.getElementById("deliveryIdError");
const customerNameError = document.getElementById("customerNameError");
const issueTypeError = document.getElementById("issueTypeError");
const priorityError = document.getElementById("priorityError");

const filterIssueType = document.getElementById("filterIssueType");
const filterStatus = document.getElementById("filterStatus");
const tableBody = document.getElementById("exceptionsTableBody");
const openCountEl = document.getElementById("openCount");
const resolvedCountEl = document.getElementById("resolvedCount");

function loadExceptions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    exceptions = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(exceptions)) {
      exceptions = [];
    }
  } catch (err) {
    exceptions = [];
  }
}

function saveExceptions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exceptions));
}

function getSelectedPriority() {
  const checked = document.querySelector('input[name="priority"]:checked');
  return checked ? checked.value : "";
}

function clearErrors() {
  deliveryIdError.textContent = "";
  customerNameError.textContent = "";
  issueTypeError.textContent = "";
  priorityError.textContent = "";
}

function validateForm(deliveryId, customerName, issueType, priority) {
  clearErrors();
  let isValid = true;

  if (!deliveryId) {
    deliveryIdError.textContent = "Delivery ID is required.";
    isValid = false;
  }

  if (!customerName) {
    customerNameError.textContent = "Customer Name is required.";
    isValid = false;
  }

  if (!issueType) {
    issueTypeError.textContent = "Please select an Issue Type.";
    isValid = false;
  }

  if (!priority) {
    priorityError.textContent = "Please select a Priority level.";
    isValid = false;
  }

  return isValid;
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getPriorityBadgeClass(priority) {
  if (priority === "High") return "badge priority-high";
  if (priority === "Medium") return "badge priority-medium";
  return "badge priority-low";
}

function getStatusBadgeClass(status) {
  return status === "Resolved" ? "badge status-resolved" : "badge status-open";
}

function updateSummaryCounts() {
  const openTotal = exceptions.filter((item) => item.status === "Open").length;
  const resolvedTotal = exceptions.filter((item) => item.status === "Resolved").length;

  openCountEl.textContent = openTotal;
  resolvedCountEl.textContent = resolvedTotal;
}

function getFilteredExceptions() {
  const selectedIssue = filterIssueType.value;
  const selectedStatus = filterStatus.value;

  return exceptions.filter((item) => {
    const matchesIssue = selectedIssue === "All" || item.issueType === selectedIssue;
    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
    return matchesIssue && matchesStatus;
  });
}

function renderTable() {
  const filtered = getFilteredExceptions();
  tableBody.innerHTML = "";

  if (filtered.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="7" class="empty-row">No delivery exceptions match the current filter.</td>`;
    tableBody.appendChild(row);
    return;
  }

  filtered.forEach((item) => {
    const row = document.createElement("tr");
    const resolveButtonHTML =
      item.status === "Open"
        ? `<button type="button" class="btn btn-resolve" data-action="resolve" data-id="${escapeHTML(item.id)}">Mark Resolved</button>`
        : "";

    row.innerHTML = `
      <td><strong>${escapeHTML(item.deliveryId)}</strong></td>
      <td>${escapeHTML(item.customerName)}</td>
      <td>${escapeHTML(item.issueType)}</td>
      <td><span class="${getPriorityBadgeClass(item.priority)}">${escapeHTML(item.priority)}</span></td>
      <td><span class="${getStatusBadgeClass(item.status)}">${escapeHTML(item.status)}</span></td>
      <td>${item.notes ? escapeHTML(item.notes) : "-"}</td>
      <td>
        <div class="action-group">
          ${resolveButtonHTML}
          <button type="button" class="btn btn-delete" data-action="delete" data-id="${escapeHTML(item.id)}">Delete</button>
        </div>
      </td>
    `;

    tableBody.appendChild(row);
  });
}

function renderDashboard() {
  updateSummaryCounts();
  renderTable();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const deliveryId = deliveryIdInput.value.trim();
  const customerName = customerNameInput.value.trim();
  const issueType = issueTypeInput.value;
  const priority = getSelectedPriority();
  const notes = notesInput.value.trim();

  if (!validateForm(deliveryId, customerName, issueType, priority)) {
    return;
  }

  const newException = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    deliveryId,
    customerName,
    issueType,
    priority,
    status: "Open",
    notes
  };

  exceptions.unshift(newException);
  saveExceptions();
  renderDashboard();

  form.reset();
  clearErrors();
  deliveryIdInput.focus();
});

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "resolve") {
    exceptions = exceptions.map((item) =>
      item.id === id ? { ...item, status: "Resolved" } : item
    );
    saveExceptions();
    renderDashboard();
  } else if (action === "delete") {
    exceptions = exceptions.filter((item) => item.id !== id);
    saveExceptions();
    renderDashboard();
  }
});

filterIssueType.addEventListener("change", renderTable);
filterStatus.addEventListener("change", renderTable);

loadExceptions();
renderDashboard();
