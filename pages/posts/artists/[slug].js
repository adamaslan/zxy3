import Link from "next/link";
import Head from "next/head";
import Layout from "../../../components/layout";
import {
  getArtists,
  getArtist,
  getArtistExhibitions,
  getCover,
} from "../../../lib/exhibitions";

export default function ArtistPage({ artist, shows, covers }) {
  const title = `${artist.display} — ZXY Gallery artist archive`;
  return (
    <Layout>
      <Head>
        <title>{title}</title>
        <link rel="icon" href="/favicon.ico" />
        <meta
          name="description"
          content={`Exhibitions at ZXY Gallery featuring ${artist.display}.`}
        />
      </Head>

      <p style={styles.breadcrumb}>
        <Link href="/posts/archive">← Archive</Link>
      </p>

      <h1 style={styles.title}>{artist.display}</h1>
      <p style={styles.meta}>
        {artist.roles.includes("performer") && !artist.roles.includes("artist")
          ? "Performer at ZXY Gallery"
          : "Artist at ZXY Gallery"}
        {artist.instagram && (
          <>
            {" · "}
            <a
              href={`https://www.instagram.com/${artist.instagram}/`}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{artist.instagram}
            </a>
          </>
        )}
      </p>

      <h3 style={styles.sectionLabel}>
        {shows.length} exhibition{shows.length !== 1 ? "s" : ""}
      </h3>
      <div style={styles.grid}>
        {shows.map((show) => (
          <Link
            key={show.slug}
            href={`/posts/exhibitions/${show.slug}`}
            style={styles.card}
          >
            {covers[show.slug] && (
              <img src={covers[show.slug]} alt={show.title} style={styles.cardImage} loading="lazy" />
            )}
            <div style={styles.cardBody}>
              <span style={styles.year}>{show.year}</span>
              <h2 style={styles.cardTitle}>{show.title}</h2>
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: getArtists().map((a) => ({ params: { slug: a.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const artist = getArtist(params.slug);
  if (!artist) return { notFound: true };
  const shows = getArtistExhibitions(params.slug);
  const covers = {};
  for (const show of shows) covers[show.slug] = getCover(show);
  return { props: { artist, shows, covers } };
}

const styles = {
  breadcrumb: { fontSize: "0.9rem" },
  title: { margin: "0.25rem 0" },
  meta: { color: "#777", marginTop: 0 },
  sectionLabel: {
    margin: "1.5rem 0 0.75rem",
    fontSize: "0.85rem",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#888",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "1.25rem",
  },
  card: {
    border: "1px solid #eaeaea",
    borderRadius: "10px",
    overflow: "hidden",
    textDecoration: "none",
    color: "inherit",
    display: "flex",
    flexDirection: "column",
  },
  cardImage: { width: "100%", height: "180px", objectFit: "cover" },
  cardBody: { padding: "1rem" },
  year: { fontSize: "0.8rem", color: "#999" },
  cardTitle: { margin: "0.25rem 0 0", fontSize: "1.1rem" },
};
