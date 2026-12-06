// Public page: anyone with the link can view it, signed in or not.
const username = new URLSearchParams(location.search).get("u");
const viewer = currentUser();
const owner = username ? getUserByUsername(username) : viewer;

function testimonial(ref) {
  return `
    <li class="card testimonial">
      <blockquote>${escapeHtml(ref.text)}</blockquote>
      <div class="testimonial-by">
        <span class="avatar ref-avatar">${initials(ref.name)}</span>
        <div>
          <strong>${escapeHtml(ref.name)}</strong>
          <span>${escapeHtml(ref.relationship)} at ${escapeHtml(ref.company)}</span>
        </div>
        <span class="status status-verified">Verified ${formatDate(ref.respondedOn)}</span>
      </div>
    </li>`;
}

function renderNotFound() {
  document.title = "Profile not found | Reguarded";
  $("profileContent").hidden = true;
  $("notFound").hidden = false;
}

function render() {
  const isOwner = viewer && viewer.id === owner.id;
  const verified = loadReferences(owner.id)
    .filter((r) => r.status === "verified")
    .sort((a, b) => b.respondedOn.localeCompare(a.respondedOn));

  document.title = `${owner.name} | Reguarded`;
  $("profileName").textContent = owner.name;
  $("profileInitials").textContent = initials(owner.name);
  $("profileHeadline").textContent = [owner.headline, owner.location].filter(Boolean).join(" · ");

  const companies = new Set(verified.map((r) => r.company)).size;
  $("profileSummary").textContent = verified.length
    ? `${plural(verified.length, "verified reference")} from ${plural(companies, "employer")}.`
    : "";
  $("testimonials").innerHTML = verified.map(testimonial).join("");
  $("emptyState").textContent = isOwner
    ? "No verified references yet. Once someone submits one, it shows up here."
    : `${firstName(owner.name)} hasn't added any verified references yet.`;
  $("emptyState").hidden = verified.length > 0;

  $("ownerBar").hidden = !isOwner;
  if (isOwner) {
    $("ownerUrl").textContent = profileDisplayUrl(owner);
    $("copyBtn").addEventListener("click", () => copyText(profileHref(owner), "Profile link copied"));
  } else {
    recordProfileView(owner.id);
  }
}

if (owner) {
  render();
} else if (!username) {
  location.replace("login.html");
} else {
  renderNotFound();
}
