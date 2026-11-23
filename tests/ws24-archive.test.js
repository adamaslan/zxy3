/**
 * @jest-environment jsdom
 */
// WS24 HB-ZXY-ARCHIVE-01: accessible labels, trimmed search, clear-all reset.
import { render, screen, fireEvent, within } from "@testing-library/react";
import Archive from "../pages/posts/archive";

jest.mock("../components/layout", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

function shownCount() {
  const text = screen.getByText(/^\d+ shows?$/).textContent;
  return Number(text.split(" ")[0]);
}

describe("archive filters", () => {
  test("search, year and type controls have accessible names", () => {
    render(<Archive />);
    screen.getByRole("textbox", { name: /search shows or artists/i });
    screen.getByRole("combobox", { name: /filter by year/i });
    screen.getByRole("combobox", { name: /filter by type/i });
  });

  test("search ignores surrounding whitespace", () => {
    render(<Archive />);
    const full = shownCount();
    fireEvent.change(screen.getByRole("textbox", { name: /search/i }), {
      target: { value: "   Horizonality   " },
    });
    expect(shownCount()).toBe(1);
    expect(shownCount()).toBeLessThan(full);
  });

  test("clear-all restores the full source count and empties every control", () => {
    render(<Archive />);
    const full = shownCount();
    fireEvent.change(screen.getByRole("textbox", { name: /search/i }), {
      target: { value: "zzz-no-match" },
    });
    expect(shownCount()).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: /clear all filters/i }));
    expect(shownCount()).toBe(full);
    expect(screen.getByRole("textbox", { name: /search/i }).value).toBe("");
    expect(screen.getByRole("combobox", { name: /filter by year/i }).value).toBe("all");
    expect(screen.getByRole("combobox", { name: /filter by type/i }).value).toBe("all");
  });

  test("search, year and type intersect", () => {
    render(<Archive />);
    fireEvent.change(screen.getByRole("combobox", { name: /filter by year/i }), {
      target: { value: "2025" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: /filter by type/i }), {
      target: { value: "Group Exhibition" },
    });
    const yearAndType = shownCount();
    fireEvent.change(screen.getByRole("textbox", { name: /search/i }), {
      target: { value: "horizonality" },
    });
    expect(shownCount()).toBeLessThanOrEqual(yearAndType);
    expect(shownCount()).toBe(1);
  });
});
