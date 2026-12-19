const { setQueryParam } = require("../../lib/archiveQuery");

describe("archive URL query updates", () => {
  test("preserves the literal word all in search", () => {
    expect(setQueryParam({ q: "art" }, "q", "all")).toEqual({ q: "all" });
  });

  test("removes the all sentinel from filters", () => {
    expect(setQueryParam({ year: "2024" }, "year", "all")).toEqual({});
  });

  test("removes the grid sentinel from the view query", () => {
    expect(setQueryParam({ view: "timeline" }, "view", "grid")).toEqual({});
  });
});
