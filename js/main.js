const me = requireUser();

const GOAL = 3; // references most employers ask for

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
  $("greeting").textContent = `${greetingFor(now.getHours())}, ${firstName(me.name)}.`;
}

// Each step is worth points toward 100%. The first unfinished one is shown as the next thing to do.
function profileSteps(verified) {
  const refStep = (n) => ({
    done: verified >= n,
    points: 25,
    hint: verified === 0
      ? "Request your first reference"
      : `Add ${plural(GOAL - verified, "more verified reference")} to reach ${GOAL}`,
    action: { label: "Request one", invite: true },
  });

  return [
    { done: Boolean(me.headline), points: 15, hint: "Add a headline so employers know what you do", action: { label: "Edit profile", href: "settings.html" } },
    { done: Boolean(me.location), points: 10, hint: "Add where you're based", action: { label: "Edit profile", href: "settings.html" } },
    refStep(1),
    refStep(2),
    refStep(3),
  ];
}

function renderStrength(verified) {
  const steps = profileSteps(verified);
  const pct = steps.filter((s) => s.done).reduce((sum, s) => sum + s.points, 0);
  const next = steps.find((s) => !s.done);

  $("strengthPct").textContent = `${pct}%`;
  $("strengthBar").style.width = `${pct}%`;
  $("strengthNote").textContent =
    pct === 100 ? "Your profile has everything employers usually ask for."
    : pct >= 60 ? "You're close. One or two more steps."
    : "A few steps and your profile is ready to share.";

  const action = $("strengthAction");
  $("strengthFoot").classList.toggle("is-complete", !next);
  if (!next) {
    $("strengthHint").textContent = "Profile complete";
    action.hidden = true;
    return;
  }

  $("strengthHint").textContent = next.hint;
  action.hidden = false;
  action.innerHTML = `${next.action.label} &rarr;`;
  action.href = next.action.href ?? "#";
  action.onclick = next.action.invite
    ? (e) => { e.preventDefault(); openRequestDialog(); }
    : null;
}

function renderCounts() {
  const refs = loadReferences(me.id);
  const verified = refs.filter((r) => r.status === "verified").length;
  const pending = refs.length - verified;

  $("verifiedCount").textContent = verified;
  $("pendingCount").textContent = pending;

  if (refs.length === 0) {
    $("summary").textContent = "You don't have any references yet. Start by asking someone you've worked with.";
  } else {
    const waiting = pending === 1 ? "request waiting" : "requests waiting";
    $("summary").textContent =
      `You have ${plural(verified, "verified reference")} and ${pending} ${waiting} on a reply.`;
  }

  renderStrength(verified);
}

// Ten 3-day buckets covering the last 30 days, oldest first.
function viewBuckets(views) {
  const now = Date.now();
  const buckets = Array(10).fill(0);
  for (const t of views) {
    const age = Math.floor((now - t) / (3 * DAY));
    if (age >= 0 && age < 10) buckets[9 - age]++;
  }
  return buckets;
}

function renderViews() {
  const now = Date.now();
  const last30 = me.views.filter((t) => now - t < 30 * DAY).length;
  const prior30 = me.views.filter((t) => now - t >= 30 * DAY && now - t < 60 * DAY).length;

  $("viewsCount").textContent = last30;

  const delta = $("viewsDelta");
  if (prior30 > 0) {
    const change = Math.round(((last30 - prior30) / prior30) * 100);
    delta.textContent = `${change >= 0 ? "+" : ""}${change}%`;
    delta.classList.toggle("is-down", change < 0);
  }
  delta.hidden = prior30 === 0;

  const buckets = viewBuckets(me.views);
  const max = Math.max(1, ...buckets);
  $("sparkbars").innerHTML = buckets
    .map((n) => `<span style="height:${Math.max(6, Math.round((n / max) * 100))}%"></span>`)
    .join("");
}

if (me) {
  renderShell(me);
  renderHeader();
  renderCounts();
  renderViews();

  $("profileLink").textContent = profileDisplayUrl(me);
  $("profileLink").href = profileHref(me);
  $("copyBtn").addEventListener("click", () => copyText(profileHref(me), "Profile link copied"));
  setUpRequestDialog(me, renderCounts);
}
