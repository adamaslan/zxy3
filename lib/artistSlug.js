function slugifyArtist(nameOrHandle) {
  return (nameOrHandle || '')
    .toLowerCase()
    .replace(/^@/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

module.exports = { slugifyArtist };
