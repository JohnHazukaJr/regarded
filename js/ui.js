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
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// Hooks up the shared "Request a reference" dialog. Any element with
// data-open-request opens it; onSent runs after the request is saved.
function setUpRequestDialog(onSent) {
  const dialog = $("requestDialog");
  const form = $("requestForm");

  document.querySelectorAll("[data-open-request]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      form.reset();
      dialog.showModal();
    });
  });

  $("cancelRequest").addEventListener("click", () => dialog.close());

  form.addEventListener("submit", () => {
    const data = Object.fromEntries(new FormData(form));
    for (const key in data) data[key] = data[key].trim();
    addRequest(data);
    showToast(`Request sent to ${data.name}`);
    onSent();
  });
}
