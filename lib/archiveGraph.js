const { slugifyArtist } = require('./artistSlug');

// Positions for the small, source-backed diagram shown in the review mockup.
const SAMPLE = [
  ['spatial-directionality', [28, 38], [50, 24], 'above', ['kate-feigles', 'jaredfriedman']],
  ['incipient-ferality', [20, 60], [24, 43], 'below', ['jaredfriedman']],
  ['atonement-ii', [69, 37], [76, 68], 'above', ['anastasiashi-art', 'brian-andrew-whiteley']],
  ['correlations-darkness', [72, 62], [73, 86], 'above', ['anastasiashi-art', 'annalise-yuri', 'aphroditenavab']],
];
const SAMPLE_PEOPLE = {
  'kate-feigles': [[16, 25], [18, 16], 'above'],
  jaredfriedman: [[38, 51], [71, 36], 'below'],
  'anastasiashi-art': [[58, 49], [30, 71], 'above'],
  'brian-andrew-whiteley': [[82, 21], [67, 56], 'above'],
  'annalise-yuri': [[60, 78], [25, 88], 'below'],
  aphroditenavab: [[85, 77], [76, 94], 'below'],
};
const PAGE_SIZE = 8;

function archiveGraphData(shows) {
  const byShow = new Map();
  const byPerson = new Map();
  for (const show of shows) {
    const artists = new Set();
    for (const { name, instagram } of show.artists || []) {
      const label = name?.trim() || (instagram?.trim() ? `@${instagram.trim().replace(/^@/, '')}` : '');
      if (!label) continue;
      const key = slugifyArtist(instagram || name);
      if (!key) continue;
      if (!byPerson.has(key) || (name && byPerson.get(key).startsWith('@'))) byPerson.set(key, label);
      artists.add(key);
    }
    byShow.set(show.slug, { label: show.title, artists });
  }
  return { byShow, byPerson };
}

function sampleGraph({ byShow, byPerson }) {
  const nodes = new Map(), edges = [];
  for (const [slug, desktop, mobile, side, artists] of SAMPLE) {
    const show = byShow.get(slug);
    if (!show) continue;
    for (const key of artists) {
      if (!show.artists.has(key)) continue;
      const [personDesktop, personMobile, personSide] = SAMPLE_PEOPLE[key];
      nodes.set(key, { id: `artist:${key}`, label: byPerson.get(key), desktop: personDesktop, mobile: personMobile, side: personSide, kind: 'artist' });
      edges.push([`show:${slug}`, `artist:${key}`]);
      nodes.set(slug, { id: `show:${slug}`, label: show.label, desktop, mobile, side, kind: 'exhibition' });
    }
  }
  return { nodes: [...nodes.values()], edges };
}

function exhibitionGraph({ byShow, byPerson }, slug, page = 0) {
  const show = byShow.get(slug);
  if (!show) return { nodes: [], edges: [], pageCount: 0, page: 0 };
  const artists = [...show.artists];
  const pageCount = Math.max(1, Math.ceil(artists.length / PAGE_SIZE));
  const current = Math.min(Math.max(0, page), pageCount - 1);
  const nodes = [{ id: `show:${slug}`, label: show.label, desktop: [50, 16], mobile: [50, 12], side: 'above', kind: 'exhibition' }];
  const edges = [];
  artists.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE).forEach((key, i, visible) => {
    const cols = Math.min(visible.length, 4);
    const x = 13 + (cols === 1 ? 37 : (i % 4) * 74 / (cols - 1));
    const mobileX = visible.length === 1 ? 50 : i % 2 === 0 ? 25 : 75;
    nodes.push({ id: `artist:${key}`, label: byPerson.get(key), desktop: [x, i < 4 ? 44 : 75], mobile: [mobileX, 30 + Math.floor(i / 2) * 18], side: 'below', kind: 'artist' });
    edges.push([`show:${slug}`, `artist:${key}`]);
  });
  return { nodes, edges, pageCount, page: current };
}

module.exports = { archiveGraphData, exhibitionGraph, sampleGraph };
