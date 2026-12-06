const $ = (id) => document.getElementById(id);

function plural(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

// Dates are stored as YYYY-MM-DD; parse as local time so they don't shift a day.
function formatDate(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function firstName(name) {
  return name.trim().split(/\s+/)[0];
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

// Pages inside the app call this first. Sends signed-out visitors to the login page.
function requireUser() {
  const user = currentUser();
  if (!user) location.replace("login.html");
  return user;
}

// Fills in the parts of the sidebar and top bar that depend on who's signed in.
function renderShell(user) {
  $("navAvatar").textContent = initials(user.name);
  $("navAvatar").title = user.name;
}

function profileDisplayUrl(user) {
  return `reguarded.me/${user.username}`;
}

// The link that actually works while this runs as a static site.
function profileHref(user) {
  return new URL(`profile.html?u=${encodeURIComponent(user.username)}`, location.href).href;
}

function requestHref(user, ref) {
  return new URL(`respond.html?u=${encodeURIComponent(user.id)}&r=${encodeURIComponent(ref.id)}`, location.href).href;
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    showToast("Couldn't copy. Your browser blocked clipboard access.");
  }
}

function openRequestDialog() {
  $("requestForm").reset();
  $("requestDialog").showModal();
}

// Hooks up the shared "Request a reference" dialog. Any element with
// data-open-request opens it; onSent runs after the request is saved.
function setUpRequestDialog(user, onSent) {
  const dialog = $("requestDialog");
  const form = $("requestForm");

  document.querySelectorAll("[data-open-request]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openRequestDialog();
    });
  });

  $("cancelRequest").addEventListener("click", () => dialog.close());

  form.addEventListener("submit", () => {
    const data = Object.fromEntries(new FormData(form));
    for (const key in data) data[key] = data[key].trim();

    const ref = addRequest(user.id, data);
    copyText(requestHref(user, ref), `Request saved. Link for ${firstName(data.name)} copied to clipboard.`);
    onSent();
  });
}
