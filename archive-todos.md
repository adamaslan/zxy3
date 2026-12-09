# ZXY Gallery Archive: Open Tasks

Living checklist for getting the archive fully up to date. Check items off as they land. Questions for Adam are grouped in one section so he can answer right in the PR comments.

Updated Dec 9 from Adam's Dec 7 archive files: `zxygallery-artists-exhibitions.csv` (one row per photo/post, 173 rows, Aug 2019 to Dec 2026) and `zxygallery-musicians-poets.md` (contributors grouped by event, plus master lists).

## Publish

- [ ] Review and merge PR #134 (`zxy-instagram-photos` -> `main`). This is what ships the archive live.
- [ ] Reconcile counts. The CSV covers 173 photos/posts (Aug 2019 to Dec 2026). PR #134 has 158 images (13 other-account images held back). Find which posts are missing from #134 (likely the newest ones) and add them.
- [ ] Confirm which show is featured as current. From the new files: Horizonality ran May to Jun 2026 (closing Jun 18), Entropy Studies ran Jun 20 to Jul 12, 2026, and the newest show is the Sat Nov 7, 2026 exhibition (6-9pm, no name given). Adam to pick.

## Match photos to shows

- [ ] Match the 62 photos that don't have a show yet, using the CSV and the musicians/poets file. Note the CSV leaves the `exhibition` column blank on 77 of its 173 rows, so some will still need a name from Adam.
- [ ] Split out flyers and show announcements (about 18 of the 62 by caption) and attach each to its show.
- [ ] Normalize show names that appear with different spellings or casing in the CSV: Horizonality / horizonality, Atonement II / ll, Process/Progress / Process / Progress, Pizza Meditation / Invoking Pizza, Euphoric Vestiges / euphoric vestiges, Joy of the Vestige / the joy of the vesitage, mayoween / MAYOWEEN, "Imagined Sequences" titles.

## Show page content

- [ ] Add artists to the show pages (CSV `artist` and `exhibition` columns).
- [ ] Add musicians and poets to the show pages (musicians/poets file, "By event" section).
- [ ] Use the file's name merges so each person is one entry: Nycpony = Adam Aslan; hard_boiledbabe = Anna Gorham; kathlick = Kat Ehring; willavawang = Will Ava Wang; selcukatli = Selcuk Atli; z8agrl = zada; knotted_____ = knotted; hero.magnus = Hero Magnus; nora.conlon = Nora Conlon; slotmachina = Slot Machina; deancercone = Dean Cercone; cal._.fish = Cal Fish; sisipaintscats = Sisi Chen; gildatenopala = Gilda Tenopala; isadorvillier = Isa Dorvillier; anitasto = Anita Sto; t420babe is kaitlynshuko's live-coding alias.
- [ ] Show uncertain spellings as "to be confirmed", not as fact: Chloe Karayiannis (Sea Friends), Lillian Shtereva (Invoking the Amphibian), Robert Balun vs Robert Baum (Process/Progress and Commingling), Stefanie Guerrero (Meaning in Fragility), Max Eisenberg (caption says Eisneberg, flyer says Eisenberg).
- [ ] Entropy Studies: flyer says 6-8pm, caption says 6-9pm. Pick one with Adam.

## Questions for Adam (answer in PR comments)

Answered by the Dec 7 files:

- [x] Correct years: Horizonality is May to Jun 2026 (opening Sat May 30, closing Thu Jun 18). Mayoween is Oct 2024 (posts Oct 28 and 31, 2024).
- [x] Artists for The Advent of Relief (Sat Sep 7, 2024, 5-8pm): partly answered. The CSV lists anitasto, alindsay_, ffawo, ef_eichorn on its posts, and the musicians file lists music by outershapes, slotmachina, nycpony, oragamii. Still ask Adam whether the artist list is complete.
- [x] Aug 3 closing: the file calls it the closing for pa_secas and rosalieglsmith (Aug 3, 2025, 6-9pm, readings plus puppeteer worm.scape). It does not say whether it closed the April show.

Still open:

- [ ] Title for the Sat Nov 7, 2026 show (6-9pm). Known so far: music by Hannah Montijo, Blue Horse, Hero Magnus, Nycpony; works by 1g00gins7 and snurt.mgoo.
- [ ] Titles for the other unnamed events in the file: the Dec 13, 2025 event (with Lizzy Finn), the Claudia Bitran closing (Dec 2025), the Roof event (Aug 21, 2025), the Mon Mar 4, 2024 evening event, the Meditation event (Sep 26, 2023).
- [ ] Is the Aug 3, 2025 closing a second run of the April 2025 show?
- [ ] Any photos to hold back beyond the 13 already excluded?
- [ ] Installation photographer credit and painting titles/mediums (from the round-3 asks).
- [ ] Gallery team names and street address for the About page (the file gives 248 McKibbin St for the Sep 2019, Sep 2026 and Oct 2026 events; confirm it is the gallery address).
- [ ] NWF logo pick (see Logo below).

## Logo

- [ ] ZXY Gallery logo: 3 to 4 concepts, as Figma files, black and white first, then one color version of the best. Show it in the site header (desktop and mobile) and as a favicon.
- [ ] Keep NWF logo work in its own thread: Eden sent the stepped N-W-F logo (Dec 9, 12:22 PM) and the favicon set (Dec 9, 4:44 PM). Adam to review and pick.

## Wiki plan

Every show, artist, gallery and work gets its own linked page, plus a graph view.

- [ ] Page per show (about 40 distinct named shows in the CSV).
- [ ] Page per artist.
- [ ] Page per musician and poet.
- [ ] Page per gallery.
- [ ] Page per work.
- [ ] Graph view linking shows, artists, musicians, poets, galleries and works.

## Infra

- [ ] Failed "nextjs-blog-iwrn" Vercel deployment on PR #134. Needs someone with Vercel team access to look at the build logs.

## Related open PRs

- PR #132: add Antechamber (Emily Rose Wright) to the past shows archive (open since Nov 24). The musicians file confirms Antechamber was Nov 15, 2022, 6-8pm, with a reading by Adrienne Greenblatt and music by Dean Cercone and lambface.
