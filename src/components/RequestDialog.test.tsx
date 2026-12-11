// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { Reference } from "../api/types";

const create = vi.fn();
const send = vi.fn();
let isDemo = false;

vi.mock("../lib/supabase", () => ({ supabase: {} }));
vi.mock("../hooks/queries", () => ({
  useCreateRequest: () => ({ mutateAsync: create, isPending: false }),
  useSendRequestEmail: () => ({ mutateAsync: send, isPending: false }),
}));
vi.mock("../auth/useAuth", () => ({ useAuth: () => ({ isDemo }) }));

const { default: RequestDialog } = await import("./RequestDialog");

const saved: Reference = {
  id: "ref-1",
  referee_name: "Dana Whitfield",
  referee_email: "dana@brightline.com",
  relationship: "manager",
  company: "Brightline",
  note: "",
  status: "pending",
  body: null,
  requested_at: "2026-12-10T00:00:00Z",
  responded_at: null,
  last_emailed_at: null,
};

function fillAndSubmit() {
  render(
    <MemoryRouter>
      <RequestDialog open onClose={() => {}} />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Their name"), { target: { value: "Dana Whitfield" } });
  fireEvent.change(screen.getByLabelText("Their work email"), {
    target: { value: "dana@brightline.com" },
  });
  fireEvent.change(screen.getByLabelText("Company"), { target: { value: "Brightline" } });
  fireEvent.submit(screen.getByRole("button", { name: /request/i, hidden: true }));
}

describe("RequestDialog", () => {
  beforeEach(() => {
    create.mockReset().mockResolvedValue(saved);
    send.mockReset().mockResolvedValue("2026-12-10T00:00:01Z");
    isDemo = false;
  });

  it("saves the request, then emails it", async () => {
    fillAndSubmit();
    expect(await screen.findByText(/Request sent to Dana/)).toBeTruthy();
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ referee_email: "dana@brightline.com", relationship: "manager" }),
    );
    expect(send).toHaveBeenCalledWith("ref-1");
  });

  it("falls back to copying the link when the email fails", async () => {
    send.mockRejectedValue(new Error("The email service didn't accept the message."));
    fillAndSubmit();
    expect(await screen.findByText("Request for Dana saved")).toBeTruthy();
    expect(screen.getByText(/didn't accept the message\. Copy Dana's private link/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Copy their link/, hidden: true })).toBeTruthy();
  });

  it("never emails from a demo sandbox", async () => {
    isDemo = true;
    fillAndSubmit();
    expect(await screen.findByText(/Write it as Dana/)).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps the form open with the reason when saving fails", async () => {
    create.mockRejectedValue(new Error("You already have a request waiting on that person."));
    fillAndSubmit();
    expect(await screen.findByText(/already have a request waiting/)).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
  });
});
