/**
 * GET /api/v2/artworks
 *
 * Returns paginated list of all artworks with optional filtering
 * Cached for 1 hour
 *
 * Query Parameters:
 * - limit: number (1-100, default 20)
 * - offset: number (default 0)
 * - artistId: number (optional, filter by artist)
 * - search: string (optional, search by medium)
 *
 * Response:
 * {
 *   "status": "success",
 *   "data": [ { artwork objects } ],
 *   "meta": {
 *     "timestamp": "2026-01-12T...",
 *     "pagination": { "offset": 0, "limit": 20, "total": 100, "hasMore": true }
 *   }
 * }
 */

import { prisma } from '../../../../prisma/globalprisma';
import { successResponse } from '../../../../lib/api/handlers';
import { getArtworksSchema } from '../../../../lib/api/validators';
import { withRedisCache } from '../../../../lib/middleware/redisCache';
import { withRateLimit } from '../../../../lib/middleware/rateLimit';

async function handler(req, res) {
  try {
    // Only accept GET requests
    if (req.method !== 'GET') {
      return res.status(405).json({
        status: 'error',
        error: { message: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' }
      });
    }

    // Validate query parameters
    const query = getArtworksSchema.parse(req.query);
    const { limit = 20, offset = 0, artistId, search } = query;

    // Build the where clause
    const where = {};

    if (artistId) {
      where.artist_id = BigInt(artistId);
    }

    if (search) {
      where.OR = [
        { medium: { contains: search, mode: 'insensitive' } },
        { medium_secondary: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Execute queries in parallel
    const [artworks, total] = await Promise.all([
      prisma.artwork.findMany({
        where: Object.keys(where).length > 0 ? where : undefined,
        include: {
          artist: {
            select: { id: true, name: true }
          }
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.artwork.count({
        where: Object.keys(where).length > 0 ? where : undefined
      })
    ]);

    // Format response
    const formattedArtworks = artworks.map(artwork => ({
      id: artwork.id.toString(),
      artistId: artwork.artist_id.toString(),
      artist: artwork.artist.name,
      medium1: artwork.medium,
      medium2: artwork.medium_secondary,
      priceRange: artwork.price_range,
      createdAt: artwork.createdAt,
      updatedAt: artwork.updatedAt
    }));

    res.status(200).json(
      successResponse(formattedArtworks, {
        pagination: {
          offset,
          limit,
          total,
          hasMore: offset + artworks.length < total
        }
      })
    );
  } catch (error) {
    console.error('Error fetching artworks:', error);
    const statusCode = error.statusCode || 500;
    const code = error.code || 'INTERNAL_ERROR';
    res.status(statusCode).json({
      status: 'error',
      error: { message: error.message || 'Internal server error', code }
    });
  }
}

function sanitizeCacheSegment(value) {
  if (!value) return '';
  return String(value).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

const cachedHandler = withRedisCache(handler, {
  ttl: 3600,
  key: 'artworks:list',
  keyGenerator: (req) => {
    const limit = parseInt(req.query.limit, 10) || 20;
    const offset = parseInt(req.query.offset, 10) || 0;
    const artistId = parseInt(req.query.artistId, 10) || 'all';
    const search = sanitizeCacheSegment(req.query.search) || 'all';
    return `artworks:list:${limit}:${offset}:${artistId}:${search}`;
  }
});

export default withRateLimit(cachedHandler, { windowMs: 60_000, max: 60, routeKey: 'artworks-v2-list' });
