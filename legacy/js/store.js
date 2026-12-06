// Data layer. Everything lives in localStorage for now, so accounts only exist
// in the browser that created them. Swapping this file for API calls is the
// path to a real backend; the pages only talk to the functions below.

const KEYS = {
  users: "reguarded.users",
  session: "reguarded.session",
  refs: (userId) => `reguarded.refs.${userId}`,
};

const DAY = 24 * 60 * 60 * 1000;

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- Users ----------

function getUsers() {
  return read(KEYS.users, []);
}

function saveUsers(users) {
  write(KEYS.users, users);
}

function findUser(predicate) {
  return getUsers().find(predicate) ?? null;
}

function getUserById(id) {
  return findUser((u) => u.id === id);
}

function getUserByUsername(username) {
  const wanted = username.toLowerCase();
  return findUser((u) => u.username === wanted);
}

function usernameFrom(name) {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24) || "user";
  let candidate = base;
  for (let n = 2; getUserByUsername(candidate); n++) candidate = base + n;
  return candidate;
}

// Not real security: a static site can't protect a password. This only keeps
// plain text out of localStorage until auth moves to a server.
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function signUp({ name, email, password }) {
  email = email.toLowerCase();
  if (findUser((u) => u.email === email)) {
    throw new Error("An account with that email already exists.");
  }

  const user = {
    id: newId(),
    name,
    email,
    username: usernameFrom(name),
    headline: "",
    location: "",
    passwordHash: await hashPassword(password),
    createdOn: today(),
    views: [],
  };
  saveUsers([...getUsers(), user]);
  startSession(user.id);
  return user;
}

async function signIn(email, password) {
  const user = findUser((u) => u.email === email.toLowerCase());
  if (!user || user.passwordHash !== (await hashPassword(password))) {
    throw new Error("That email and password don't match.");
  }
  startSession(user.id);
  return user;
}

function startSession(userId) {
  localStorage.setItem(KEYS.session, userId);
}

function signOut() {
  localStorage.removeItem(KEYS.session);
}

function currentUser() {
  const id = localStorage.getItem(KEYS.session);
  return id ? getUserById(id) : null;
}

function updateUser(id, changes) {
  const users = getUsers();
  const user = users.find((u) => u.id === id);

  if (changes.username !== undefined) {
    changes.username = changes.username.toLowerCase();
    if (users.some((u) => u.id !== id && u.username === changes.username)) {
      throw new Error("That profile link is already taken.");
    }
  }
  if (changes.email !== undefined) {
    changes.email = changes.email.toLowerCase();
    if (users.some((u) => u.id !== id && u.email === changes.email)) {
      throw new Error("Another account already uses that email.");
    }
  }

  Object.assign(user, changes);
  saveUsers(users);
  return user;
}

function deleteUser(id) {
  saveUsers(getUsers().filter((u) => u.id !== id));
  localStorage.removeItem(KEYS.refs(id));
  signOut();
}

function recordProfileView(userId) {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) return;
  user.views.push(Date.now());
  saveUsers(users);
}

// ---------- References ----------

function loadReferences(userId) {
  return read(KEYS.refs(userId), []);
}

function saveReferences(userId, list) {
  write(KEYS.refs(userId), list);
}

function addRequest(userId, { name, email, relationship, company, note }) {
  const list = loadReferences(userId);
  const ref = {
    id: newId(),
    name,
    email,
    relationship,
    company,
    note,
    status: "pending",
    requestedOn: today(),
  };
  saveReferences(userId, [ref, ...list]);
  return ref;
}

function removeReference(userId, refId) {
  saveReferences(userId, loadReferences(userId).filter((r) => r.id !== refId));
}

// Called from the referee's side once they submit their reference.
function completeReference(userId, refId, { name, text }) {
  const list = loadReferences(userId);
  const ref = list.find((r) => r.id === refId);
  Object.assign(ref, { name, text, status: "verified", respondedOn: today() });
  saveReferences(userId, list);
  return ref;
}

// ---------- Demo account ----------

function daysAgo(n) {
  return new Date(Date.now() - n * DAY).toISOString().slice(0, 10);
}

function demoViews() {
  // Views per 3-day bucket, oldest first, covering the last 60 days.
  const perBucket = [1, 1, 2, 1, 3, 2, 4, 3, 5, 4, 1, 2, 2, 4, 3, 6, 7, 5, 7, 5];
  const views = [];
  perBucket.forEach((count, i) => {
    const bucketStart = Date.now() - (60 - i * 3) * DAY;
    for (let j = 0; j < count; j++) views.push(bucketStart + (j + 1) * (DAY / 2));
  });
  return views;
}

function signInAsDemo() {
  let demo = getUserByUsername("alexmorgan");

  if (!demo) {
    demo = {
      id: "demo",
      name: "Alex Morgan",
      email: "demo@reguarded.me",
      username: "alexmorgan",
      headline: "Operations and logistics",
      location: "Lubbock, TX",
      passwordHash: "",
      createdOn: daysAgo(200),
      views: demoViews(),
    };
    saveUsers([...getUsers(), demo]);

    saveReferences(demo.id, [
      {
        id: newId(),
        name: "Priya Natarajan",
        email: "priya.n@example.com",
        relationship: "Manager",
        company: "Campus Rec Center",
        status: "pending",
        requestedOn: daysAgo(8),
      },
      {
        id: newId(),
        name: "Marcus Lee",
        email: "marcus.lee@example.com",
        relationship: "Coworker",
        company: "Brightline Logistics",
        status: "verified",
        requestedOn: daysAgo(187),
        respondedOn: daysAgo(178),
        text: "I sat next to Alex for most of 2025. Alex picked up our routing software faster than anyone on the team and ended up writing the training notes the rest of us still use.",
      },
      {
        id: newId(),
        name: "Dana Whitfield",
        email: "dana.whitfield@example.com",
        relationship: "Manager",
        company: "Brightline Logistics",
        status: "verified",
        requestedOn: daysAgo(187),
        respondedOn: daysAgo(184),
        text: "Alex ran our dispatch scheduling for two years and was the person everyone went to when a route fell apart. Reliable, calm under pressure, and good at explaining problems to people outside the team. I'd hire Alex again without hesitation.",
      },
    ]);
  }

  startSession(demo.id);
  return demo;
}
