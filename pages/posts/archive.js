import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import { useMemo } from "react";
import Layout from "../../components/layout";
import HighlightText from "../../components/HighlightText";
import {
  getExhibitions,
  getExhibitionPhotos,
  getCover,
  getArtists,
  searchExhibitions,
  slugifyArtist,
  ALL_YEARS,
  ALL_TYPES,
} from "../../lib/exhibitions";

// The archive reads its state from the URL (?q=&year=&type=&artist=&view=),
// so any filtered view can be shared as a link.

export default function Archive({ shows, covers, photoCounts, artists, years, types }) {
  const router = useRouter();
  const q = typeof router.query.q === "string" ? router.query.q : "";
  const year = typeof router.query.year === "string" ? router.query.year : "all";
  const type = typeof router.query.type === "string" ? router.query.type : "all";
  const artist = typeof router.query.artist === "string" ? router.query.artist : "all";
  const view = router.query.view === "timeline" ? "timeline" : "grid";

  function setParam(name, value) {
    const query = { ...router.query };
    if (value === "all" || value === "" || (name === "view" && value === "grid")) {
      delete query[name];
    } else {
      query[name] = value;
    }
    router.replace({ pathname: router.pathname, query }, undefined, {
      shallow: true,
      scroll: false,
    });
  }

  const searchResults = useMemo(() => searchExhibitions(q), [q]);

  const filtered = shows.filter((show) => {
    if (year !== "all" && show.year !== Number(year)) return false;
    if (type !== "all" && show.type !== type) return false;
    if (
      artist !== "all" &&
      ![...show.artists, ...show.performers].some(
        (a) => slugifyArtist(a.instagram || a.name) === artist
      )
    )
      return false;
    if (q && !searchResults.has(show.slug)) return false;
    return true;
  });

  const activeFilters = [
    q && { label: `Search: “${q}”`, clear: () => setParam("q", "") },
    year !== "all" && { label: `Year: ${year}`, clear: () => setParam("year", "all") },
    type !== "all" && { label: `Type: ${type}`, clear: () => setParam("type", "all") },
    artist !== "all" && {
      label: `Artist: ${(artists.find((a) => a.slug === artist) || {}).display || artist}`,
      clear: () => setParam("artist", "all"),
    },
  ].filter(Boolean);

  return (
    <Layout>
      <Head>
        <title>Shows & Artist Archive — ZXY Gallery</title>
        <link rel="icon" href="/favicon.ico" />
        <meta
          name="description"
          content="A complete archive of all ZXY Gallery exhibitions and artists, Bushwick Brooklyn"
        />
        <meta
          property="og:image"
          content="https://res.cloudinary.com/adamaslan/image/upload/v1666992137/ZXY%20/zxy-logo_cos9hl.jpg"
        />
      </Head>

      <h1>Shows &amp; Artist Archive</h1>
      <p>An ongoing archive of ZXY Gallery exhibitions in Bushwick, Brooklyn, assembled from gallery records and the gallery's Instagram. Some entries are partial and still being confirmed.</p>

      <div style={styles.filters}>
        <input
          type="text"
          placeholder="Search shows, artists or photo captions…"
          value={q}
          onChange={(e) => setParam("q", e.target.value)}
          style={styles.searchInput}
          aria-label="Search the archive"
        />
        <select
          value={year}
          onChange={(e) => setParam("year", e.target.value)}
          style={styles.select}
          aria-label="Filter by year"
        >
          <option value="all">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <select
          value={type}
          onChange={(e) => setParam("type", e.target.value)}
          style={styles.select}
          aria-label="Filter by exhibition type"
        >
          <option value="all">All Types</option>
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={artist}
          onChange={(e) => setParam("artist", e.target.value)}
          style={styles.select}
          aria-label="Filter by artist"
        >
          <option value="all">All Artists</option>
          {artists.map((a) => (
            <option key={a.slug} value={a.slug}>{a.display}</option>
          ))}
        </select>
        <div style={styles.viewToggle} role="group" aria-label="View">
          <button
            style={view === "grid" ? styles.viewActive : styles.viewButton}
            onClick={() => setParam("view", "grid")}
          >
            Grid
          </button>
          <button
            style={view === "timeline" ? styles.viewActive : styles.viewButton}
            onClick={() => setParam("view", "timeline")}
          >
            Timeline
          </button>
        </div>
      </div>

      <nav style={styles.yearNav} aria-label="Jump to year">
        {years.map((y) => (
          <button
            key={y}
            style={year === String(y) ? styles.yearActive : styles.yearButton}
            onClick={() => setParam("year", year === String(y) ? "all" : String(y))}
          >
            {y}
          </button>
        ))}
      </nav>

      {activeFilters.length > 0 && (
        <div style={styles.chips}>
          {activeFilters.map((f, i) => (
            <button key={i} style={styles.chip} onClick={f.clear}>
              {f.label} ✕
            </button>
          ))}
          <button
            style={styles.resetAll}
            onClick={() =>
              router.replace({ pathname: router.pathname, query: {} }, undefined, {
                shallow: true,
                scroll: false,
              })
            }
          >
            Reset all
          </button>
        </div>
      )}

      <p style={styles.count}>
        {filtered.length} show{filtered.length !== 1 ? "s" : ""}
      </p>

      {view === "grid" ? (
        <div style={styles.grid}>
          {filtered.map((show) => {
            const hit = q ? searchResults.get(show.slug) : null;
            return (
              <Link
                key={show.slug}
                href={`/posts/exhibitions/${show.slug}`}
                style={styles.card}
              >
                {covers[show.slug] && (
                  <img
                    src={covers[show.slug]}
                    alt={show.title}
                    style={styles.cardImage}
                    loading="lazy"
                  />
                )}
                <div style={styles.cardBody}>
                  <span style={styles.tag}>{show.type}</span>
                  <span style={styles.year}>
                    {show.year}
                    {show.yearConfirmed === false && (
                      <span style={styles.unconfirmed}> (year to be confirmed)</span>
                    )}
                  </span>
                  <h2 style={styles.cardTitle}>
                    <HighlightText text={show.title} query={q} />
                  </h2>
                  {show.description ? (
                    <p style={styles.desc}>
                      <HighlightText text={truncate(show.description, 220)} query={q} />
                    </p>
                  ) : (
                    <p style={styles.tbc}>Details to be confirmed with the gallery.</p>
                  )}
                  {photoCounts[show.slug] > 0 && (
                    <span style={styles.photoCount}>
                      {photoCounts[show.slug]} photo{photoCounts[show.slug] !== 1 ? "s" : ""}
                    </span>
                  )}
                  {hit && hit.captionHits.length > 0 && (
                    <p style={styles.captionHit}>
                      In photo captions: “
                      <HighlightText
                        text={truncate(hit.captionHits[0].caption.replace(/\s+/g, " "), 140)}
                        query={q}
                      />
                      ”
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <TimelineView shows={filtered} covers={covers} q={q} searchResults={searchResults} />
      )}

      {filtered.length === 0 && (
        <p style={{ textAlign: "center", color: "#999", marginTop: "2rem" }}>
          No shows match your search.
        </p>
      )}

      <p style={{ marginTop: "2rem" }}>
        Find more on our Instagram{" "}
        <a
          href="https://www.instagram.com/zxygallery/"
          target="_blank"
          rel="noopener noreferrer"
        >
          @zxygallery
        </a>
      </p>
      <h3>
        <Link href="/">Back to home</Link>
      </h3>
    </Layout>
  );
}

function TimelineView({ shows, covers, q, searchResults }) {
  const byYear = new Map();
  for (const show of shows) {
    if (!byYear.has(show.year)) byYear.set(show.year, []);
    byYear.get(show.year).push(show);
  }
  const years = [...byYear.keys()].sort((a, b) => b - a);
  return (
    <div>
      {years.map((y) => (
        <section key={y} style={styles.timelineYear}>
          <h2 style={styles.timelineYearLabel}>{y}</h2>
          <div style={styles.timelineTrack}>
            {byYear.get(y).map((show) => (
              <Link
                key={show.slug}
                href={`/posts/exhibitions/${show.slug}`}
                style={styles.timelineItem}
              >
                <span style={styles.timelineDot} aria-hidden="true" />
                <span style={styles.timelineDate}>
                  {show.dates?.text || ""}
                </span>
                <span style={styles.timelineTitle}>
                  <HighlightText text={show.title} query={q} />
                </span>
                <span style={styles.timelineType}>{show.type}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function truncate(text, max) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

export async function getStaticProps() {
  const shows = getExhibitions();
  const covers = {};
  const photoCounts = {};
  for (const show of shows) {
    covers[show.slug] = getCover(show);
    photoCounts[show.slug] = getExhibitionPhotos(show.slug).length;
  }
  const artists = getArtists().sort((a, b) => a.display.localeCompare(b.display));
  return {
    props: {
      shows,
      covers,
      photoCounts,
      artists,
      years: ALL_YEARS,
      types: ALL_TYPES,
    },
  };
}

const styles = {
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
    margin: "1.5rem 0 0.5rem",
    alignItems: "center",
  },
  searchInput: {
    padding: "0.5rem 0.75rem",
    fontSize: "1rem",
    border: "1px solid #ccc",
    borderRadius: "6px",
    flexGrow: 1,
    minWidth: "200px",
  },
  select: {
    padding: "0.5rem 0.75rem",
    fontSize: "1rem",
    border: "1px solid #ccc",
    borderRadius: "6px",
    background: "#fff",
    cursor: "pointer",
  },
  viewToggle: { display: "flex", gap: "0.25rem" },
  viewButton: {
    padding: "0.5rem 0.9rem",
    border: "1px solid #ccc",
    background: "#fff",
    borderRadius: "6px",
    cursor: "pointer",
  },
  viewActive: {
    padding: "0.5rem 0.9rem",
    border: "1px solid #333",
    background: "#333",
    color: "#fff",
    borderRadius: "6px",
    cursor: "pointer",
  },
  yearNav: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.4rem",
    margin: "0.75rem 0 0",
  },
  yearButton: {
    border: "none",
    background: "none",
    color: "#666",
    cursor: "pointer",
    fontSize: "0.95rem",
    padding: "0.15rem 0.4rem",
    textDecoration: "underline",
  },
  yearActive: {
    border: "none",
    background: "none",
    color: "#f30000c0",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: "0.95rem",
    padding: "0.15rem 0.4rem",
    textDecoration: "underline",
  },
  chips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
    margin: "0.75rem 0 0",
    alignItems: "center",
  },
  chip: {
    border: "1px solid #ddd",
    background: "#f6f6f6",
    borderRadius: "999px",
    padding: "0.2rem 0.7rem",
    fontSize: "0.85rem",
    cursor: "pointer",
  },
  resetAll: {
    border: "none",
    background: "none",
    color: "#f30000c0",
    cursor: "pointer",
    fontSize: "0.85rem",
    textDecoration: "underline",
  },
  count: { color: "#666", fontSize: "0.9rem", margin: "0.5rem 0 1rem" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "1.5rem",
  },
  card: {
    border: "1px solid #eaeaea",
    borderRadius: "10px",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    textDecoration: "none",
    color: "inherit",
  },
  cardImage: { width: "100%", height: "200px", objectFit: "cover" },
  cardBody: {
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
    flex: 1,
  },
  tag: {
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#f30000c0",
    fontWeight: 600,
  },
  year: { fontSize: "0.8rem", color: "#999" },
  unconfirmed: { fontStyle: "italic", color: "#bbb" },
  cardTitle: { margin: "0.25rem 0 0.5rem", fontSize: "1.25rem" },
  desc: { fontSize: "0.9rem", lineHeight: 1.5, color: "#444", margin: 0 },
  tbc: { fontSize: "0.9rem", color: "#aaa", fontStyle: "italic", margin: 0 },
  photoCount: { fontSize: "0.8rem", color: "#888" },
  captionHit: {
    fontSize: "0.8rem",
    color: "#666",
    background: "#fafafa",
    borderRadius: "6px",
    padding: "0.4rem 0.6rem",
    margin: "0.25rem 0 0",
  },
  timelineYear: { marginBottom: "2rem" },
  timelineYearLabel: { borderBottom: "1px solid #eee", paddingBottom: "0.25rem" },
  timelineTrack: { display: "flex", flexDirection: "column" },
  timelineItem: {
    display: "flex",
    alignItems: "baseline",
    gap: "0.75rem",
    padding: "0.6rem 0",
    borderBottom: "1px solid #f4f4f4",
    textDecoration: "none",
    color: "inherit",
    flexWrap: "wrap",
  },
  timelineDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#f30000c0",
    flexShrink: 0,
    alignSelf: "center",
  },
  timelineDate: { color: "#999", fontSize: "0.85rem", minWidth: "180px" },
  timelineTitle: { fontWeight: 600 },
  timelineType: { color: "#888", fontSize: "0.85rem" },
};
