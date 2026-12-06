// Everything is kept in localStorage until there's a real backend.
const STORAGE_KEY = "reguarded.references";

const sampleReferences = [
  {
    id: "r1",
    name: "Dana Whitfield",
    email: "dana.whitfield@example.com",
    relationship: "Manager",
    company: "Brightline Logistics",
    status: "verified",
    requestedOn: "2026-06-02",
    respondedOn: "2026-06-05",
    text: "Alex ran our dispatch scheduling for two years and was the person everyone went to when a route fell apart. Reliable, calm under pressure, and good at explaining problems to people outside the team. I'd hire Alex again without hesitation.",
  },
  {
    id: "r2",
    name: "Marcus Lee",
    email: "marcus.lee@example.com",
    relationship: "Coworker",
    company: "Brightline Logistics",
    status: "verified",
    requestedOn: "2026-06-02",
    respondedOn: "2026-06-11",
    text: "I sat next to Alex for most of 2025. Alex picked up our routing software faster than anyone on the team and ended up writing the training notes the rest of us still use.",
  },
  {
    id: "r3",
    name: "Priya Natarajan",
    email: "priya.n@example.com",
    relationship: "Manager",
    company: "Campus Rec Center",
    status: "pending",
    requestedOn: "2026-11-28",
  },
];

function loadReferences() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(sampleReferences);
  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(sampleReferences);
  }
}

function saveReferences(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function addRequest({ name, email, relationship, company, note }) {
  const list = loadReferences();
  list.unshift({
    id: `r${Date.now()}`,
    name,
    email,
    relationship,
    company,
    note,
    status: "pending",
    requestedOn: new Date().toISOString().slice(0, 10),
  });
  saveReferences(list);
}

function removeReference(id) {
  saveReferences(loadReferences().filter((r) => r.id !== id));
}
