const { extractArtworkBy } = require("../../lib/photoMetadata");

describe("extractArtworkBy", () => {
  test.each([
    ["see work by @lizzyfinn tomorrow with performances by @oslowxo", "@lizzyfinn"],
    ["see works by @inevitable_heat_death with music by @oslowxo", "@inevitable_heat_death"],
    ["works from a group exhibition by @artist with music by @performer", "@artist"],
    ["work from group exhibition “Horizonality” by:\n@theophilusgaffney and music by @performer", "@theophilusgaffney"],
    ["work from group exhibition “Entropy Studies” by Jonah James Romm with DJ sets by @rrubyjoan", null],
  ])("keeps the artist named in %s", (caption, expected) => {
    expect(extractArtworkBy(caption)).toBe(expected);
  });

  test("does not treat a performer credit as artwork attribution", () => {
    expect(extractArtworkBy("performances by @oslowxo at ZXY Gallery")).toBeNull();
  });
});
