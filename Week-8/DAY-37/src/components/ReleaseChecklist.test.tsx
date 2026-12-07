import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { ReleaseGate } from "../types.ts";
import { ReleaseChecklist } from "./ReleaseChecklist.tsx";

const SAMPLE_GATES: readonly ReleaseGate[] = [
  {
    id: "g-1",
    title: "Verify TypeScript compilation",
    owner: "Jay",
    passed: true
  },
  {
    id: "g-2",
    title: "Check keyboard navigation",
    owner: "Ketaki",
    passed: false
  }
];

describe("ReleaseChecklist", () => {
  it("renders initial gate summary and items", () => {
    render(<ReleaseChecklist initialGates={SAMPLE_GATES} />);

    expect(screen.getByRole("status")).toHaveTextContent("1 of 2 Gates Verified");
    expect(screen.getByText("Verify TypeScript compilation")).toBeInTheDocument();
    expect(screen.getByText("Check keyboard navigation")).toBeInTheDocument();
  });

  it("shows validation feedback when submitting short inputs", async () => {
    const user = userEvent.setup();
    render(<ReleaseChecklist initialGates={SAMPLE_GATES} />);

    await user.click(screen.getByRole("button", { name: "Add Gate" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Gate title must be at least 3 characters."
    );
  });

  it("adds a new verification gate and resets form fields", async () => {
    const user = userEvent.setup();
    render(<ReleaseChecklist initialGates={SAMPLE_GATES} />);

    const titleInput = screen.getByLabelText("Verification step");
    const ownerInput = screen.getByLabelText("Gate owner");

    await user.type(titleInput, "Run Vitest unit suite");
    await user.type(ownerInput, "Vedant");
    await user.click(screen.getByRole("button", { name: "Add Gate" }));

    expect(screen.getByText("Run Vitest unit suite")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 of 3 Gates Verified");
    expect(titleInput).toHaveValue("");
    expect(ownerInput).toHaveValue("");
  });

  it("toggles gate completion and removes gates", async () => {
    const user = userEvent.setup();
    render(<ReleaseChecklist initialGates={SAMPLE_GATES} />);

    const approveBtn = screen.getByRole("button", {
      name: "Approve Check keyboard navigation"
    });
    await user.click(approveBtn);

    expect(screen.getByRole("status")).toHaveTextContent("2 of 2 Gates Verified");

    const removeBtn = screen.getByRole("button", {
      name: "Remove Verify TypeScript compilation"
    });
    await user.click(removeBtn);

    expect(
      screen.queryByText("Verify TypeScript compilation")
    ).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 of 1 Gates Verified");
  });

  it("toggles the QA policy guidelines using useToggle", async () => {
    const user = userEvent.setup();
    render(<ReleaseChecklist initialGates={SAMPLE_GATES} />);

    const togglePolicyBtn = screen.getByRole("button", { name: "Show QA Policy" });
    expect(togglePolicyBtn).toHaveAttribute("aria-expanded", "false");

    await user.click(togglePolicyBtn);

    expect(
      screen.getByText(/Every release requires zero TypeScript compiler errors/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Hide QA Policy" })
    ).toHaveAttribute("aria-expanded", "true");
  });
});