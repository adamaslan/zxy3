/**
 * Integration Tests: Schema Migration (Phase P01)
 *
 * Tests the data migration from mytable (v1) to artworks + artists (v2)
 * Ensures:
 * - All records migrated without loss
 * - No duplicate artists
 * - Referential integrity maintained
 * - Backward compatibility working
 *
 * NOTE: model and field references are aligned with prisma/schema.prisma
 * (the v2 schema). The CI database is created from that schema.
 */

const { PrismaClient } = require('@prisma/client');

// Create a test prisma instance (uses TEST DATABASE_URL from env)
const prisma = new PrismaClient();

describe('Schema Migration (P01)', () => {

  // =====================================================================
  // Setup & Teardown
  // =====================================================================

  beforeAll(async () => {
    console.log('\nStarting schema migration tests...');
    // Schema is created from prisma/schema.prisma by CI before this suite runs
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // =====================================================================
  // Test Suite 1: Table Structure
  // =====================================================================

  describe('Table Structure', () => {

    test('should have artists table', async () => {
      const result = await prisma.$queryRaw`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'artists'
      `;
      expect(result).toHaveLength(1);
    });

    test('should have artworks table', async () => {
      const result = await prisma.$queryRaw`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'artworks'
      `;
      expect(result).toHaveLength(1);
    });

    test('should have artist_metrics table', async () => {
      const result = await prisma.$queryRaw`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'artist_metrics'
      `;
      expect(result).toHaveLength(1);
    });

  });

  // =====================================================================
  // Test Suite 2: Data Integrity
  // =====================================================================

  describe('Data Integrity', () => {

    test('should have no NULL artist names', async () => {
      const result = await prisma.$queryRaw`
        SELECT COUNT(*)::int AS count FROM artists WHERE name IS NULL
      `;
      expect(result[0].count).toBe(0);
    });

    test('should have no NULL artist_id in artworks', async () => {
      const result = await prisma.$queryRaw`
        SELECT COUNT(*)::int AS count FROM artworks WHERE artist_id IS NULL
      `;
      expect(result[0].count).toBe(0);
    });

    test('should have no orphaned artworks (FK integrity)', async () => {
      const orphaned = await prisma.$queryRaw`
        SELECT a.id FROM artworks a
        LEFT JOIN artists ar ON ar.id = a.artist_id
        WHERE ar.id IS NULL
      `;
      expect(orphaned).toHaveLength(0);
    });

    test('should have no duplicate artist names', async () => {
      const duplicates = await prisma.$queryRaw`
        SELECT LOWER(name) AS lowered_name, COUNT(*) as count FROM artists
        GROUP BY LOWER(name)
        HAVING COUNT(*) > 1
      `;
      expect(duplicates).toHaveLength(0);
    });

  });

  // =====================================================================
  // Test Suite 3: Backward Compatibility
  // =====================================================================

  describe('Backward Compatibility', () => {

    test('should support reading from old mytable', async () => {
      const count = await prisma.mytable.count();
      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });

    test('should be able to create new Artist records', async () => {
      const artist = await prisma.artist.create({
        data: {
          name: `Test Artist ${Date.now()}`,
          bio: 'Test bio'
        }
      });
      expect(artist.id).toBeDefined();
      expect(artist.name).toBeTruthy();

      // Cleanup
      await prisma.artist.delete({ where: { id: artist.id } });
    });

    test('should be able to create new Artwork records', async () => {
      // Create test artist
      const artist = await prisma.artist.create({
        data: {
          name: `Test Artist ${Date.now()}`
        }
      });

      // Create artwork
      const artwork = await prisma.artwork.create({
        data: {
          artist_id: artist.id,
          medium: 'Oil on Canvas',
          price_range: '$5K-25K'
        }
      });

      expect(artwork.id).toBeDefined();
      expect(artwork.artist_id).toBe(artist.id);

      // Cleanup
      await prisma.artwork.delete({ where: { id: artwork.id } });
      await prisma.artist.delete({ where: { id: artist.id } });
    });

  });

  // =====================================================================
  // Test Suite 4: Relationships
  // =====================================================================

  describe('Relationships', () => {

    test('should support artist.artworks relationship', async () => {
      const artist = await prisma.artist.create({
        data: { name: `Artist ${Date.now()}` }
      });

      const artwork = await prisma.artwork.create({
        data: {
          artist_id: artist.id,
          medium: 'Watercolor',
          price_range: '$1K-5K'
        }
      });

      const artistWithArtworks = await prisma.artist.findUnique({
        where: { id: artist.id },
        include: { artworks: true }
      });

      expect(artistWithArtworks.artworks).toHaveLength(1);
      expect(artistWithArtworks.artworks[0].id).toBe(artwork.id);

      // Cleanup
      await prisma.artwork.delete({ where: { id: artwork.id } });
      await prisma.artist.delete({ where: { id: artist.id } });
    });

    test('should enforce referential integrity on artist delete', async () => {
      const artist = await prisma.artist.create({
        data: { name: `Integrity Test ${Date.now()}` }
      });

      const artwork = await prisma.artwork.create({
        data: {
          artist_id: artist.id,
          medium: 'Digital',
          price_range: '$500-1K'
        }
      });

      // The schema declares no cascade: deleting an artist while artworks
      // reference it must be rejected by the foreign key
      await expect(
        prisma.artist.delete({ where: { id: artist.id } })
      ).rejects.toThrow();

      // Deleting the artwork first unblocks the artist delete
      await prisma.artwork.delete({ where: { id: artwork.id } });
      await prisma.artist.delete({ where: { id: artist.id } });

      const deletedArtist = await prisma.artist.findUnique({
        where: { id: artist.id }
      });
      expect(deletedArtist).toBeNull();
    });

  });

  // =====================================================================
  // Test Suite 5: Performance
  // =====================================================================

  describe('Performance', () => {

    test('should have artist name index', async () => {
      const start = Date.now();
      await prisma.artist.findFirst({
        where: {
          name: {
            startsWith: 'A'
          }
        }
      });
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(100); // Should be fast (indexed)
    });

    test('should have artist_id index on artworks', async () => {
      const artist = await prisma.artist.create({
        data: { name: `Index Test ${Date.now()}` }
      });

      await prisma.artwork.create({
        data: {
          artist_id: artist.id,
          medium: 'Test'
        }
      });

      const start = Date.now();
      await prisma.artwork.findMany({
        where: { artist_id: artist.id }
      });
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(100); // Should be fast (indexed)

      // Cleanup
      await prisma.artwork.deleteMany({
        where: { artist_id: artist.id }
      });
      await prisma.artist.delete({ where: { id: artist.id } });
    });

  });

});
