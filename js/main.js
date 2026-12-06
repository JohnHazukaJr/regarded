const user = {
  verified: 2,
  pending: 1,
  profileUrl: "reguarded.me/alexmorgan",
};

// Profile views per 3-day bucket over the last 30 days
const recentViews = [1, 2, 2, 4, 3, 6, 7, 5, 7, 5];

const $ = (id) => document.getElementById(id);

function greetingFor(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function plural(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function renderHeader() {
  const now = new Date();
  $("today").textContent = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  $("greeting").textContent = greetingFor(now.getHours());
}

function renderCounts() {
  $("verifiedCount").textContent = user.verified;
  $("pendingCount").textContent = user.pending;

  const waiting = user.pending === 1 ? "request waiting" : "requests waiting";
  $("summary").textContent =
    `You have ${plural(user.verified, "verified reference")} and ${user.pending} ${waiting} on a reply.`;
}

function renderViews() {
  const max = Math.max(...recentViews);
  $("viewsCount").textContent = recentViews.reduce((a, b) => a + b, 0);
  $("sparkbars").innerHTML = recentViews
    .map((n) => `<span style="height:${Math.round((n / max) * 100)}%"></span>`)
    .join("");
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

async function copyProfileLink() {
  try {
    await navigator.clipboard.writeText(`https://${user.profileUrl}`);
    showToast("Profile link copied");
  } catch {
    showToast("Couldn't copy. Select the link and copy it manually.");
  }
}

function setUpRequestDialog() {
  const dialog = $("requestDialog");
  const form = $("requestForm");

  const open = (e) => {
    e.preventDefault();
    form.reset();
    dialog.showModal();
  };

  $("requestBtn").addEventListener("click", open);
  $("inviteLink").addEventListener("click", open);
  $("cancelRequest").addEventListener("click", () => dialog.close());

  form.addEventListener("submit", () => {
    const name = form.elements.name.value.trim();
    user.pending += 1;
    renderCounts();
    showToast(`Request sent to ${name}`);
  });
}

renderHeader();
renderCounts();
renderViews();
$("profileLink").textContent = user.profileUrl;
$("copyBtn").addEventListener("click", copyProfileLink);
setUpRequestDialog();
