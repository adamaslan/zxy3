---
name: "source-command-awshealth"
description: "Migrated source command `awshealth`"
---

# source-command-awshealth

Use this skill when the user asks to run the migrated source command `awshealth`.

## Command Template

# AWS Health Check

Check every AWS-related backend feature: Lambda function, EventBridge, Redis cache, API routes, and admin endpoints.

## Run

```bash
BASE="http://localhost:3000"

echo "=== Lambda Bundle ==="
if [ -f "lambda/enrichArtist.zip" ]; then
  echo "enrichArtist.zip exists: $(du -sh lambda/enrichArtist.zip | cut -f1)"
else
  echo "MISSING lambda/enrichArtist.zip"
fi

if [ -f "lambda/enrichArtist-full.zip" ]; then
  echo "enrichArtist-full.zip exists: $(du -sh lambda/enrichArtist-full.zip | cut -f1)"
else
  echo "MISSING lambda/enrichArtist-full.zip"
fi

if [ -f "lambda/bundle/enrichArtist.js" ]; then
  echo "bundle/enrichArtist.js present"
else
  echo "MISSING lambda/bundle/enrichArtist.js"
fi

echo ""
echo "=== Lambda Handler Integrity ==="
node -e "
const fs = require('fs');
const src = fs.readFileSync('lambda/enrichArtist.js', 'utf8');
const checks = {
  'exports.handler': /exports\.handler\s*=\s*async/,
  'EventBridge event.detail.artist_id': /event\.detail\.artist_id/,
  'Gemini bio generation': /generateBio|genAI|GEMINI/,
  'Gemini tag extraction': /extractTags|comprehend_tags/,
  'Google Vision call': /vision|GOOGLE_VISION/i,
  'S3 domain allowlist': /s3\.amazonaws\.com/,
  'Prisma fetch': /prisma\.(artist|artwork)/i,
  'rekognition_labels write': /rekognition_labels/,
};
let ok = true;
for (const [label, pattern] of Object.entries(checks)) {
  const found = pattern.test(src);
  console.log((found ? 'OK  ' : 'FAIL') + ' ' + label);
  if (!found) ok = false;
}
process.exit(ok ? 0 : 1);
" 2>/dev/null || echo "FAIL Could not parse lambda/enrichArtist.js"

echo ""
echo "=== Redis Health ==="
curl -s "$BASE/api/v2/admin/cache/stats" \
  -H "x-admin-key: ${ADMIN_SECRET_KEY:-changeme}" | python3 -c "
import sys, json
try:
  d = json.load(sys.stdin)
  print(f'Redis status: {d.get(\"status\", d.get(\"redis\", {}).get(\"status\", \"unknown\"))}')
  info = d.get('redis') or d
  print(f'Connected:    {info.get(\"connected\", \"?\")}')
  print(f'Keys:         {info.get(\"keys\", \"?\")}')
  print(f'Memory used:  {info.get(\"used_memory_human\", \"?\")}')
except Exception as e:
  print(f'Could not parse: {e}')
  print(sys.stdin.read()[:200])
" 2>/dev/null || echo "FAIL Redis stats endpoint unreachable (is dev server running?)"

echo ""
echo "=== API Routes ==="

# Artworks v1
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/artworks")
echo "GET /api/artworks              -> $STATUS"

# Search v1
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/search?searchDB=oil")
echo "GET /api/search?searchDB=oil   -> $STATUS"

# Artists v2
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/v2/artists")
echo "GET /api/v2/artists            -> $STATUS"

# Artworks v2
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/v2/artworks")
echo "GET /api/v2/artworks           -> $STATUS"

# Trending artists (Redis-cached)
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/v2/trending/artists")
echo "GET /api/v2/trending/artists   -> $STATUS"

echo ""
echo "=== EventBridge Schema Compatibility ==="
node -e "
const src = require('fs').readFileSync('lambda/enrichArtist.js', 'utf8');
const match = src.match(/event\.detail\.(\w+)/g);
const fields = [...new Set((match || []).map(m => m.replace('event.detail.', '')))];
console.log('EventBridge detail fields expected:', fields.join(', ') || 'none found');
" 2>/dev/null || echo "FAIL Could not inspect lambda"

echo ""
echo "=== Prisma Schema Fields (AWS-named) ==="
node -e "
const fs = require('fs');
const schema = fs.readFileSync('prisma/schema.prisma', 'utf8');
const awsFields = ['comprehend_tags', 'comprehend_ran', 'bio_generated', 'rekognition_labels', 'dominant_colors', 'rek_ran', 'image_s3_key'];
awsFields.forEach(field => {
  console.log((schema.includes(field) ? 'OK  ' : 'FAIL') + ' prisma field: ' + field);
});
" 2>/dev/null || echo "FAIL Could not read prisma/schema.prisma"

echo ""
echo "=== Admin Endpoints ==="
STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
  -X POST "$BASE/api/v2/admin/cron/trending/start" \
  -H "x-admin-key: ${ADMIN_SECRET_KEY:-changeme}" \
  -H "Content-Type: application/json")
echo "POST /api/v2/admin/cron/trending/start -> $STATUS"

STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
  "$BASE/api/v2/admin/cache/stats" \
  -H "x-admin-key: ${ADMIN_SECRET_KEY:-changeme}")
echo "GET  /api/v2/admin/cache/stats         -> $STATUS"

echo ""
echo "=== Image Storage Config (Cloudflare R2 / S3-compatible) ==="
node -e "
const schema = require('fs').readFileSync('prisma/schema.prisma', 'utf8');
const fields = ['image_s3_key', 'image_url', 'thumbnail_url'];
fields.forEach(f => {
  console.log((schema.includes(f) ? 'OK  ' : 'FAIL') + ' artwork storage field: ' + f);
});
" 2>/dev/null

echo ""
echo "=== Environment Variables ==="
node -e "
const required = ['DATABASE_URL', 'GEMINI_API_KEY', 'GOOGLE_VISION_API_KEY', 'ADMIN_SECRET_KEY', 'REDIS_URL'];
const optional = ['AUTH0_SECRET', 'AUTH0_BASE_URL', 'AUTH0_ISSUER_BASE_URL', 'AUTH0_CLIENT_ID', 'AUTH0_CLIENT_SECRET'];
require('dotenv').config();
console.log('Required:');
required.forEach(k => console.log((process.env[k] ? 'SET  ' : 'MISS ') + k));
console.log('Optional:');
optional.forEach(k => console.log((process.env[k] ? 'SET  ' : 'MISS ') + k));
" 2>/dev/null || echo "FAIL Could not load .env"
```

## Expected Output

```
=== Lambda Bundle ===
enrichArtist.zip exists: 2.6K
enrichArtist-full.zip exists: 15M
bundle/enrichArtist.js present

=== Lambda Handler Integrity ===
OK   exports.handler
OK   EventBridge event.detail.artist_id
OK   Gemini bio generation
OK   Gemini tag extraction
OK   Google Vision call
OK   S3 domain allowlist
OK   Prisma fetch
OK   rekognition_labels write

=== Redis Health ===
Redis status: ok
Connected:    true
Keys:         12
Memory used:  1.23M

=== API Routes ===
GET /api/artworks              -> 200
GET /api/search?searchDB=oil   -> 200
GET /api/v2/artists            -> 200
GET /api/v2/artworks           -> 200
GET /api/v2/trending/artists   -> 200

=== EventBridge Schema Compatibility ===
EventBridge detail fields expected: artist_id

=== Prisma Schema Fields (AWS-named) ===
OK   prisma field: comprehend_tags
OK   prisma field: comprehend_ran
OK   prisma field: bio_generated
OK   prisma field: rekognition_labels
OK   prisma field: dominant_colors
OK   prisma field: rek_ran
OK   prisma field: image_s3_key

=== Admin Endpoints ===
POST /api/v2/admin/cron/trending/start -> 200
GET  /api/v2/admin/cache/stats         -> 200

=== Image Storage Config (Cloudflare R2 / S3-compatible) ===
OK   artwork storage field: image_s3_key
OK   artwork storage field: image_url
OK   artwork storage field: thumbnail_url

=== Environment Variables ===
Required:
SET  DATABASE_URL
SET  GEMINI_API_KEY
SET  GOOGLE_VISION_API_KEY
SET  ADMIN_SECRET_KEY
SET  REDIS_URL
```

## If Something Is Wrong

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| Lambda bundle missing | Not yet built | `cd lambda && zip -r enrichArtist.zip enrichArtist.js` |
| Lambda handler FAIL | Code drift from expected shape | Check `lambda/enrichArtist.js` exports and event schema |
| Redis unreachable | REDIS_URL not set or Redis not running | Set `REDIS_URL` in `.env`, start Redis locally |
| API route 401/403 | Missing or wrong `ADMIN_SECRET_KEY` | Set `ADMIN_SECRET_KEY` in `.env` and export it before running |
| API route 500 | `DATABASE_URL` misconfigured | Check `.env` CockroachDB connection string |
| Prisma field FAIL | Schema out of sync | Run `npm run p-generate` after schema edits |
| MISS GEMINI_API_KEY | Not set in `.env` | Add key from Google AI Studio |
| MISS GOOGLE_VISION_API_KEY | Not set in `.env` | Add key from Google Cloud Console |
| trending/artists 500 | Redis down + no graceful fallback | Check Redis connection; middleware should degrade gracefully |
