const { archiveGraphData, exhibitionGraph, sampleGraph } = require('../../lib/archiveGraph');

test('builds only recorded artist links, not performer links, and deduplicates artists', () => {
  const data = archiveGraphData([{ slug: 'show-a', title: 'Show A', artists: [
    { name: null, instagram: 'a_handle' }, { name: 'Artist A', instagram: 'a_handle' }, {},
  ], performers: [{ name: 'Performer' }] }]);
  const graph = exhibitionGraph(data, 'show-a');
  expect(graph.nodes.map(({ label }) => label)).toEqual(['Show A', 'Artist A']);
  expect(graph.edges).toEqual([['show:show-a', 'artist:a-handle']]);
});

test('uses the source-backed sample only where those connections still exist', () => {
  const data = archiveGraphData([{ slug: 'incipient-ferality', title: 'Incipient Ferality', artists: [
    { name: 'Jared Friedman', instagram: 'jaredfriedman' }, { name: 'Somebody else' },
  ] }]);
  expect(sampleGraph(data).edges).toEqual([['show:incipient-ferality', 'artist:jaredfriedman']]);
  expect(sampleGraph(archiveGraphData([])).nodes).toEqual([]);
});

test('pages long artist lists without losing any links, and keeps an isolated show', () => {
  const artists = Array.from({ length: 11 }, (_, i) => ({ name: `Artist ${i}` }));
  const data = archiveGraphData([{ slug: 'long', title: 'Long', artists }, { slug: 'empty', title: 'Empty' }]);
  const first = exhibitionGraph(data, 'long');
  const second = exhibitionGraph(data, 'long', 1);
  expect(first.pageCount).toBe(2);
  expect(new Set([...first.edges, ...second.edges].map(([, id]) => id)).size).toBe(11);
  expect(exhibitionGraph(data, 'empty').nodes).toHaveLength(1);
  expect(exhibitionGraph(data, 'empty').edges).toEqual([]);
});
