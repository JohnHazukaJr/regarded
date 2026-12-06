const profileUrl = "reguarded.me/alexmorgan";

// Profile views per 3-day bucket over the last 30 days
const recentViews = [1, 2, 2, 4, 3, 6, 7, 5, 7, 5];

function greetingFor(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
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
  const refs = loadReferences();
  const verified = refs.filter((r) => r.status === "verified").length;
  const pending = refs.length - verified;

  $("verifiedCount").textContent = verified;
  $("pendingCount").textContent = pending;

  const waiting = pending === 1 ? "request waiting" : "requests waiting";
  $("summary").textContent =
    `You have ${plural(verified, "verified reference")} and ${pending} ${waiting} on a reply.`;
}

function renderViews() {
  const max = Math.max(...recentViews);
  $("viewsCount").textContent = recentViews.reduce((a, b) => a + b, 0);
  $("sparkbars").innerHTML = recentViews
    .map((n) => `<span style="height:${Math.round((n / max) * 100)}%"></span>`)
    .join("");
}

async function copyProfileLink() {
  try {
    await navigator.clipboard.writeText(`https://${profileUrl}`);
    showToast("Profile link copied");
  } catch {
    showToast("Couldn't copy. Select the link and copy it manually.");
  }
}

renderHeader();
renderCounts();
renderViews();
$("profileLink").textContent = profileUrl;
$("copyBtn").addEventListener("click", copyProfileLink);
setUpRequestDialog(renderCounts);
