import { describe, expect, it } from "vitest";
import { profileStrength } from "./strength";

describe("profileStrength", () => {
  it("starts a brand new profile at 0% with the headline as the next step", () => {
    const result = profileStrength({ headline: null, location: null, verifiedCount: 0 });
    expect(result.percent).toBe(0);
    expect(result.next?.hint).toMatch(/headline/);
  });

  it("treats whitespace-only fields as empty", () => {
    const result = profileStrength({ headline: "  ", location: "", verifiedCount: 0 });
    expect(result.percent).toBe(0);
  });

  it("asks for references once the profile details are filled in", () => {
    const result = profileStrength({
      headline: "Barista",
      location: "Lubbock, TX",
      verifiedCount: 1,
    });
    expect(result.percent).toBe(50);
    expect(result.next?.hint).toBe("Add 2 more verified references to reach 3");
    expect(result.next?.action).toEqual({ label: "Request one", request: true });
  });

  it("is complete at three verified references", () => {
    const result = profileStrength({
      headline: "Barista",
      location: "Lubbock, TX",
      verifiedCount: 3,
    });
    expect(result.percent).toBe(100);
    expect(result.next).toBeNull();
  });

  it("doesn't go past 100% with extra references", () => {
    expect(profileStrength({ headline: "a", location: "b", verifiedCount: 7 }).percent).toBe(100);
  });
});
