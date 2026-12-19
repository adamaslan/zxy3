const { extractArtworkBy } = require("../../lib/photoMetadata");

describe("extractArtworkBy", () => {
  test.each([
    ["see work by @lizzyfinn tomorrow with performances by @oslowxo", "@lizzyfinn"],
    ["see works by @inevitable_heat_death with music by @oslowxo", "@inevitable_heat_death"],
    ["works from a group exhibition by @artist with music by @performer", "@artist"],
    ["work from group exhibition “Horizonality” by:\n@theophilusgaffney and music by @performer", null],
    ["work from group exhibition “Entropy Studies” by Jonah James Romm with DJ sets by @rrubyjoan", null],
  ])("keeps the artist named in %s", (caption, expected) => {
    expect(extractArtworkBy(caption)).toBe(expected);
  });

  test("does not treat a performer credit as artwork attribution", () => {
    expect(extractArtworkBy("performances by @oslowxo at ZXY Gallery")).toBeNull();
  });

  test("does not turn a multi-artist roster into a singular credit", () => {
    expect(extractArtworkBy("work by: @artist_one @artist_two at ZXY Gallery")).toBeNull();
  });

  test("does not treat a listed flyer artist as the flyer credit", () => {
    expect(extractArtworkBy("works by:\n@artist_one\n@artist_two\nFlyer by @designer")).toBeNull();
  });
});
