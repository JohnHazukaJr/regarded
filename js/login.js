if (currentUser()) location.replace("index.html");

function showForm(id) {
  for (const form of document.querySelectorAll(".auth form")) {
    form.hidden = form.id !== id;
  }
  document.title = `${id === "signUpForm" ? "Create an account" : "Sign in"} | Reguarded`;
  $(id).querySelector("input").focus();
}

// Runs an async form action and shows its error message, if any, inside the form.
function handleSubmit(form, action) {
  const error = form.querySelector(".form-error");
  const button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.textContent = "";
    button.disabled = true;

    const data = Object.fromEntries(new FormData(form));
    try {
      await action(data);
      location.href = "index.html";
    } catch (err) {
      error.textContent = err.message;
      button.disabled = false;
    }
  });
}

document.querySelectorAll("[data-switch]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showForm(link.dataset.switch);
  });
});

handleSubmit($("signInForm"), ({ email, password }) => signIn(email.trim(), password));
handleSubmit($("signUpForm"), ({ name, email, password }) =>
  signUp({ name: name.trim(), email: email.trim(), password }));

$("demoBtn").addEventListener("click", () => {
  signInAsDemo();
  location.href = "index.html";
});

if (location.hash === "#signup") showForm("signUpForm");
