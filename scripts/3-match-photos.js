#!/usr/bin/env node
/*
 * Matches photos from public/instagram/manifest.json to exhibition records
 * in data/exhibitions.js, using each record's `match` rules:
 *   keywords: lowercase strings, any must appear in the caption
 *   handles:  instagram handles mentioned in the caption
 *   from/to:  optional YYYY-MM-DD window the post date must fall in
 *
 * A photo is assigned only when it matches exactly one exhibition.
 * Photos matching zero or several exhibitions stay unmatched and are
 * printed for manual review — per Adam's instruction, we ask rather
 * than guess. Assignments can be fixed in the OVERRIDES map below.
 *
 * Writes data/photos.js. Run: node scripts/match-photos.js
 */

const fs = require("fs");
const path = require("path");

const manifest = require("../public/instagram/manifest.json");
const exhibitions = require("../data/exhibitions.js").default;

// Manual assignments for photos whose captions don't name the show,
// reviewed one by one against caption text and dates. Key: file name.
// null means "reviewed, intentionally unmatched".
const OVERRIDES = {
  // Spatial Directionality closing-week posts (closing Oct 26, 2025)
  "2025-10-23_18090905794682246.jpg": "spatial-directionality",
  "2025-10-22_18150216529419358.jpg": "spatial-directionality",
  "2025-10-19_18100331725636931.jpg": "spatial-directionality",
  // Julio Williams work post during Mayoween's run (he is a Mayoween artist)
  "2024-11-13_17870058270234119.jpg": "mayoween",
  // Roof-event teaser for the Wednesday Aug 14, 2024 show = SPREE
  "2024-08-08_17992766426672791.jpg": "spree",
  // "Our next exhibition is this Friday" = Atonement II opening Oct 6, 2023
  "2023-10-02_18004692644014222.jpg": "atonement-ii",
  "2023-09-21_17994401798212774.jpg": "atonement-ii",
  // Ambient meditation event during Invoking Pizza's run
  "2023-02-12_17953018922300202.jpg": "invoking-pizza",
  // "Our current exhibition with Emily Rose Wright" (multi-candidate)
  "2022-12-12_18269272597101150.jpg": "antechamber",
  // "from our last show" posted during Natural Ephemera's run
  "2022-10-19_18059711848341546.jpg": "natural-ephemera",
  // Christina (Zhenyuan) Shi "from our last exhibition" = Supportive Conformation
  "2022-06-23_17951118397939907.jpg": "supportive-conformation",
  // "Opening at 630 tomorrow" = *Mei- (1) + *Mei- (2) opening Feb 26, 2022
  "2022-02-25_18207435958125851.jpg": "mei-1-mei-2",
  // "tomorrow from 7-9 pm" = Expansion of Practice opening June 12, 2021
  "2021-06-11_17857020485564885.jpg": "expansion-of-practice",
  // Roof flyer + save-the-date for Process/Progress opening Sept 19, 2020
  "2020-09-18_17844421799378673.jpg": "process-progress",
  "2020-09-09_18101708851172871.jpg": "process-progress",
};

function inWindow(date, from, to) {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

function matches(photo, ex) {
  const m = ex.match || {};
  if (!inWindow(photo.date, m.from, m.to)) return false;
  const caption = (photo.caption || "").toLowerCase();
  const kw = (m.keywords || []).some((k) => caption.includes(k));
  const hd = (m.handles || []).some((h) => caption.includes("@" + h.toLowerCase()));
  return kw || hd;
}

// Extract a photo/video credit from a caption: "📷: @x", "📸: @y",
// "Photo by @z", "Video by: Name", "flyer by @w"
function extractCredit(caption) {
  if (!caption) return null;
  let m = caption.match(/[📷📸]\s*:?\s*@([A-Za-z0-9._]+)/);
  if (m) return "@" + m[1];
  m = caption.match(/(?:photo|video|flyer)\s+by:?\s*@([A-Za-z0-9._]+)/i);
  if (m) return "@" + m[1];
  m = caption.match(/video\s+by:?\s*([A-Z][a-z]+ [A-Z][a-z]+)/);
  if (m) return m[1];
  return null;
}

// Extract "work by @x" artwork attribution from a caption
function extractArtworkBy(caption) {
  if (!caption) return null;
  const m = caption.match(/work(?:s)?\s+(?:from|by)\s+(?:group exhibition\s+)?[“"]?[^\n]*?\bby:?\s*@([A-Za-z0-9._]+)/i)
    || caption.match(/work by @([A-Za-z0-9._]+)/i);
  return m ? "@" + m[1] : null;
}

const assigned = [];
const unmatched = [];
const multi = [];

for (const photo of manifest.photos) {
  const hit = exhibitions.filter((ex) => matches(photo, ex));
  let slug = null;
  let how = null;
  if (Object.prototype.hasOwnProperty.call(OVERRIDES, photo.file)) {
    slug = OVERRIDES[photo.file];
    how = "override";
  } else if (hit.length === 1) {
    slug = hit[0].slug;
    how = "rule";
  } else if (hit.length > 1) {
    multi.push({ file: photo.file, date: photo.date, candidates: hit.map((h) => h.slug) });
  }
  const rec = {
    file: photo.file,
    src: "/instagram/" + photo.file,
    url: photo.url,
    date: photo.date,
    mediaType: photo.media_type,
    author: photo.author,
    caption: photo.caption || "",
    credit: extractCredit(photo.caption),
    artworkBy: extractArtworkBy(photo.caption),
    exhibition: slug,
  };
  if (slug) assigned.push(rec);
  else if (!multi.find((mm) => mm.file === photo.file)) unmatched.push(rec);
  else unmatched.push(rec);
}

// Report
const byEx = {};
for (const r of assigned) byEx[r.exhibition] = (byEx[r.exhibition] || 0) + 1;
console.log("== assignment counts ==");
for (const ex of exhibitions) console.log(String(byEx[ex.slug] || 0).padStart(3), ex.slug);
console.log("\n== multi-candidate (left unmatched) ==");
multi.forEach((mm) => console.log(mm.date, mm.file, "->", mm.candidates.join(", ")));
console.log("\n== unmatched ==");
unmatched.forEach((r) => console.log(r.date, r.file, "|", (r.caption || "").replace(/\n/g, " ").slice(0, 90)));

const out =
  "// GENERATED by scripts/match-photos.js from public/instagram/manifest.json.\n" +
  "// Do not edit by hand; fix match rules in data/exhibitions.js or OVERRIDES\n" +
  "// in scripts/match-photos.js and re-run.\n\n" +
  "const photos = " + JSON.stringify([...assigned, ...unmatched], null, 1) + ";\n\nexport default photos;\n";

fs.writeFileSync(path.join(__dirname, "../data/photos.js"), out);
console.log("\nwrote data/photos.js:", assigned.length, "matched,", unmatched.length, "unmatched");
