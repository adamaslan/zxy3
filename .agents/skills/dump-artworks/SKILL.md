---
name: dump-artworks
description: Export database tables (artworks, artists, galleries) to CSV or JSON. Use when asked to dump, export, audit, or analyze data.
---

# Dump Database Tables from CockroachDB

Exports tables to CSV or JSON via Prisma. Supports artworks, artists, and galleries.

## Run

```bash
# Default: artworks (currently 0 records)
npm run dump-artworks

# Artists table (67 records)
npm run dump-artworks -- --artists

# Galleries table (52 records)
npm run dump-artworks -- --galleries
```

## Output

Saves to `./dumps/TABLE_TIMESTAMP.csv` (or `.json`) with all columns.

| Table | Records | Key Columns |
|-------|---------|-------------|
| **artworks** | 0 | id, title, artist_name, medium, price_range, year, gallery_name |
| **artists** | 67 | id, name, slug, nationality, birth_year, active, website, instagram |
| **galleries** | 52 | id, name, slug, city, country, type, website |

Also writes summary to stderr and raw data to stdout for piping.

## Options

```bash
# Export as JSON instead of CSV
npm run dump-artworks -- --format json

# Artists as JSON
npm run dump-artworks -- --artists --format json

# Galleries as JSON
npm run dump-artworks -- --galleries --format json
```

## What to Report

After running, present:
- **Total records** exported
- **Table exported** (artworks/artists/galleries)
- **File location** where data was saved
- Notable patterns or insights from the data
