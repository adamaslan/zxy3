const { slugifyArtist } = require('./artistSlug');

const PAGE_SIZE = 8;

function archiveGraphData(shows) {
  const byShow = new Map();
  const byPerson = new Map();
  for (const show of shows) {
    const artists = new Map();
    for (const [{ name, instagram, role }, fallback] of [...(show.artists || []).map(p => [p, "Artist"]), ...(show.performers || []).map(p => [p, "Performer"])]) {
      const label = name?.trim() || (instagram?.trim() ? `@${instagram.trim().replace(/^@/, '')}` : '');
      if (!label) continue;
      const key = slugifyArtist(instagram || name);
      if (!key) continue;
      if (!byPerson.has(key) || (name && byPerson.get(key).startsWith('@'))) byPerson.set(key, label);
      if (!artists.has(key)) artists.set(key, new Set());
      artists.get(key).add(role || fallback);
    }
    byShow.set(show.slug, { label: show.title, artists, show });
  }
  return { byShow, byPerson };
}

// The overview draws the whole archive network at once: every exhibition on an
// outer ellipse, every credited person inside at the average angle of their
// shows, and one edge per recorded show-person credit. Positions are fully
// deterministic so tests and re-renders are stable.
function overviewGraph({ byShow, byPerson }) {
  const showIds = [...byShow.keys()];
  const angleOf = new Map(showIds.map((slug, i) => [slug, (i / showIds.length) * Math.PI * 2 - Math.PI / 2]));
  const links = new Map();
  const edges = [];
  for (const [slug, { artists }] of byShow) {
    for (const [key, roles] of artists) {
      edges.push([`show:${slug}`, `artist:${key}`]);
      let link = links.get(key);
      if (!link) links.set(key, (link = { angles: [], roles: new Set() }));
      link.angles.push(angleOf.get(slug));
      for (const role of roles) link.roles.add(role);
    }
  }
  const people = [...links.entries()].map(([key, { angles, roles }]) => {
    const x = angles.reduce((sum, a) => sum + Math.cos(a), 0);
    const y = angles.reduce((sum, a) => sum + Math.sin(a), 0);
    return { key, angle: Math.atan2(y, x), roles: [...roles] };
  }).sort((a, b) => a.angle - b.angle || (a.key < b.key ? -1 : 1));
  // People credited on the same shows share an angle; spread each such band
  // across three inner rings with small angle offsets so nodes stay readable.
  const bands = new Map();
  for (const person of people) {
    const band = Math.round(person.angle / 0.09);
    if (!bands.has(band)) bands.set(band, []);
    bands.get(band).push(person);
  }
  const spread = [...bands.values()].flatMap((band) => band.map((person, k) => ({
    ...person,
    angle: person.angle + (k - (band.length - 1) / 2) * 0.05,
    ring: [0.68, 0.52, 0.36][k % 3],
  })));
  const point = (angle, ring, rx, ry, cx, cy) => [cx + Math.cos(angle) * rx * ring, cy + Math.sin(angle) * ry * ring];
  const nodes = showIds.map((slug) => {
    const angle = angleOf.get(slug);
    return {
      id: `show:${slug}`, label: byShow.get(slug).label, kind: 'exhibition',
      desktop: point(angle, 1, 42, 36, 50, 48), mobile: point(angle, 1, 33, 42, 50, 48),
      side: Math.sin(angle) < 0 ? 'above' : 'below',
    };
  });
  for (const { key, angle, ring, roles } of spread) {
    nodes.push({
      id: `artist:${key}`, label: byPerson.get(key), kind: 'artist', roles, quiet: true,
      desktop: point(angle, ring, 42, 36, 50, 48), mobile: point(angle, ring, 33, 42, 50, 48),
      side: Math.sin(angle) < 0 ? 'above' : 'below',
    });
  }
  return { nodes, edges, pageCount: 1, page: 0 };
}

function exhibitionGraph({ byShow, byPerson }, slug, page = 0) {
  const show = byShow.get(slug);
  if (!show) return { nodes: [], edges: [], pageCount: 0, page: 0 };
  const artists = [...show.artists.keys()];
  const pageCount = Math.max(1, Math.ceil(artists.length / PAGE_SIZE));
  const current = Math.min(Math.max(0, page), pageCount - 1);
  const nodes = [{ id: `show:${slug}`, label: show.label, desktop: [50, 16], mobile: [50, 12], side: 'above', kind: 'exhibition' }];
  const edges = [];
  artists.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE).forEach((key, i, visible) => {
    const cols = Math.min(visible.length, 4);
    const x = 13 + (cols === 1 ? 37 : (i % 4) * 74 / (cols - 1));
    const mobileX = visible.length === 1 ? 50 : i % 2 === 0 ? 25 : 75;
    nodes.push({ id: `artist:${key}`, label: byPerson.get(key), desktop: [x, i < 4 ? 44 : 75], mobile: [mobileX, 30 + Math.floor(i / 2) * 18], side: 'below', kind: 'artist', roles: [...show.artists.get(key)] });
    edges.push([`show:${slug}`, `artist:${key}`]);
  });
  return { nodes, edges, pageCount, page: current };
}

module.exports = { archiveGraphData, exhibitionGraph, overviewGraph };
