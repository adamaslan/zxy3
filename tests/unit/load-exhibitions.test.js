const { loadExhibitions } = require("../../lib/loadExhibitions");

describe("loadExhibitions", () => {
  test("loads the ESM data file from the CommonJS photo matcher", () => {
    const exhibitions = loadExhibitions();

    expect(exhibitions.length).toBeGreaterThan(0);
    expect(exhibitions[0].slug).toBeTruthy();
  });
});
