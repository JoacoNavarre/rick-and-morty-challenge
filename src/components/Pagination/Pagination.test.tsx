import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("renders nothing when there is a single page", () => {
    const { container } = render(<Pagination label="pages" page={1} totalPages={1} onPageChange={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("disables going back on the first page and moves forward", async () => {
    const onPageChange = vi.fn();
    render(<Pagination label="pages" page={1} totalPages={42} onPageChange={onPageChange} />);

    expect(screen.getByText(/of 42/)).toHaveTextContent("Page 1 of 42");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "First page" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    await userEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(onPageChange).toHaveBeenCalledWith(42);
  });

  it("disables going forward on the last page", async () => {
    const onPageChange = vi.fn();
    render(<Pagination label="pages" page={42} totalPages={42} onPageChange={onPageChange} />);

    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(41);
  });

  it("disables every button while a page is loading", () => {
    render(<Pagination label="pages" page={2} totalPages={3} onPageChange={vi.fn()} disabled />);
    screen.getAllByRole("button").forEach((button) => expect(button).toBeDisabled());
  });
});
