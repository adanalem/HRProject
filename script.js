// HR Connect - basic JavaScript for Adan's four pages.
// Data is saved in this browser using localStorage.

const defaultSalaries = [
  { name: "Ali Khan", department: "IT", amount: 80000, status: "Paid" },
  { name: "Sara Ahmed", department: "HR", amount: 65000, status: "Paid" },
  { name: "Usman Raza", department: "Finance", amount: 75000, status: "Pending" },
  { name: "Ayesha Noor", department: "Marketing", amount: 65000, status: "Paid" }
];

const defaultPerformance = [
  { name: "Ali Khan", score: 88 },
  { name: "Sara Ahmed", score: 95 },
  { name: "Usman Raza", score: 78 },
  { name: "Ayesha Noor", score: 83 }
];

const defaultAnnouncements = [
  { title: "Monthly Staff Meeting", message: "The monthly staff meeting will be held on Friday at 10:00 AM in the main meeting room.", date: "03 Dec 2026" },
  { title: "Office Timings Reminder", message: "Please remember to follow the official office timings. Contact HR if you have any questions.", date: "02 Dec 2026" }
];

function getData(key, defaultData) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : defaultData;
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function formatRupees(amount) {
  return "Rs. " + Number(amount).toLocaleString("en-PK");
}

function showDate() {
  const dateElement = document.getElementById("todayDate");
  if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString("en-PK", {
      day: "numeric", month: "short", year: "numeric"
    });
  }
}

// Salary Dashboard
function loadDashboard() {
  const salaries = getData("hrSalaries", defaultSalaries);
  const total = salaries.reduce((sum, employee) => sum + Number(employee.amount), 0);
  const count = salaries.length;
  const countElement = document.getElementById("employeeCount");
  if (!countElement) return;

  countElement.textContent = count;
  document.getElementById("payrollTotal").textContent = formatRupees(total);
  document.getElementById("averageSalary").textContent =
    formatRupees(count ? Math.round(total / count) : 0);

  const rows = document.getElementById("dashboardSalaryRows");
  rows.innerHTML = "";
  salaries.slice(0, 5).forEach(employee => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${employee.name}</td><td>${employee.department}</td>
      <td>${formatRupees(employee.amount)}</td>
      <td><span class="status ${employee.status === "Paid" ? "paid" : "pending"}">${employee.status}</span></td>`;
    rows.appendChild(row);
  });
}

// Salary Records
function loadSalaryRecords(searchText = "") {
  const salaries = getData("hrSalaries", defaultSalaries);
  const rows = document.getElementById("salaryRows");
  if (!rows) return;

  rows.innerHTML = "";
  const filtered = salaries
    .map((employee, index) => ({ ...employee, originalIndex: index }))
    .filter(employee => employee.name.toLowerCase().includes(searchText.toLowerCase()));

  filtered.forEach(employee => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${employee.name}</td><td>${employee.department}</td>
      <td>${formatRupees(employee.amount)}</td>
      <td><span class="status ${employee.status === "Paid" ? "paid" : "pending"}">${employee.status}</span></td>
      <td><button class="delete-button" type="button" data-delete-salary="${employee.originalIndex}">Delete</button></td>`;
    rows.appendChild(row);
  });

  if (filtered.length === 0) {
    rows.innerHTML = '<tr><td colspan="5">No employee found.</td></tr>';
  }

  const total = salaries.reduce((sum, employee) => sum + Number(employee.amount), 0);
  document.getElementById("recordsTotal").textContent = formatRupees(total);
}

function setupSalaryPage() {
  const form = document.getElementById("salaryForm");
  const rows = document.getElementById("salaryRows");
  if (!form) return;

  loadSalaryRecords();
  document.getElementById("salarySearch").addEventListener("input", event => {
    loadSalaryRecords(event.target.value);
  });

  rows.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-salary]");
    if (!button) return;

    const index = Number(button.dataset.deleteSalary);
    const salaries = getData("hrSalaries", defaultSalaries);
    salaries.splice(index, 1);
    saveData("hrSalaries", salaries);
    loadSalaryRecords(document.getElementById("salarySearch").value);
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const salaries = getData("hrSalaries", defaultSalaries);
    salaries.push({
      name: document.getElementById("salaryName").value.trim(),
      department: document.getElementById("salaryDepartment").value.trim(),
      amount: Number(document.getElementById("salaryAmount").value),
      status: document.getElementById("salaryStatus").value
    });
    saveData("hrSalaries", salaries);
    form.reset();
    document.getElementById("salaryMessage").textContent = "Salary record added successfully.";
    loadSalaryRecords();
  });
}

// Performance Page
function loadPerformance() {
  const list = document.getElementById("performanceList");
  if (!list) return;

  const people = getData("hrPerformance", defaultPerformance);
  list.innerHTML = "";
  people.forEach((person, index) => {
    const item = document.createElement("div");
    item.className = "performance-item";
    item.innerHTML = `<span>${person.name}</span>
      <div class="progress"><span style="width: ${person.score}%"></span></div>
      <strong>${person.score}%</strong>
      <button class="delete-button" type="button" data-delete-performance="${index}">Delete</button>`;
    list.appendChild(item);
  });

  const average = people.length
    ? Math.round(people.reduce((sum, person) => sum + Number(person.score), 0) / people.length)
    : 0;
  const top = people.length ? people.reduce((best, person) =>
    person.score > best.score ? person : best) : null;

  document.getElementById("reviewedCount").textContent = people.length;
  document.getElementById("averageScore").textContent = average + "%";
  document.getElementById("topPerformer").textContent = top ? top.name : "N/A";
}

function setupPerformancePage() {
  const form = document.getElementById("performanceForm");
  const list = document.getElementById("performanceList");
  if (!form) return;

  loadPerformance();

  list.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-performance]");
    if (!button) return;

    const index = Number(button.dataset.deletePerformance);
    const people = getData("hrPerformance", defaultPerformance);
    people.splice(index, 1);
    saveData("hrPerformance", people);
    loadPerformance();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const people = getData("hrPerformance", defaultPerformance);
    people.push({
      name: document.getElementById("performanceName").value.trim(),
      score: Number(document.getElementById("performanceScore").value)
    });
    saveData("hrPerformance", people);
    form.reset();
    document.getElementById("performanceMessage").textContent = "Performance review added.";
    loadPerformance();
  });
}

// Announcements Page
function loadAnnouncements() {
  const list = document.getElementById("announcementList");
  if (!list) return;

  const announcements = getData("hrAnnouncements", defaultAnnouncements);
  list.innerHTML = "";

  announcements.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "announcement";

    const heading = document.createElement("h3");
    heading.textContent = item.title;

    const message = document.createElement("p");
    message.textContent = item.message;

    const date = document.createElement("small");
    date.textContent = item.date;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.deleteAnnouncement = index;

    card.append(heading, message, date, deleteButton);
    list.appendChild(card);
  });
}

function setupAnnouncementsPage() {
  const form = document.getElementById("announcementForm");
  const list = document.getElementById("announcementList");
  if (!form) return;

  loadAnnouncements();

  list.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-announcement]");
    if (!button) return;

    const index = Number(button.dataset.deleteAnnouncement);
    const announcements = getData("hrAnnouncements", defaultAnnouncements);
    announcements.splice(index, 1);
    saveData("hrAnnouncements", announcements);
    loadAnnouncements();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const announcements = getData("hrAnnouncements", defaultAnnouncements);
    announcements.push({
      title: document.getElementById("announcementTitle").value.trim(),
      message: document.getElementById("announcementText").value.trim(),
      date: new Date().toLocaleDateString("en-PK", {
        day: "numeric", month: "short", year: "numeric"
      })
    });
    saveData("hrAnnouncements", announcements);
    form.reset();
    document.getElementById("announcementMessage").textContent = "Announcement published successfully.";
    loadAnnouncements();
  });
}

// Run the functions needed by the current page.
document.addEventListener("DOMContentLoaded", () => {
  showDate();
  loadDashboard();
  setupSalaryPage();
  setupPerformancePage();
  setupAnnouncementsPage();
});
