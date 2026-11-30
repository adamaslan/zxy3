---
name: "source-command-extract-fair-galleries"
description: "Migrated source command `extract-fair-galleries`"
---

# source-command-extract-fair-galleries

Use this skill when the user asks to run the migrated source command `extract-fair-galleries`.

## Command Template

# Extract Galleries from Art Fair Exhibitor Pages

Given an art fair exhibitor URL (e.g., NADA, Frieze, Untitled, SPRING/BREAK), extract every gallery with its location, then find each gallery's website and Instagram.

## Input

The user provides:
- An art fair exhibitor page URL (e.g., `https://www.newartdealers.org/fairs/nada-new-york-2026/exhibitors`)
- Optionally: the fair name and year for labeling

## Pipeline

### 1. Fetch the exhibitor page and extract gallery data

Use WebFetch to pull the exhibitor list. For each gallery extract:
- **Gallery name** (required)
- **Location / city** (required — often shown under or beside the name)
- **Country** (derive from city if not explicit)
- **Booth number** (if available)
- **Section** (e.g., "Main", "Projects", "Focus", "Statements" — fairs often have sections)
- **Link to gallery page on the fair site** (if available — these sometimes list the artists in the booth)

### 2. Cross-reference against `data/galleries-consolidated.csv`

For each extracted gallery:
1. **Exact match** (case-insensitive) against existing `name` column → already known
2. **Fuzzy match** (SequenceMatcher ≥ 0.85, token-sorted) → flag as potential duplicate
3. **No match** → new gallery to add

Report how many are new vs. already tracked.

### 3. Find website and Instagram for every gallery

For EACH gallery (new and existing with missing data), find their website and Instagram using ALL of these strategies. Try every strategy — don't stop at the first one.

**Strategy A — Fair website gallery pages**:
If the fair site links to individual gallery pages (e.g., `/exhibitors/gallery-slug`), fetch those pages. They often contain the gallery's website URL and social links directly.

**Strategy B — Web search via common URL patterns**:
```bash
# Try the most common gallery domain patterns
curl -sI "https://www.galleryname.com" | head -5
curl -sI "https://galleryname.com" | head -5
curl -sI "https://www.gallery-name.com" | head -5
```
For galleries with spaces, try both concatenated and hyphenated forms. Accept the first URL that returns HTTP 200.

**Strategy C — Artsy partner profiles**:
```bash
# Artsy maintains gallery profiles with website + social links
curl -sL "https://www.artsy.net/partner/gallery-slug"
```
The slug is typically the gallery name lowercased with spaces replaced by hyphens.

**Strategy D — Instagram search patterns**:
If you have the gallery website, fetch it and extract Instagram links:
```python
# Look for instagram.com links in the page HTML
r'https?://(?:www\.)?instagram\.com/([a-zA-Z0-9_.]{1,30})/?'
```
If no website yet, try common Instagram handle patterns:
- `@galleryname` (no spaces, lowercase)
- `@gallery_name` (underscores for spaces)
- `@gallerynameofficial`

**Strategy E — Google Knowledge Panel** (manual fallback):
For galleries where automated methods fail, note them in the report as "needs manual research" with a suggested Google search query: `"Gallery Name" city website instagram`.

### 4. Validate and normalise all URLs

Before storing any URL:
- Follow redirects to final destination
- Strip tracking params (`?utm_source`, `?ref`, `?fbclid`)
- Normalise: enforce https, lowercase domain, strip trailing slash
- **Reject** ad/CDN/tracking domains (doubleclick, google-analytics, cloudflare CDN, bit.ly, tinyurl)
- **Verify** the site returns actual content (> 500 bytes) — not a parked domain or 404

### 5. Determine gallery country from city

Use this mapping for common art world cities (expand as needed):
```
New York, Los Angeles, San Francisco, Miami, Chicago, Nashville,
Dallas, Philadelphia, Richmond, Buffalo, Portland ME, East Hampton,
Kinderhook, New Canaan, Greenwich, Telluride, Taos, Santa Fe,
San Juan, Kansas City → USA

London → UK
Paris → France
Berlin, Karlsruhe, Regensburg → Germany
Montreal, Toronto, Ottawa, Vancouver → Canada
Mexico City, José Ignacio → Mexico / Uruguay
Buenos Aires → Argentina
Seoul, Busan → South Korea
Tokyo, Kyoto, Kobe → Japan
Beijing, Shanghai → China
Tbilisi → Georgia
Santiago → Chile
Naples, Brescia → Italy
Antwerp → Belgium
Singapore → Singapore
Christiansted → US Virgin Islands
```

For multi-location galleries (e.g., "Berlin & Karlsruhe"), store locations semicolon-separated: `Berlin; Karlsruhe` with matching countries: `Germany; Germany`.

### 6. Merge into `data/galleries-consolidated.csv`

For new galleries, create a row:
```csv
id,name,slug,locations,country,type,website,status,instagram,founded_year,last_verified
,Gallery Name,gallery-name,City,Country,commercial,https://...,active,@handle,,2026-04-18
```

For existing galleries with missing fields (website, instagram, locations), fill in ONLY empty fields — never overwrite existing data.

Generate the `slug` from the gallery name: lowercase, replace spaces with hyphens, strip special characters.

Set `type` to `commercial` (fairs are commercial by default). Set `status` to `active` (they're exhibiting at a current fair). Set `last_verified` to today's date.

### 7. Optionally extract booth artists

If the fair site has individual gallery/booth pages that list the artists in each booth:
- Fetch each gallery's booth page
- Extract artist names using the same strategies from `/extract-gallery-artists`
- Merge into `data/artists-consolidated.csv` with `galleries_exhibited` set to the gallery name

This step is optional — ask the user if they want it before proceeding, as it can be many requests.

### 8. Report results

Print a comprehensive summary:

```
FAIR EXTRACTION COMPLETE — [Fair Name] [Year]
================================================
Total exhibitors:           N
Already in galleries CSV:   N
New galleries added:        N
Near-duplicates (review):   N

Websites found:             N / N
Instagram found:            N / N
Still missing website:      N (listed below)
Still missing Instagram:    N (listed below)

GALLERIES NEEDING MANUAL RESEARCH:
  - Gallery Name (City) — search: "Gallery Name city website"
  - ...

MULTI-LOCATION GALLERIES:
  - Gallery Name: City1; City2
  - ...

SECTION BREAKDOWN:
  - Main: N galleries
  - Projects: N galleries
  - ...
```

Save full report to `data/fair_extraction_<fair>_<date>.json`.

### 9. After extraction — suggest next steps

After the galleries are in the CSV, suggest:
1. Run `/extract-gallery-artists` on any new galleries to pull their artist rosters
2. Run `/enrich-artists` on artists from those galleries
3. Manual research for galleries where automated methods failed

## Quality Rules

- ALWAYS dry-run first — show the user what will be added before writing
- Respect rate limits: 0.5s between requests, max 3 retries per URL
- Handle multi-location galleries properly (semicolon-separated)
- Generate slugs consistently (lowercase, hyphenated, no special chars)
- If the fair page is JS-rendered (curl returns < 1KB), note it and use WebFetch instead
- Track data provenance: note in the report where each website/Instagram was found (fair site, Artsy, direct probe, etc.)
- Flag galleries with suspicious or parked domains separately
- For galleries already in the CSV, still check if they're missing website/Instagram and fill those in

## Reference Files

- `data/galleries-consolidated.csv` — existing gallery database
- `scripts/enrich_galleries.py` — gallery enrichment patterns
- `scripts/audit_galleries.py` — website reachability checks
- `docs/generic-gallery-artist-extraction.md` — full methodology
- `docs/gallery-csv-enrichment-guide.md` — CSV maintenance patterns
