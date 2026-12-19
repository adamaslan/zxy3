# ZXY Gallery Archive: Open Tasks

Living checklist for getting the archive fully up to date. Check items off as they land. Questions for Adam are grouped in one section so he can answer right in the PR comments.

## Source docs from Adam

What each email or file set, so every item below traces back to something he sent.

- Nov 27, "ZXY archive photos + 15 features": the 15-feature brief; 158 photos in #134; 13 other-account photos held back; 29 carousel posts have only their first image.
- Nov 28, GitHub clarifications: leave #134 open for review; use a separate branch and PR for the next batch and note the dependency; run locally with `npm run dev`; send the failed build link and error (secrets removed) before touching the Vercel projects; PRs should include desktop and mobile screenshots, what was tested, and what is still blocked by missing details (state gaps, don't guess).
- Dec 3, wiki and graph brief: every show, artist, gallery and work gets its own linked page, plus a graph view like the Ulysses graph. He also added `ADD-EXHIBITION-PHOTOS.md` and asked for plain md docs in the repo.
- Dec 4, reply on the mockup thread: photo credit is "Photo by Adam Aslan"; branch from the photos branch to get all the photos in the exhibitions.
- Dec 7, archive data files: `zxygallery-artists-exhibitions.csv` (one row per archived photo/post, 173 posts, Aug 2019 to Dec 2026) and `zxygallery-musicians-poets.md`.
- Dec 8, checklist request: this file.

## Publish

- [ ] Review and merge PR #134 (`zxy-instagram-photos` -> `main`). This is what ships the archive live. Adam reviews and merges it; leave it open until then.
- [ ] Confirm which show is featured as current: Horizonality (closed June 18) or Entropy Studies. (Adam to answer in PR comments.)
- [ ] Open a PR for the redesign branch `zxy-redesign-on-photos` (built off `zxy-instagram-photos`). It depends on #134 landing first; say so in the PR, with desktop and mobile screenshots.

## Photo credits

- [ ] Credit the photos "Photo by Adam Aslan" (Dec 4).
- [ ] 9 photos keep other photographers' credits from their Instagram captions. Adam to confirm how those should be credited.

## Match photos to shows

- [ ] Match the 62 photos that don't have a show yet, using `zxygallery-artists-exhibitions.csv` and `zxygallery-musicians-poets.md` (Adam's Dec 7 email).
- [ ] Reconcile counts: the CSV lists 173 posts, #134 has 158 photos.

## Show page content

- [ ] Add artists to the show pages.
- [ ] Add musicians and poets to the show pages.

## Questions for Adam (answer in PR comments)

- [ ] Is 62 the total of unmatched photos, including flyers for the shows? (Eden asked Dec 8.)
- [ ] Is there a latest PR in zxy we should be working from? (Eden asked Dec 8.)
- [ ] Titles and records for the unnamed shows behind the 62 unmatched photos. Biggest cluster: the Nov 7 show.
- [ ] Artist list for The Advent of Relief (Sept 7, 2024).
- [ ] Is the Aug 3 Paula and Rosalie closing a second run of the April show?
- [ ] Correct years: Horizonality (2025 or spring 2026?) and Mayoween (2023 or 2024?).
- [ ] Any photos to hold back beyond the 13 already excluded?
- [ ] How should the 9 photos with other photographers' credits be credited?
- [ ] Installation photographer credit and painting titles/mediums (from the round-3 asks).
- [ ] Gallery team names and street address for the About page.
- [ ] Vercel access for Eden (preview links and build logs), or preview links for each PR.

## Wiki plan

Every show, artist, gallery and work gets its own linked page, plus a graph view. Adam said not to start yet: he will send a more detailed brief once #134 is reviewed. Eden can sketch ideas for the graph in Figma in the meantime.

- [ ] Page per show (links to its artists).
- [ ] Page per artist (links to their shows and galleries).
- [ ] Page per gallery.
- [ ] Page per work.
- [ ] Graph view: each page is a node, links are the lines, click a node to open the page or see what it connects to. Reference: https://adamaslan.github.io/ulysses-graph-app/ (repo: https://github.com/adamaslan/ulysses-graph-app).

## Docs in the repo

Adam wants plain md docs in the repo for how things work: AI tools read them as context and follow the conventions, they are easy to review in a PR, and they stay next to the code.

- [ ] Add `ADD-EXHIBITION-PHOTOS.md` (Adam's guide to adding photos to past exhibitions using only GitHub and the Vercel preview) to the repo once he has put it in.
- [ ] Write more short md docs for the rest of the archive as we build it.

## Infra

- [ ] Failed "nextjs-blog-iwrn" Vercel deployment on PR #134. Send Adam the failed build link and the error (secrets removed). Don't change the linked Vercel projects until we know which deployment failed and why. Needs someone with Vercel team access to look at the build logs.

## Related open PRs

- PR #132: add Antechamber (Emily Rose Wright) to the past shows archive (open since Nov 24).
- PR #131: fix /api/v2 hangs when Redis stalls, artists page mobile layout and error state.
