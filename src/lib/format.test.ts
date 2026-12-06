import { describe, expect, it } from "vitest";
import { firstName, formatDate, greetingFor, initials, plural } from "./format";

describe("plural", () => {
  it("only adds an s when the count isn't 1", () => {
    expect(plural(1, "reference")).toBe("1 reference");
    expect(plural(0, "reference")).toBe("0 references");
    expect(plural(3, "reference")).toBe("3 references");
  });
});

describe("formatDate", () => {
  it("doesn't shift date-only values to the previous day", () => {
    expect(formatDate("2026-06-05")).toBe("Jun 5, 2026");
  });
});

describe("initials", () => {
  it("uses the first two words", () => {
    expect(initials("Alex Morgan")).toBe("AM");
    expect(initials("  mary   ann  lee ")).toBe("MA");
    expect(initials("Cher")).toBe("C");
  });
});

describe("firstName", () => {
  it("trims and takes the first word", () => {
    expect(firstName("  Jordan Rivera")).toBe("Jordan");
  });
});

describe("greetingFor", () => {
  it("changes at noon and 6pm", () => {
    expect(greetingFor(11)).toBe("Good morning");
    expect(greetingFor(12)).toBe("Good afternoon");
    expect(greetingFor(18)).toBe("Good evening");
  });
});
