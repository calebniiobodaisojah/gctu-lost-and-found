// Storage key for browser localStorage persistence
const STORAGE_KEY = "gctu_lost_found_items_v1";

// Initial realistic GCTU campus sample records
const SAMPLE_ITEMS = [
  {
    id: 101,
    type: "Found",
    title: "GCTU Student ID Card",
    category: "ID & Cards",
    location: "Tesano Main Library (2nd Floor)",
    date: "2026-12-28",
    description: "Found near the quiet reading desks. Belongs to a Level 200 BSc. IT student.",
    reporterName: "Abena Osei",
    reporterContact: "0244891023",
    resolved: false
  },
  {
    id: 102,
    type: "Lost",
    title: "HP 65W Laptop Charger",
    category: "Electronics",
    location: "Lecture Block B, Room 104",
    date: "2026-12-29",
    description: "Black HP blue-tip charger left plugged into the wall socket after afternoon lecture.",
    reporterName: "Emmanuel Boateng",
    reporterContact: "e.boateng@live.gctu.edu.gh",
    resolved: false
  },
  {
    id: 103,
    type: "Found",
    title: "Bunch of 3 Keys on Blue Lanyard",
    category: "Bags & Keys",
    location: "Abeka Campus Shuttle Stop",
    date: "2026-12-27",
    description: "Three Yale keys attached to a blue GCTU branded lanyard.",
    reporterName: "Samuel Tetteh",
    reporterContact: "0557123490",
    resolved: false
  },
  {
    id: 104,
    type: "Lost",
    title: "CIIS 371 Spiral Notebook",
    category: "Books & Notes",
    location: "Campus Cafeteria",
    date: "2026-12-26",
    description: "Red A4 spiral notebook with web design notes and student index number written inside.",
    reporterName: "Grace Mensah",
    reporterContact: "0209348172",
    resolved: true
  }
];

let items = [];
let activeItemId = null;

// Sanitize text before inserting into HTML to prevent XSS attacks
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Load records from localStorage or seed with sample data
function loadItems() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      items = JSON.parse(saved);
    } catch (e) {
      items = [...SAMPLE_ITEMS];
      saveItems();
    }
  } else {
    items = [...SAMPLE_ITEMS];
    saveItems();
  }
}

// Save current array to localStorage
function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Update top statistics counters
function updateStats() {
  const total = items.length;
  const lost = items.filter((item) => item.type === "Lost" && !item.resolved).length;
  const found = items.filter((item) => item.type === "Found" && !item.resolved).length;
  const resolved = items.filter((item) => item.resolved).length;

  document.getElementById("total-count").textContent = total;
  document.getElementById("lost-count").textContent = lost;
  document.getElementById("found-count").textContent = found;
  document.getElementById("resolved-count").textContent = resolved;
}

// Render filtered items into the DOM grid
function renderItems() {
  const grid = document.getElementById("items-grid");
  const searchQuery = document.getElementById("search-input").value.trim().toLowerCase();
  const typeFilter = document.getElementById("filter-type").value;
  const categoryFilter = document.getElementById("filter-category").value;

  const filtered = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery) ||
      item.description.toLowerCase().includes(searchQuery) ||
      item.location.toLowerCase().includes(searchQuery);

    const matchesType = typeFilter === "all" || item.type === typeFilter;
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  grid.innerHTML = "";

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <p><strong>No matching items found.</strong></p>
        <p>Try clearing your search filter or submit a new report using the form.</p>
      </div>
    `;
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "item-card";

    const badgeClass = item.resolved
      ? "badge-resolved"
      : item.type === "Lost"
      ? "badge-lost"
      : "badge-found";

    const badgeText = item.resolved ? "Returned / Claimed" : item.type;

    card.innerHTML = `
      <div>
        <div class="card-top">
          <span class="badge ${badgeClass}">${escapeHTML(badgeText)}</span>
          <span class="category-tag">${escapeHTML(item.category)}</span>
        </div>
        <h3>${escapeHTML(item.title)}</h3>
        <p class="item-desc">${escapeHTML(item.description)}</p>
        <div class="item-meta">
          <div><strong>Location:</strong> ${escapeHTML(item.location)}</div>
          <div><strong>Date:</strong> ${escapeHTML(item.date)}</div>
          <div><strong>Posted by:</strong> ${escapeHTML(item.reporterName)}</div>
        </div>
      </div>
      <button type="button" class="btn-primary btn-small view-btn" data-id="${item.id}">
        ${item.resolved ? "View Details" : "Contact / Claim Item"}
      </button>
    `;

    grid.appendChild(card);
  });

  // Attach click handlers to every card button
  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      openModal(id);
    });
  });
}

// Validate user form inputs before creating a record
function validateForm(data) {
  let isValid = true;

  // Clear previous errors
  document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));

  if (data.title.length < 3) {
    document.getElementById("err-title").textContent = "Please enter an item name (at least 3 characters).";
    isValid = false;
  }

  if (!data.category) {
    document.getElementById("err-category").textContent = "Please choose a category.";
    isValid = false;
  }

  if (data.location.length < 3) {
    document.getElementById("err-location").textContent = "Please specify where on campus it was lost or found.";
    isValid = false;
  }

  if (!data.date) {
    document.getElementById("err-date").textContent = "Please select a valid date.";
    isValid = false;
  }

  if (data.description.length < 8) {
    document.getElementById("err-desc").textContent = "Please provide a brief description (at least 8 characters).";
    isValid = false;
  }

  if (data.reporterName.length < 2) {
    document.getElementById("err-name").textContent = "Please enter your name.";
    isValid = false;
  }

  // Validate either a 10-digit Ghana phone number or a valid email address
  const phonePattern = /^0\d{9}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!phonePattern.test(data.reporterContact) && !emailPattern.test(data.reporterContact)) {
    document.getElementById("err-contact").textContent =
      "Enter a valid 10-digit phone number (e.g., 0241234567) or email address.";
    isValid = false;
  }

  return isValid;
}

// Open details/claim modal
function openModal(itemId) {
  const item = items.find((entry) => entry.id === itemId);
  if (!item) return;

  activeItemId = itemId;
  const modalBody = document.getElementById("modal-body");
  const resolveBtn = document.getElementById("mark-resolved-btn");

  modalBody.innerHTML = `
    <p><strong>Item:</strong> ${escapeHTML(item.title)} (${escapeHTML(item.type)})</p>
    <p><strong>Campus Location:</strong> ${escapeHTML(item.location)}</p>
    <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>
    <p><strong>Description:</strong> ${escapeHTML(item.description)}</p>
    <hr style="margin: 0.75rem 0; border: 0; border-top: 1px solid #d9e2ec;">
    <p><strong>Reporter Name:</strong> ${escapeHTML(item.reporterName)}</p>
    <p><strong>Contact Info:</strong> ${escapeHTML(item.reporterContact)}</p>
    <p style="margin-top: 0.5rem; font-size: 0.85rem; color: #52606d;">
      <em>Safety Tip: Arrange handovers at the GCTU Main Security Gate or Faculty Reception.</em>
    </p>
  `;

  resolveBtn.style.display = item.resolved ? "none" : "inline-block";
  document.getElementById("claim-modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("claim-modal").classList.add("hidden");
  activeItemId = null;
}

// Initialize application on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  loadItems();
  updateStats();
  renderItems();

  // Set default date input to today
  document.getElementById("item-date").valueAsDate = new Date();

  // Form submission listener
  const form = document.getElementById("report-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const newEntry = {
      id: Date.now(),
      type: document.getElementById("report-type").value,
      title: document.getElementById("item-title").value.trim(),
      category: document.getElementById("item-category").value,
      location: document.getElementById("item-location").value.trim(),
      date: document.getElementById("item-date").value,
      description: document.getElementById("item-desc").value.trim(),
      reporterName: document.getElementById("reporter-name").value.trim(),
      reporterContact: document.getElementById("reporter-contact").value.trim(),
      resolved: false
    };

    if (!validateForm(newEntry)) {
      return;
    }

    items.unshift(newEntry);
    saveItems();
    updateStats();
    renderItems();

    form.reset();
    document.getElementById("item-date").valueAsDate = new Date();
    const feedback = document.getElementById("form-feedback");
    feedback.textContent = "Success! Your item report has been posted to the campus board.";
    setTimeout(() => {
      feedback.textContent = "";
    }, 4000);
  });

  // Live search & filter listeners
  document.getElementById("search-input").addEventListener("input", renderItems)});
