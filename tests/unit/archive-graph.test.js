const { archiveGraphData, exhibitionGraph, overviewGraph } = require('../../lib/archiveGraph');
const { loadExhibitions } = require('../../lib/loadExhibitions');

test('deduplicates people and records all distinct artist, performer and explicit credits', () => {
  const data = archiveGraphData([{ slug: 'show-a', title: 'Show A', artists: [
    { name: null, instagram: 'a_handle' }, { name: 'Artist A', instagram: 'a_handle' }, {},
  ], performers: [{ name: 'Performer' }, { name: 'Artist A', instagram: 'a_handle', role: 'Musician' }] }]);
  const graph = exhibitionGraph(data, 'show-a');
  expect(graph.nodes.map(({ label }) => label)).toEqual(['Show A', 'Artist A', 'Performer']);
  expect(graph.edges).toEqual([['show:show-a', 'artist:a-handle'], ['show:show-a', 'artist:performer']]);
  expect(graph.nodes[1].roles).toEqual(['Artist','Musician']);
});

test('overview renders the full network: every exhibition, every credited person, every link', () => {
  const shows = loadExhibitions();
  const data = archiveGraphData(shows);
  const graph = overviewGraph(data);
  expect(graph.pageCount).toBe(1);
  expect(graph.nodes.filter(n => n.kind === 'exhibition').map(n => n.id)).toEqual(shows.map(s => `show:${s.slug}`));
  const people = graph.nodes.filter(n => n.kind === 'artist');
  expect(people).toHaveLength(data.byPerson.size);
  expect(people.every(n => n.quiet && n.roles.length > 0)).toBe(true);
  const expectedEdges = [];
  for (const [slug, show] of data.byShow) for (const key of show.artists.keys()) expectedEdges.push([`show:${slug}`, `artist:${key}`]);
  expect(graph.edges).toEqual(expectedEdges);
  const ids = new Set(graph.nodes.map(n => n.id));
  for (const [from, to] of graph.edges) { expect(ids.has(from)).toBe(true); expect(ids.has(to)).toBe(true); }
  for (const node of graph.nodes) for (const [x, y] of [node.desktop, node.mobile]) {
    expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(100);
    expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(100);
  }
  expect(overviewGraph(data)).toEqual(graph);
  expect(exhibitionGraph(data, 'holiday-market-2022').nodes).toHaveLength(1);
});

test('show pages retain every recorded person, including long credits', () => {
  const data = archiveGraphData(loadExhibitions());
  for (const [slug, show] of data.byShow) {
    const pages = Array.from({ length: exhibitionGraph(data, slug).pageCount }, (_, i) => exhibitionGraph(data, slug, i));
    expect(pages.flatMap(p=>p.edges.map(([, id]) => id))).toEqual([...show.artists.keys()].map(id=>`artist:${id}`));
  }
});
