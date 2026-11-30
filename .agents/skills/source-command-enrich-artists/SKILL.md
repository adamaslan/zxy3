---
name: "source-command-enrich-artists"
description: "Migrated source command `enrich-artists`"
---

# source-command-enrich-artists

Use this skill when the user asks to run the migrated source command `enrich-artists`.

## Command Template

# Enrich Artists — Websites, Instagram, CV URLs

Given a gallery name (or "all"), visit each artist's personal website and extract maximum metadata: Instagram handle, CV/resume URL, personal website (if missing), and any other discoverable profile links.

## Input

The user provides one of:
- A gallery name to filter by (e.g., "Bakehouse", "CLEARING") — only enriches artists tagged with that gallery
- `all` — enriches every artist missing data in `data/artists-consolidated.csv`
- A specific artist name — enriches just that one artist
- An optional `--limit N` to cap how many artists to process

## Enrichment Pipeline

### 1. Identify artists needing enrichment

Load `data/artists-consolidated.csv`. For the target set, find artists where ANY of these fields are empty:
- `website`
- `instagram`
- `cv_url`

Skip artists with no website AND no gallery website to scrape from.

### 2. Find artist websites (if missing)

For artists with no `website` value, try these strategies IN ORDER:

**Strategy A — Gallery roster page**:
```bash
# Many gallery /artists pages link directly to artist websites
curl -sL "https://gallery-site.com/artists" | grep -oP 'href="\K[^"]+' | sort -u
```

**Strategy B — Artsy profile**:
```bash
# Artsy stores artist websites in their profiles
curl -sL "https://www.artsy.net/artist/firstname-lastname" | grep -oP 'href="\K[^"]*' | grep -v artsy
```

**Strategy C — Common domain patterns**:
Try `https://firstnamelastname.com`, `https://firstname-lastname.com`, `https://www.firstnamelastname.com` and accept the first one that returns HTTP 200 with > 500 bytes of content.

**Strategy D — Search aggregators**:
Check for profiles on known portfolio platforms: cargo.site, squarespace, format.com, cargocollective.com.

### 3. Extract Instagram handle from artist website

Fetch the artist's website and search for Instagram links using these patterns:

```python
# Full URLs (most common — in header/footer social links)
r'https?://(?:www\.)?instagram\.com/([a-zA-Z0-9_.]{1,30})/?'

# Meta tags and structured data
r'(?:instagram|ig)[":\s]+@?([a-zA-Z0-9_.]{3,30})'
```

**Ignore** generic Instagram pages: `explore`, `accounts`, `p`, `reel`, `stories`.

**Validate**: The extracted handle should look like a real profile (3-30 chars, alphanumeric + dots + underscores).

### 4. Extract CV / resume URL from artist website

**Phase A — Direct link detection**:
```python
# PDF links with cv/resume in the path or filename
r'href="([^"]*(?:cv|resume|curriculum)[^"]*\.pdf)"'

# Any PDF link (may be a CV)
r'href="([^"]*\.pdf)"'

# Non-PDF CV pages
r'href="([^"]*(?:/cv|/resume|/bio|/about)[^"]*)"'
```

**Phase B — Probe common subpaths** if nothing found in HTML:
```
/cv  /cv.pdf  /resume  /resume.pdf  /bio  /about  /curriculum-vitae
```
Accept the first path that returns HTTP 200.

### 5. Extract any bonus metadata found along the way

While scraping, also grab if present:
- `<meta name="description">` — may contain nationality or bio snippet
- Links to other profiles (Artsy, Artnet, personal blog)
- Birth year if mentioned in bio text (regex: `b\.\s*(\d{4})` or `born\s+(\d{4})`)

Log these as bonus findings in the report even if the CSV doesn't have columns for them yet.

### 6. URL validation and normalisation

Before writing ANY URL to the CSV:
- Follow redirects to the final destination (report if URL changed)
- Strip tracking params (`?utm_source=...`, `?ref=...`, `?fbclid=...`)
- Normalise: lowercase domain, strip trailing slash, enforce https
- **Reject** URLs from: doubleclick.net, google-analytics.com, cloudflare.com, unpkg.com, bit.ly, tinyurl.com, goo.gl, maps.google.com
- **Accept** URLs from known portfolio platforms: squarespace.com, wix.com, cargo.site, cargocollective.com, format.com, artsy.net

### 7. Write results back

Update `data/artists-consolidated.csv`:
- Only fill in EMPTY fields — never overwrite existing data
- Sort alphabetically by name
- Checkpoint every 10 artists (save progress so `--resume` works)
- Save checkpoint to `data/.enrichment_checkpoint.json`

### 8. Report results

Print a summary:
```
ENRICHMENT COMPLETE
====================
Artists processed:     N
Websites found:        N
Instagram found:       N
CV URLs found:         N
Bonus metadata:        N items
Skipped (no website):  N
Errors:                N
```

Save full report to `data/enrichment_report_<scope>_<date>.json` with per-artist details.

## Quality Rules

- ALWAYS respect rate limits: 0.4s delay between requests minimum
- ALWAYS run `--dry-run` first to preview what would change
- Support `--resume` to skip already-processed artists (reads checkpoint file)
- Support `--limit N` to process a small batch for testing
- Never overwrite existing non-empty fields
- Log every URL fetched and its HTTP status for debugging
- If an artist's website returns no content (< 200 bytes), log as "no content" and skip
- If Instagram handle looks like a gallery (not a person), flag it as suspicious

## Reference Scripts

- `scripts/extract-artist-websites.py` — Website discovery (common patterns + Artsy)
- `scripts/extract-social-and-cv.py` — Instagram + CV extraction from artist sites
- `scripts/enrich_bakehouse_artists.py` — Bakehouse-specific enrichment
- `scripts/merge-enrichment-to-csv.py` — Merge enrichment JSON into consolidated CSV
- `docs/artist-website-extraction-techniques.md` — Proven strategies
- `docs/terminal-scraping-guide.md` — curl/grep/sed patterns for scraping
