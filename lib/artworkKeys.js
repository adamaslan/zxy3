/**
 * Cache keys and response mapping for the artwork routes
 */

// Parse exactly as the handler does, so two different ids never share a key
function detailCacheKey(id) {
  try {
    return `artworks:detail:${BigInt(id).toString()}`;
  } catch {
    return 'artworks:detail:invalid';
  }
}

// 'all' means no artist filter; 'invalid' requests fail validation and are never cached
function artistIdSegment(value) {
  if (value === undefined || value === '') return 'all';
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 'invalid';
  return BigInt(value).toString();
}

// Encodes the whole term, so a search for "all" differs from no search
function searchSegment(value) {
  if (value === undefined || value === '') return 'none';
  if (typeof value !== 'string') return 'invalid';
  return `q=${encodeURIComponent(value)}`;
}

function listCacheKey(query) {
  const limit = parseInt(query.limit, 10) || 20;
  const offset = parseInt(query.offset, 10) || 0;
  return `artworks:list:${limit}:${offset}:${artistIdSegment(query.artistId)}:${searchSegment(query.search)}`;
}

// Public response keys stay snake_case; Prisma returns the model names
function toPublicMetrics(metrics) {
  return metrics.map(m => ({ search_hits: m.searchHits, profile_views: m.profileViews }));
}

module.exports = { detailCacheKey, listCacheKey, toPublicMetrics };
