let filter = "all";

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function referenceItem(ref) {
  const isVerified = ref.status === "verified";
  const when = isVerified
    ? `Verified ${formatDate(ref.respondedOn)}`
    : `Requested ${formatDate(ref.requestedOn)}`;

  const body = isVerified
    ? `<details class="ref-text">
         <summary>Read reference</summary>
         <blockquote>${escapeHtml(ref.text)}</blockquote>
       </details>`
    : `<div class="ref-actions">
         <button class="btn-small" data-action="remind" data-id="${ref.id}">Send reminder</button>
         <button class="btn-small btn-quiet" data-action="cancel" data-id="${ref.id}">Cancel request</button>
       </div>`;

  return `
    <li class="card ref">
      <div class="ref-head">
        <span class="avatar ref-avatar">${initials(ref.name)}</span>
        <div class="ref-who">
          <h3>${escapeHtml(ref.name)}</h3>
          <p>${escapeHtml(ref.relationship)} at ${escapeHtml(ref.company)}</p>
        </div>
        <div class="ref-meta">
          <span class="status status-${ref.status}">${isVerified ? "Verified" : "Pending"}</span>
          <span class="ref-date">${when}</span>
        </div>
      </div>
      ${body}
    </li>`;
}

function render() {
  const refs = loadReferences();
  const verified = refs.filter((r) => r.status === "verified").length;

  $("countAll").textContent = refs.length;
  $("countVerified").textContent = verified;
  $("countPending").textContent = refs.length - verified;

  const shown = filter === "all" ? refs : refs.filter((r) => r.status === filter);
  $("refList").innerHTML = shown.map(referenceItem).join("");
  $("emptyState").hidden = shown.length > 0;
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelector(".tab.active").classList.remove("active");
    tab.classList.add("active");
    filter = tab.dataset.filter;
    render();
  });
});

$("refList").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const ref = loadReferences().find((r) => r.id === btn.dataset.id);
  if (!ref) return;

  if (btn.dataset.action === "remind") {
    showToast(`Reminder sent to ${ref.name}`);
  } else if (confirm(`Cancel your request to ${ref.name}?`)) {
    removeReference(ref.id);
    render();
    showToast("Request canceled");
  }
});

render();
setUpRequestDialog(render);
