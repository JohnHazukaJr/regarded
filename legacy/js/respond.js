// The page a referee lands on from a request link: respond.html?u=<userId>&r=<referenceId>
const params = new URLSearchParams(location.search);
const owner = getUserById(params.get("u") ?? "");
const request = owner
  ? loadReferences(owner.id).find((r) => r.id === params.get("r"))
  : null;

function showMessage(title, text) {
  $("respondForm").hidden = true;
  $("message").hidden = false;
  $("messageTitle").textContent = title;
  $("messageText").textContent = text;
}

function showForm() {
  const form = $("respondForm");
  const who = owner.name;
  const role = request.relationship.toLowerCase();

  $("respondTitle").textContent = `${who} asked you for a reference`;
  $("respondIntro").textContent =
    `They listed you as their ${role} at ${request.company}. What you write here is dated and shown on their profile, so they won't need to ask you again.`;
  $("confirmText").textContent =
    `I worked with ${firstName(who)} at ${request.company}, and I wrote this reference myself.`;

  if (request.note) {
    $("requestNote").hidden = false;
    $("requestNote").textContent = `Note from ${firstName(who)}: "${request.note}"`;
  }

  form.elements.name.value = request.name;
  form.hidden = false;

  const text = form.elements.text;
  text.addEventListener("input", () => {
    const remaining = 80 - text.value.trim().length;
    $("charCount").textContent = remaining > 0 ? `${remaining} more characters needed` : "";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    completeReference(owner.id, request.id, {
      name: form.elements.name.value.trim(),
      text: text.value.trim(),
    });
    showMessage(
      "Thanks, that's submitted",
      `Your reference is now on ${firstName(who)}'s profile. You can close this page.`,
    );
  });
}

if (!request) {
  showMessage(
    "This link doesn't work anymore",
    "The request may have been canceled, or the link was copied incompletely. Ask the person who sent it for a new one.",
  );
} else if (request.status === "verified") {
  showMessage(
    "You've already done this one",
    `You submitted a reference for ${owner.name} on ${formatDate(request.respondedOn)}. Thanks again.`,
  );
} else {
  showForm();
}
