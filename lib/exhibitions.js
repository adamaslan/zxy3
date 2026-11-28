// Data-access helpers for the archive. Everything reads from
// data/exhibitions.js + data/photos.js — the single source of truth.

import exhibitions from "../data/exhibitions";
import photos from "../data/photos";

export function slugifyArtist(nameOrHandle) {
  return (nameOrHandle || "")
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Exhibitions sorted newest first (by start date, then year).
export function getExhibitions() {
  return [...exhibitions].sort((a, b) => {
    const da = a.dates?.start || `${a.year}-01-01`;
    const db = b.dates?.start || `${b.year}-01-01`;
    return db.localeCompare(da);
  });
}

export function getExhibition(slug) {
  return exhibitions.find((e) => e.slug === slug) || null;
}

export function getExhibitionPhotos(slug) {
  return photos
    .filter((p) => p.exhibition === slug)
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Cover photo: the record's own cover, else the first matched photo.
export function getCover(exhibition) {
  if (exhibition.cover) return "/instagram/" + exhibition.cover;
  const ps = getExhibitionPhotos(exhibition.slug);
  return ps.length ? ps[0].src : null;
}

export function getAdjacentExhibitions(slug) {
  const ordered = getExhibitions(); // newest first
  const i = ordered.findIndex((e) => e.slug === slug);
  return {
    newer: i > 0 ? ordered[i - 1] : null,
    older: i >= 0 && i < ordered.length - 1 ? ordered[i + 1] : null,
  };
}

// Related shows: shared artists first, then same type. Up to `limit`.
export function getRelatedExhibitions(slug, limit = 4) {
  const current = getExhibition(slug);
  if (!current) return [];
  const myArtists = new Set(
    [...current.artists, ...current.performers]
      .map((a) => (a.instagram || a.name || "").toLowerCase())
      .filter(Boolean)
  );
  const scored = exhibitions
    .filter((e) => e.slug !== slug)
    .map((e) => {
      const theirArtists = [...e.artists, ...e.performers]
        .map((a) => (a.instagram || a.name || "").toLowerCase())
        .filter(Boolean);
      const shared = theirArtists.filter((a) => myArtists.has(a)).length;
      const sameType = e.type === current.type ? 1 : 0;
      return { e, score: shared * 2 + sameType };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.e);
}

// One record per artist across all exhibitions.
export function getArtists() {
  const map = new Map();
  for (const ex of exhibitions) {
    for (const person of [...ex.artists, ...ex.performers]) {
      const display = person.name || (person.instagram ? "@" + person.instagram : null);
      if (!display) continue;
      const slug = slugifyArtist(person.instagram || person.name);
      if (!map.has(slug)) {
        map.set(slug, {
          slug,
          name: person.name || null,
          instagram: person.instagram || null,
          display,
          roles: new Set(),
          exhibitions: [],
        });
      }
      const rec = map.get(slug);
      if (!rec.name && person.name) {
        rec.name = person.name;
        rec.display = person.name;
      }
      if (!rec.instagram && person.instagram) rec.instagram = person.instagram;
      rec.roles.add(ex.artists.includes(person) ? "artist" : "performer");
      if (!rec.exhibitions.includes(ex.slug)) rec.exhibitions.push(ex.slug);
    }
  }
  return [...map.values()].map((r) => ({ ...r, roles: [...r.roles] }));
}

export function getArtist(slug) {
  return getArtists().find((a) => a.slug === slug) || null;
}

export function getArtistExhibitions(slug) {
  const artist = getArtist(slug);
  if (!artist) return [];
  return getExhibitions().filter((e) => artist.exhibitions.includes(e.slug));
}

// Search titles, descriptions, artist names/handles AND photo captions.
// Returns matching exhibitions with the captions that matched (for
// highlight display). Query is a plain lowercase string.
export function searchExhibitions(q) {
  const query = (q || "").trim().toLowerCase();
  if (!query) return new Map();
  const results = new Map();
  for (const ex of exhibitions) {
    const inTitle = ex.title.toLowerCase().includes(query);
    const inDesc = (ex.description || "").toLowerCase().includes(query);
    const inArtists = [...ex.artists, ...ex.performers].some(
      (a) =>
        (a.name || "").toLowerCase().includes(query) ||
        (a.instagram || "").toLowerCase().includes(query)
    );
    const captionHits = getExhibitionPhotos(ex.slug).filter((p) =>
      p.caption.toLowerCase().includes(query)
    );
    if (inTitle || inDesc || inArtists || captionHits.length) {
      results.set(ex.slug, { inTitle, inDesc, inArtists, captionHits });
    }
  }
  return results;
}

export const ALL_YEARS = [...new Set(exhibitions.map((e) => e.year))].sort((a, b) => b - a);
export const ALL_TYPES = [...new Set(exhibitions.map((e) => e.type))].sort();
