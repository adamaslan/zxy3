function extractCredit(caption) {
  if (!caption) return null;
  let match = caption.match(/[📷📸]\s*:?\s*@([A-Za-z0-9._]+)/);
  if (match) return "@" + match[1];
  match = caption.match(/(?:photo|video|flyer)\s+by:?\s*@([A-Za-z0-9._]+)/i);
  if (match) return "@" + match[1];
  match = caption.match(/video\s+by:?\s*([A-Z][a-z]+ [A-Z][a-z]+)/);
  if (match) return match[1];
  return null;
}

function extractArtworkBy(caption) {
  if (!caption) return null;

  // Only show a singular credit when the caption names one handle directly.
  // Colon-led and adjacent-handle forms are usually group rosters.
  let match = caption.match(/\bwork(?:s)?\s+by\s+@([A-Za-z0-9._]+)/i);
  if (match && !/^\s*@/.test(caption.slice(match.index + match[0].length))) {
    return "@" + match[1];
  }

  // Some captions say "works from group exhibition [title] by @handle".
  // Only accept a handle after the first "by" in that phrase so later role
  // credits cannot be mistaken for the artist.
  match = caption.match(
    /\bwork(?:s)?\s+from\b(?:(?!\bby\b)[\s\S])*?\bby\s+@([A-Za-z0-9._]+)/i
  );
  if (match && !/^\s*@/.test(caption.slice(match.index + match[0].length))) {
    return "@" + match[1];
  }
  return null;
}

module.exports = { extractCredit, extractArtworkBy };
