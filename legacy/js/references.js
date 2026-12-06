const me = requireUser();

let filter = "all";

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
         <button class="btn-small" data-action="copy" data-id="${ref.id}">Copy request link</button>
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

const emptyMessages = {
  all: "No references yet. Request one from someone you've worked with and it'll show up here.",
  verified: "None verified yet. They'll move here once the person submits their reference.",
  pending: "No requests waiting on a reply.",
};

function render() {
  const refs = loadReferences(me.id);
  const verified = refs.filter((r) => r.status === "verified").length;

  $("countAll").textContent = refs.length;
  $("countVerified").textContent = verified;
  $("countPending").textContent = refs.length - verified;

  const shown = filter === "all" ? refs : refs.filter((r) => r.status === filter);
  $("refList").innerHTML = shown.map(referenceItem).join("");
  $("emptyState").textContent = emptyMessages[filter];
  $("emptyState").hidden = shown.length > 0;
}

function handleListClick(e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const ref = loadReferences(me.id).find((r) => r.id === btn.dataset.id);
  if (!ref) return;

  if (btn.dataset.action === "copy") {
    copyText(requestHref(me, ref), `Link for ${firstName(ref.name)} copied`);
  } else if (confirm(`Cancel your request to ${ref.name}?`)) {
    removeReference(me.id, ref.id);
    render();
    showToast("Request canceled");
  }
}

if (me) {
  renderShell(me);

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelector(".tab.active").classList.remove("active");
      tab.classList.add("active");
      filter = tab.dataset.filter;
      render();
    });
  });

  $("refList").addEventListener("click", handleListClick);
  render();
  setUpRequestDialog(me, render);
}
