const me = requireUser();

const FIELDS = ["name", "headline", "location", "username", "email"];

function fillForm(form) {
  for (const field of FIELDS) form.elements[field].value = me[field] ?? "";
}

function setUpProfileForm() {
  const form = $("profileForm");
  const error = form.querySelector(".form-error");
  fillForm(form);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    error.textContent = "";

    const changes = {};
    for (const field of FIELDS) changes[field] = form.elements[field].value.trim();

    try {
      Object.assign(me, updateUser(me.id, changes));
      renderShell(me);
      showToast("Saved");
    } catch (err) {
      error.textContent = err.message;
    }
  });
}

if (me) {
  renderShell(me);
  setUpProfileForm();

  $("signOutBtn").addEventListener("click", () => {
    signOut();
    location.href = "login.html";
  });

  $("deleteBtn").addEventListener("click", () => {
    const typed = prompt(`This deletes your account and all of your references.\nType your email (${me.email}) to confirm.`);
    if (typed === null) return;
    if (typed.trim().toLowerCase() !== me.email) {
      showToast("Email didn't match. Nothing was deleted.");
      return;
    }
    deleteUser(me.id);
    location.href = "login.html";
  });
}
