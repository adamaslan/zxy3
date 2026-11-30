---
name: "source-command-openclaw-scrape"
description: "Migrated source command `openclaw-scrape`"
---

# source-command-openclaw-scrape

Use this skill when the user asks to run the migrated source command `openclaw-scrape`.

## Command Template

# openclaw-scrape

Project-specific command for `zxy3` content discovery.

## What it does

Scrapes art listings, exhibition announcements, and gallery pages so `zxy3` can ingest fresh artwork and event signals.

## Usage

```bash
~/.openclaw/venv/bin/scrapling fetch "<gallery_url>" --dynamic --stealth --css ".event-card, .artist-card, .exhibition" -f json -o /tmp/zxy3-source.json
```

## Why it helps

- `zxy3` benefits from better upstream art and event discovery.
- The scraper can reach JS-heavy gallery sites and adapt to site redesigns.
- Use it when metadata is not available via RSS or APIs.

## Recommended follow-up

- Review the scraped JSON for fields like title, date, location, and image URLs.
- Feed the cleaned result into the `zxy3` import or pipeline process.
