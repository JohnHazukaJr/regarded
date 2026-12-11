import { describe, expect, it } from "vitest";
import { isValidEmail, referenceLength, referenceProblem } from "./validation";

describe("isValidEmail", () => {
  it("accepts ordinary addresses", () => {
    expect(isValidEmail("dana@brightline.com")).toBe(true);
    expect(isValidEmail("  first.last+tag@mail.co.uk ")).toBe(true);
  });

  it("rejects addresses the database would refuse", () => {
    // The browser's own email check allows "a@b"; the database needs a dot.
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("no-at-sign.com")).toBe(false);
    expect(isValidEmail("two@@signs.com")).toBe(false);
    expect(isValidEmail("spa ce@x.com")).toBe(false);
  });
});

describe("referenceProblem", () => {
  it("counts length after trimming, like the server", () => {
    const padded = `   ${"a".repeat(79)}    `;
    expect(referenceLength(padded)).toBe(79);
    expect(referenceProblem(padded)).toMatch(/Add 1 more character\./);
  });

  it("accepts 80 to 3000 characters", () => {
    expect(referenceProblem("a".repeat(80))).toBeNull();
    expect(referenceProblem("a".repeat(3000))).toBeNull();
    expect(referenceProblem("a".repeat(3001))).toMatch(/under 3,000/);
  });
});
