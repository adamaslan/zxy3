/**
 * Artwork routes: cache keys, artistId precision and response keys
 */

const { detailCacheKey, listCacheKey, toPublicMetrics } = require('../../lib/artworkKeys');
const { getArtworksSchema } = require('../../lib/api/validators');

describe('artwork cache keys', () => {
  it('does not give a malformed id the key of a real one', () => {
    expect(detailCacheKey('12abc')).toBe('artworks:detail:invalid');
    expect(detailCacheKey('12')).toBe('artworks:detail:12');
  });

  it('keeps large ids distinct', () => {
    expect(detailCacheKey('9007199254740993'))
      .not.toBe(detailCacheKey('9007199254740992'));
    expect(listCacheKey({ artistId: '9007199254740993' }))
      .not.toBe(listCacheKey({ artistId: '9007199254740992' }));
  });

  it('separates search terms from each other and from no search', () => {
    expect(listCacheKey({ search: 'all' })).not.toBe(listCacheKey({}));
    expect(listCacheKey({ search: 'oil paint' }))
      .not.toBe(listCacheKey({ search: 'oilpaint' }));
  });
});

describe('artistId validation', () => {
  it('keeps the exact digits', () => {
    expect(getArtworksSchema.parse({ artistId: '9007199254740993' }).artistId)
      .toBe('9007199254740993');
  });

  it('treats an empty value as no filter and rejects non-digits', () => {
    expect(getArtworksSchema.parse({ artistId: '' }).artistId).toBeUndefined();
    expect(getArtworksSchema.safeParse({ artistId: '1.5' }).success).toBe(false);
  });
});

describe('toPublicMetrics', () => {
  it('returns snake_case keys', () => {
    expect(toPublicMetrics([{ searchHits: 3, profileViews: 4 }]))
      .toEqual([{ search_hits: 3, profile_views: 4 }]);
  });
});
