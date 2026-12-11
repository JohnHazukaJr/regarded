// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ConfirmDialog from "./ConfirmDialog";

function setup(props: Partial<Parameters<typeof ConfirmDialog>[0]> = {}) {
  const onConfirm = vi.fn();
  const onClose = vi.fn();
  render(
    <ConfirmDialog
      open
      title="Delete your account?"
      confirmLabel="Delete account"
      onConfirm={onConfirm}
      onClose={onClose}
      {...props}
    >
      This can't be undone.
    </ConfirmDialog>,
  );
  return { onConfirm, onClose };
}

describe("ConfirmDialog", () => {
  it("confirms and closes", async () => {
    const { onConfirm, onClose } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("stays disabled until the required text is typed", () => {
    const { onConfirm } = setup({ requireText: "me@example.com" });
    const button = screen.getByRole("button", { name: "Delete account" });
    expect(button).toHaveProperty("disabled", true);

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "ME@example.com " } });
    expect(button).toHaveProperty("disabled", false);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("shows the error and stays open when confirming fails", async () => {
    const { onClose } = setup({
      onConfirm: () => Promise.reject(new Error("Couldn't delete the account.")),
    });
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    expect(await screen.findByRole("alert", { hidden: true })).toHaveProperty(
      "textContent",
      "Couldn't delete the account.",
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
