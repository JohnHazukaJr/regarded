import { describe, expect, it, vi } from "vitest";

// The module under test imports the client, which throws without env vars.
vi.mock("../lib/supabase", () => ({ supabase: {} }));

const { requestErrorMessage } = await import("./references");

describe("requestErrorMessage", () => {
  it("explains a duplicate request", () => {
    expect(requestErrorMessage({ code: "23505", message: "duplicate key" })).toMatch(
      /already have a request/,
    );
  });

  it("passes through messages the database wrote for people", () => {
    const message = "You can't request a reference from your own email address.";
    expect(requestErrorMessage({ code: "P0001", message })).toBe(message);
  });

  it("points at the email when that check fails", () => {
    expect(
      requestErrorMessage({
        code: "23514",
        message: 'violates check constraint "job_references_referee_email_check"',
      }),
    ).toMatch(/email address/);
  });

  it("falls back to a connection hint", () => {
    expect(requestErrorMessage({ message: "Failed to fetch" })).toMatch(/connection/);
  });
});
