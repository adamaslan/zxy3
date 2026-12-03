// Placeholder artist data for the redesigned artist pages. Replace with real records from the gallery.
// Names, text and images are placeholders (same as design/artist-pages-mockup/).
export const PLACEHOLDER_ARTIST = {
  name: "Artist Name",
  nationality: "Nationality, 19XX-20XX",
  bio: [
    "Artist Name (placeholder biography) was born in [city, year] and lives and works in [city]. Their work moves between [medium] and [medium], and has been shown at ZXY Gallery and elsewhere. Replace this paragraph with the artist's real biography supplied by the gallery.",
    "A second paragraph can cover training, influences and collections.",
  ],
  photoCaption: "Artist Name, Work Title, 20XX",
  works: Array.from({ length: 8 }, (_, i) => ({ title: `Series ${i + 1}, 20XX` })),
  exhibitions: [
    { year: "2026", title: "Exhibition Title, ZXY Gallery, Brooklyn, NY" },
    { year: "2025", title: "Exhibition Title, Gallery Name, City" },
    { year: "2024", title: "Exhibition Title, Gallery Name, City" },
    { year: "2023", title: "Exhibition Title, Gallery Name, City" },
  ],
  press: [
    { title: "Article title goes here", meta: "Outlet, Month DD, 2026" },
    { title: "Article title goes here", meta: "Outlet, Month DD, 2026" },
  ],
};
