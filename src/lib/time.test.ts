import { describe, expect, it } from "vitest";
import { canResend, timeAgo } from "./time";

const now = new Date("2026-12-10T12:00:00Z").getTime();
const ago = (ms: number) => new Date(now - ms).toISOString();
const HOUR = 36e5;

describe("timeAgo", () => {
  it("rounds to the nearest sensible unit", () => {
    expect(timeAgo(ago(10_000), now)).toBe("just now");
    expect(timeAgo(ago(60_000), now)).toBe("1 minute ago");
    expect(timeAgo(ago(3 * HOUR), now)).toBe("3 hours ago");
    expect(timeAgo(ago(49 * HOUR), now)).toBe("2 days ago");
  });
});

describe("canResend", () => {
  it("allows a first send and waits a day between sends", () => {
    expect(canResend(null, now)).toBe(true);
    expect(canResend(ago(23 * HOUR), now)).toBe(false);
    expect(canResend(ago(24 * HOUR), now)).toBe(true);
  });
});
