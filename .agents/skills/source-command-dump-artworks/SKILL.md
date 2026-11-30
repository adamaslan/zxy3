---
name: "source-command-dump-artworks"
description: "Migrated source command `dump-artworks`"
---

# source-command-dump-artworks

Use this skill when the user asks to run the migrated source command `dump-artworks`.

## Command Template

# Dump Database Tables to CSV/JSON

Export table data from CockroachDB to CSV or JSON.

## Run

```bash
# Dump artworks (currently empty)
npm run dump-artworks

# Dump all artists (67 records)
npm run dump-artworks -- --artists

# Dump all galleries (52 records)
npm run dump-artworks -- --galleries
```

## Output

Saves to `./dumps/TABLENAME_TIMESTAMP.csv` (or `.json`) with all columns from the table.

**Artworks** (when available):
- `id`, `title`, `artist_name`, `medium`, `medium_secondary`, `price_range`, `year`, `gallery_name`, `show_name`

**Artists** (67 records):
- `id`, `name`, `slug`, `nationality`, `birth_year`, `active`, `website`, `instagram`

**Galleries** (52 records):
- `id`, `name`, `slug`, `city`, `country`, `type`, `website`

Also writes summary to stderr and CSV to stdout.

## Options

```bash
# Export as JSON instead of CSV
npm run dump-artworks -- --format json

# For artists table
npm run dump-artworks -- --artists --format json

# For galleries table
npm run dump-artworks -- --galleries --format json
```

## Database Status

| Table | Records |
|-------|---------|
| artworks | 0 |
| artists | 67 |
| galleries | 52 |

## Script Location

- **Script**: `scripts/dump-artworks.js`
- **Dump directory**: `./dumps/` (gitignored)
