import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";
import { setQueryParam } from "../../lib/archiveQuery";
import Layout from "../../components/layout";
import ArchiveGraph from "../../components/ArchiveGraph";
import HighlightText from "../../components/HighlightText";
import archiveStyles from "../../styles/archive.module.css";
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
  const view = ["timeline", "graph"].includes(router.query.view) ? router.query.view : "grid";

  function setParam(name, value) {
    const query = setQueryParam(router.query, name, value);
    router.replace({ pathname: router.pathname, query }, undefined, {
      shallow: true,
      scroll: false,
    });
  }

  const searchResults = useMemo(() => searchExhibitions(q), [q]);

  const filtered = useMemo(() => shows.filter((show) => {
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
  }), [shows, year, artist, type, q, searchResults]);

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
        <title>Past Exhibitions | ZXY Gallery</title>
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

      <div className={archiveStyles.timesArchive}>
      <h1 className={archiveStyles.pageTitle}>Past Exhibitions</h1>
      <p className={archiveStyles.intro}>An ongoing archive of ZXY Gallery exhibitions in Bushwick, Brooklyn, assembled from gallery records and the gallery's Instagram. Some entries are partial and still being confirmed.</p>

      <div className={archiveStyles.layout}>
        <nav className={archiveStyles.sidebar} aria-label="Exhibition archive navigation">
          <h2>Browse by year</h2>
          <ul className={archiveStyles.years}>
            {["all", ...years.map(String)].map((y) => (
              <li key={y}>
                <button
                  type="button"
                  aria-pressed={year === y}
                  onClick={() => setParam("year", y)}
                >
                  {y === "all" ? "All years" : y}
                </button>
              </li>
            ))}
          </ul>
          <ul className={archiveStyles.related}>
            <li><Link href="/posts/pastshows-classic">Original listings and artwork search</Link></li>
            <li><Link href="/">Back to the gallery homepage</Link></li>
          </ul>
        </nav>
        <main className={archiveStyles.results}>
          <div className={archiveStyles.filters}>
            <div className={archiveStyles.searchBox}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.5 4.5" /></svg>
              <input type="search" placeholder="Search the archive" value={q}
                onChange={(event) => setParam("q", event.target.value)}
                aria-label="Search shows, artists and photo captions" />
            </div>
            <ArchiveFilters {...{ artist, artists, type, types, setParam }} />
            <div style={styles.viewToggle} role="group" aria-label="View">
              <button
                style={view === "grid" ? styles.viewActive : styles.viewButton}
                aria-pressed={view === "grid"}
                onClick={() => setParam("view", "grid")}
              >
                Grid
              </button>
              <button
                style={view === "timeline" ? styles.viewActive : styles.viewButton}
                aria-pressed={view === "timeline"}
                onClick={() => setParam("view", "timeline")}
              >
                Timeline
              </button>
              <button
                style={view === "graph" ? styles.viewActive : styles.viewButton}
                aria-pressed={view === "graph"}
                onClick={() => setParam("view", "graph")}
              >
                Graph
              </button>
            </div>
          </div>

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

          <p style={styles.count} aria-live="polite">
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
          ) : view === "graph" ? (
            <ArchiveGraph key={JSON.stringify([q, year, artist, type])} shows={filtered} preferSample={activeFilters.length === 0} />
          ) : (
            <TimelineView shows={filtered} covers={covers} q={q} searchResults={searchResults} />
          )}

          {filtered.length === 0 && (
            <p style={{ textAlign: "center", color: "#999", marginTop: "2rem" }}>
              No shows match your search.
            </p>
          )}
        </main>
      </div>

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
      </div>
    </Layout>
  );
}

function ArchiveFilters({ artist, artists, type, types, setParam }) {
  const [open, setOpen] = useState(false);
  const [artistQuery, setArtistQuery] = useState("");
  const panel = useRef(null);
  const toggle = useRef(null);
  const active = Number(type !== "all") + Number(artist !== "all");
  const matches = artists.filter((item) => item.display.toLowerCase().includes(artistQuery.trim().toLowerCase()));

  function close(returnFocus = false) {
    setOpen(false);
    setArtistQuery("");
    if (returnFocus) toggle.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const outside = (event) => { if (!panel.current?.contains(event.target)) close(); };
    const escape = (event) => { if (event.key === "Escape") { event.preventDefault(); close(true); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className={archiveStyles.dropdown} ref={panel}>
      <button type="button" className={archiveStyles.dropdownToggle} ref={toggle}
        aria-expanded={open} aria-controls="archive-filter-panel"
        onClick={() => open ? close() : setOpen(true)}>
        Filters{active ? ` (${active})` : ""}
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
      </button>
      {open && (
        <div id="archive-filter-panel" className={archiveStyles.dropdownPanel}>
          <div className={archiveStyles.popupHeader}>
            <h2>Refine your search</h2>
            <button type="button" aria-label="Close filters" onClick={() => close(true)}>✕</button>
          </div>
          <label className={archiveStyles.filterLabel}>Exhibition type
            <select value={type} onChange={(event) => setParam("type", event.target.value)}>
              <option value="all">All types</option>
              {types.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className={archiveStyles.filterLabel}>Artist
            <input type="search" value={artistQuery} placeholder="Find an artist by name"
              onChange={(event) => setArtistQuery(event.target.value)} />
          </label>
          <div className={archiveStyles.artistOptions}>
            {!artistQuery.trim() && <button type="button" aria-pressed={artist === "all"}
              onClick={() => setParam("artist", "all")}>All artists</button>}
            {matches.map(({ slug, display }) => (
              <button key={slug} type="button" aria-pressed={artist === slug}
                onClick={() => setParam("artist", slug)}>{display}</button>
            ))}
            {!matches.length && <p>No matching artists.</p>}
          </div>
          <button type="button" className={archiveStyles.done} onClick={() => close(true)}>Done</button>
        </div>
      )}
    </div>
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
    gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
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
