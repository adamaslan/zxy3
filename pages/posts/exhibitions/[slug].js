import Link from "next/link";
import Head from "next/head";
import Layout from "../../../components/layout";
import ExhibitionGallery from "../../../components/ExhibitionGallery";
import {
  getExhibitions,
  getExhibition,
  getExhibitionPhotos,
  getAdjacentExhibitions,
  getRelatedExhibitions,
  getCover,
  slugifyArtist,
} from "../../../lib/exhibitions";

export default function ExhibitionPage({ exhibition, photos, newer, older, related, cover, ogImage }) {
  const title = `${exhibition.title} — ZXY Gallery`;
  const description =
    exhibition.description ||
    `${exhibition.title}, a ${exhibition.type.toLowerCase()} at ZXY Gallery, Bushwick, Brooklyn (${exhibition.year}).`;

  return (
    <Layout>
      <Head>
        <title>{title}</title>
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content={description.slice(0, 300)} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description.slice(0, 300)} />
        <meta property="og:type" content="article" />
        {ogImage && <meta property="og:image" content={ogImage} />}
      </Head>

      <article>
        <p style={styles.breadcrumb}>
          <Link href="/posts/archive">← Archive</Link>
        </p>

        <span style={styles.tag}>{exhibition.type}</span>
        <h1 style={styles.title}>{exhibition.title}</h1>
        <p style={styles.dates}>
          {exhibition.dates?.text || exhibition.year}
          {exhibition.yearConfirmed === false && (
            <span style={styles.unconfirmed}> (year to be confirmed)</span>
          )}
        </p>

        {cover && (
          <img src={cover} alt={exhibition.title} style={styles.cover} />
        )}

        {exhibition.description ? (
          <p style={styles.description}>{exhibition.description}</p>
        ) : (
          <p style={styles.tbc}>Exhibition description to be confirmed with the gallery.</p>
        )}

        {exhibition.artists.length > 0 && (
          <section>
            <h3 style={styles.sectionLabel}>Artists</h3>
            <ul style={styles.list}>
              {exhibition.artists.map((a, i) => (
                <li key={i}>
                  <Link href={`/posts/artists/${slugifyArtist(a.instagram || a.name)}`}>
                    {a.name || "@" + a.instagram}
                  </Link>
                  {a.instagram && (
                    <>
                      {" · "}
                      <a
                        href={`https://www.instagram.com/${a.instagram}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        @{a.instagram}
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {exhibition.performers.length > 0 && (
          <section>
            <h3 style={styles.sectionLabel}>Performances &amp; Readings</h3>
            <ul style={styles.list}>
              {exhibition.performers.map((p, i) => (
                <li key={i}>
                  <Link href={`/posts/artists/${slugifyArtist(p.instagram || p.name)}`}>
                    {p.name || "@" + p.instagram}
                  </Link>
                  {p.instagram && (
                    <>
                      {" · "}
                      <a
                        href={`https://www.instagram.com/${p.instagram}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        @{p.instagram}
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {photos.length > 0 && (
          <section>
            <h3 style={styles.sectionLabel}>Photos</h3>
            <ExhibitionGallery photos={photos} />
            <p style={styles.photoNote}>
              Photos from the gallery's Instagram
              (<a href="https://www.instagram.com/zxygallery/" target="_blank" rel="noopener noreferrer">@zxygallery</a>).
              Captions and credits are shown where the original posts included them.
            </p>
          </section>
        )}

        {exhibition.notes && <p style={styles.notes}>{exhibition.notes}</p>}

        {related.length > 0 && (
          <section>
            <h3 style={styles.sectionLabel}>Related exhibitions</h3>
            <ul style={styles.list}>
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/posts/exhibitions/${r.slug}`}>{r.title}</Link>
                  {" · "}
                  <span style={styles.relatedMeta}>{r.year}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav style={styles.prevNext} aria-label="More exhibitions">
          <span>
            {older && (
              <Link href={`/posts/exhibitions/${older.slug}`}>← {older.title}</Link>
            )}
          </span>
          <span>
            {newer && (
              <Link href={`/posts/exhibitions/${newer.slug}`}>{newer.title} →</Link>
            )}
          </span>
        </nav>
      </article>
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: getExhibitions().map((e) => ({ params: { slug: e.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const exhibition = getExhibition(params.slug);
  if (!exhibition) return { notFound: true };
  const { newer, older } = getAdjacentExhibitions(params.slug);
  const cover = getCover(exhibition);
  return {
    props: {
      exhibition,
      photos: getExhibitionPhotos(params.slug),
      newer,
      older,
      related: getRelatedExhibitions(params.slug),
      cover,
      // og:image needs an absolute URL for share previews to resolve
      ogImage: cover && cover.startsWith("/") ? `https://zxygallery.com${cover}` : cover,
    },
  };
}

const styles = {
  breadcrumb: { fontSize: "0.9rem" },
  tag: {
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#f30000c0",
    fontWeight: 600,
  },
  title: { margin: "0.25rem 0" },
  dates: { color: "#777", marginTop: 0 },
  unconfirmed: { fontStyle: "italic", color: "#aaa", fontSize: "0.9em" },
  cover: { width: "100%", maxWidth: "720px", height: "auto", borderRadius: "6px" },
  description: { lineHeight: 1.6, maxWidth: "720px" },
  tbc: { color: "#999", fontStyle: "italic" },
  sectionLabel: {
    margin: "1.5rem 0 0.25rem",
    fontSize: "0.85rem",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#888",
  },
  list: { margin: 0, paddingLeft: "1.2rem", lineHeight: 1.7 },
  photoNote: { fontSize: "0.8rem", color: "#999" },
  notes: {
    fontSize: "0.85rem",
    color: "#888",
    borderLeft: "3px solid #eee",
    paddingLeft: "0.75rem",
    marginTop: "1.5rem",
  },
  relatedMeta: { color: "#999", fontSize: "0.85rem" },
  prevNext: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "2.5rem",
    paddingTop: "1rem",
    borderTop: "1px solid #eee",
    gap: "1rem",
    flexWrap: "wrap",
  },
};
