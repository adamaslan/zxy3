/**
 * Cache keys and response mapping for the artwork routes
 */

const { getArtworksSchema } = require('./api/validators');

// The v2 segment keeps instances running older key rules from reading these entries

// Parse exactly as the handler does, so two different ids never share a key
function detailCacheKey(id) {
  try {
    return `artworks:detail:v2:${BigInt(id).toString()}`;
  } catch {
    return 'artworks:detail:v2:invalid';
  }
}

// Built from the handler's own validator, so the key matches what is queried.
// Requests that fail validation are never cached.
function listCacheKey(query) {
  const parsed = getArtworksSchema.safeParse(query);
  if (!parsed.success) return 'artworks:list:v2:invalid';

  const { limit = 20, offset = 0, artistId, search } = parsed.data;
  // 'all' and 'none' mean no filter; the q= prefix keeps a search for "none" distinct
  const artist = artistId === undefined ? 'all' : BigInt(artistId).toString();
  const term = search ? `q=${encodeURIComponent(search)}` : 'none';
  return `artworks:list:v2:${limit}:${offset}:${artist}:${term}`;
}

// Public response keys stay snake_case; Prisma returns the model names
function toPublicMetrics(metrics) {
  return metrics.map(m => ({ search_hits: m.searchHits, profile_views: m.profileViews }));
}

module.exports = { detailCacheKey, listCacheKey, toPublicMetrics };
