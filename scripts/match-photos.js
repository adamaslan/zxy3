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
//
// Assignment standard: a photo is matched only when its caption supports
// the pictured content belonging to that show - the caption ties the work
// to the show ("from our last show X", "work by Y for our show X"), or the
// post is the show's own announcement/flyer, or it shows a rostered
// artist's work during the show's run. Captions that attribute the
// pictured work to a different show ("from our last show" while announcing
// the next one) do NOT support a match and stay unmatched.
const OVERRIDES = {
  // Spatial Directionality closing-week posts (closing Oct 26, 2025)
  "2025-10-23_18090905794682246.jpg": "spatial-directionality",
  "2025-10-22_18150216529419358.jpg": "spatial-directionality",
  "2025-10-19_18100331725636931.jpg": "spatial-directionality",
  // Julio Williams work post while Mayoween was open by appointment
  // (he is a rostered Mayoween artist per the 2024-10-31 caption)
  "2024-11-13_17870058270234119.jpg": "mayoween",
  // "work by @emily.maccloud.. Our next exhibition is this Friday" posted
  // 2023-10-02, four days before Atonement II opened Oct 6, 2023; she is a
  // rostered Atonement II artist, so this is a pre-opening teaser.
  "2023-10-02_18004692644014222.jpg": "atonement-ii",
  // "work by @julio.cesar.williams stay tuned" (2023-09-21): he is not in
  // Atonement II's roster and the caption names no show; removed.
  "2023-09-21_17994401798212774.jpg": null,
  // "Work by @gunlagoon" (2024-08-08): Adam's Dec 7 CSV assigns this post
  // to Euphoric Vestiges with artist Gunner Dongieux (gunlagoon).
  "2024-08-08_17992766426672791.jpg": "euphoric-vestiges",
  // Ambient meditation event during Invoking Pizza's run
  "2023-02-12_17953018922300202.jpg": "invoking-pizza",
  // "Our current exhibition with Emily Rose Wright" (multi-candidate)
  "2022-12-12_18269272597101150.jpg": "antechamber",
  // "@vernaestes from our last show" (2022-10-19): the last show is not
  // named in the caption and vernaestes is not in any roster; removed.
  "2022-10-19_18059711848341546.jpg": null,
  // "The enchanting work of @ffawo from our last show. Our next show
  // 'Sea Friends'..." (2022-10-22): Adam's Dec 7 CSV assigns this post to
  // Sea Friends (the caption notes the pictured work is from the previous
  // show - flagged for Adam in the PR).
  "2022-10-22_17943148169201179.jpg": "sea-friends",
  // "@outershapes playing at our last event!" (2024-10-28): Adam's Dec 7
  // files list this as the Mayoween post, with outershapes credited as a
  // performer at the show's last event.
  "2024-10-28_18045226928491616.jpg": "mayoween",
  // Day-before-opening teasers for The Advent of Relief (Sept 4-6, 2024):
  // Adam's Dec 7 files list the Sept 4, 5 and 6 posts under this show
  // (CSV exhibition column; musicians/poets file post links).
  "2024-09-06_18052079944798678.jpg": "the-advent-of-relief",
  "2024-09-05_18456777031041246.jpg": "the-advent-of-relief",
  "2024-09-04_18054776977764149.jpg": "the-advent-of-relief",
  // The Sept 3 preview (@pa_secas) is not in Adam's file for this show;
  // still removed.
  "2024-09-03_17896148256059362.jpg": null,
  // Embroidery by @isadorvillier posted 2022-11-12, during Sea Friends'
  // run; Isa Dorvillier is on the Sea Friends flyer. The caption only
  // announces the NEXT show (@gridrot, Nov 15), so this is Sea Friends
  // work, not Antechamber.
  "2022-11-12_17954851676321122.jpg": "sea-friends",
  // Christina (Zhenyuan) Shi "from our last exhibition" = Supportive Conformation
  "2022-06-23_17951118397939907.jpg": "supportive-conformation",
  // "Opening at 630 tomorrow" = *Mei- (1) + *Mei- (2) opening Feb 26, 2022
  "2022-02-25_18207435958125851.jpg": "mei-1-mei-2",
  // "tomorrow from 7-9 pm" = Expansion of Practice opening June 12, 2021
  "2021-06-11_17857020485564885.jpg": "expansion-of-practice",
  // Roof flyer + save-the-date for Process/Progress opening Sept 19, 2020
  "2020-09-18_17844421799378673.jpg": "process-progress",
  "2020-09-09_18101708851172871.jpg": "process-progress",

  // ---- Assignments from Adam's Dec 7, 2026 files ----
  // (zxygallery-artists-exhibitions.csv exhibition column and
  // zxygallery-musicians-poets.md "By event" post links)
  // Nov 7, 2026 exhibition (untitled): announcement posts Nov 2-4
  "2026-11-02_18114902621031179.jpg": "november-7-2026-exhibition",
  "2026-11-03_18105497273640090.jpg": "november-7-2026-exhibition",
  "2026-11-04_17909428557594323.jpg": "november-7-2026-exhibition",
  // "rooof" (CSV) = "roooof" roof show, Sept 13, 2026: announcement Sept 12
  "2026-09-12_18107928236232110.jpg": "roooof",
  // Open call announcements (Mar 27 + Apr 22, 2026): no artwork, no show
  "2026-03-27_18059412170418218.jpg": null,
  "2026-04-22_18061721123423427.jpg": null,
  // Spatial Directionality: the musicians/poets file lists the Sept 25
  // post (after-party work by Reuben Gordon) under this show
  "2025-09-25_17842361733589533.jpg": "spatial-directionality",
  // Roof event, Aug 21, 2025: announcement post Aug 20
  "2025-08-20_18086110051839517.jpg": "roof-event-2025-08-21",
  // knotted at ZXY, Jan 2025: post Jan 23
  "2025-01-23_17933736851979057.jpg": "knotted-january-2025",
  // Night of music, Jan 4, 2025: flyer posts Dec 24 + 31, 2024
  "2024-12-24_17942944901926888.jpg": "night-of-music-2025-01-04",
  "2024-12-31_18107866984460563.jpg": "night-of-music-2025-01-04",
  // Beyond Form (July 1, 2024 rooftop): CSV assigns the Jul 15 post
  "2024-07-15_18046231387865837.jpg": "beyond-form",
  // Performance night, July 1, 2024: posts Jun 28 + Jul 1 (@eliot_lambert)
  "2024-06-28_18030669338478646.jpg": "performance-night-2024-07-01",
  "2024-07-01_18023522507194393.jpg": "performance-night-2024-07-01",
  // Trad Medium: CSV assigns the Mar 21 post (@gunlagoon work)
  "2024-03-21_18063581746508366.jpg": "trad-medium",
  // Monday event, Mar 4, 2024: teaser/flyer posts Feb 28 - Mar 3
  "2024-02-28_18023369827864920.jpg": "monday-event-2024-03-04",
  "2024-02-29_17917136543794234.jpg": "monday-event-2024-03-04",
  "2024-03-01_17956673075733018.jpg": "monday-event-2024-03-04",
  "2024-03-02_18071304445476032.jpg": "monday-event-2024-03-04",
  "2024-03-03_18257181106168722.jpg": "monday-event-2024-03-04",
  // Meditation event, Sept 26, 2023: posts Sept 23 + 26
  "2023-09-23_18014402593729749.jpg": "meditation-2023-09-26",
  "2023-09-26_18313717270129256.jpg": "meditation-2023-09-26",
  // "An Object Is an Object" (Aug 15, 2023): teaser posts Aug 3-14
  "2023-08-03_18100613455333284.jpg": "an-object-is-an-object",
  "2023-08-08_18045500386484527.jpg": "an-object-is-an-object",
  "2023-08-13_18004752088938270.jpg": "an-object-is-an-object",
  "2023-08-14_17889917735887259.jpg": "an-object-is-an-object",
  // "Pizza Meditation" (CSV) = Invoking Pizza: save-the-date Jun 9, 2023
  "2023-06-09_18143853463290433.jpg": "invoking-pizza",
  // Instagram story highlight ("Who thinks NFTs are good for art?"):
  // no artwork, no show
  "2022-01-14_17984761621415532.jpg": null,
  // Invoking the Amphibian (Sept 24, 2021): CSV assigns these three posts
  "2022-02-15_17931239900058700.jpg": "invoking-the-amphibian",
  "2021-11-03_17905114334148186.jpg": "invoking-the-amphibian",
  "2021-09-24_17896840889479087.jpg": "invoking-the-amphibian",
  // Dionysian Jungle Apollonian Fort (Feb 21, 2020): posts Feb 20 + 27
  "2020-02-20_17845449205977334.jpg": "dionysian-jungle-apollonian-fort",
  "2020-02-27_17857931551774391.jpg": "dionysian-jungle-apollonian-fort",
  // Words on Photo (Feb 29, 2020): post Feb 27
  "2020-02-27_17850506779894594.jpg": "words-on-photo",
  // Correlations: Darkness: "Another shot of our first show" (Jan 24, 2020)
  "2020-01-24_18123291682065048.jpg": "correlations-darkness",
  // "NEW LOGO!" post (Oct 10, 2019): graphic design, not a show
  "2019-10-10_18100536913070248.jpg": null,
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
