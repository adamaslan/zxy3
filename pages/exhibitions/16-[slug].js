import Link from "next/link";
import ZxyLayout from "../../components/ZxyLayout";
import ExhibitionGallery from "../../components/ExhibitionGallery";
import {
  getExhibitions,
  getExhibition,
  getExhibitionPhotos,
} from "../../lib/exhibitions";
import { withPhotoCredit, PHOTO_CREDIT } from "../../lib/photoCredit";
import styles from "../../styles/zxy.module.css";

// One page per exhibition, driven by the centralized archive records.
export default function ExhibitionPage({ exhibition, photos }) {
  return (
    <ZxyLayout title={exhibition.title}>
      <main className={styles.main}>
        <p>
          <Link href="/exhibitions">Back to exhibitions</Link>
        </p>
        <p className={styles.sub}>
          {exhibition.dates?.text || exhibition.year}
          {exhibition.yearConfirmed === false && " (year to be confirmed)"}
        </p>
        <h1 className={styles.artistName}>{exhibition.title}</h1>
        <section>
          {exhibition.description ? (
            <p>{exhibition.description}</p>
          ) : (
            <p className={styles.caption}>
              Exhibition description to be confirmed with the gallery.
            </p>
          )}

          {exhibition.artists.length > 0 && (
            <>
              <h3>Artists exhibited</h3>
              <ul>
                {exhibition.artists.map((a, i) => (
                  <li key={i}>
                    {a.instagram ? (
                      <a
                        href={`https://www.instagram.com/${a.instagram}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        @{a.instagram}
                      </a>
                    ) : null}
                    {a.instagram && a.name ? " — " : ""}
                    {a.name}
                  </li>
                ))}
              </ul>
            </>
          )}

          {exhibition.performers.length > 0 && (
            <>
              <h3>Performances and readings by:</h3>
              <ul>
                {exhibition.performers.map((p, i) => (
                  <li key={i}>
                    {p.instagram ? (
                      <a
                        href={`https://www.instagram.com/${p.instagram}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        @{p.instagram}
                      </a>
                    ) : null}
                    {p.instagram && p.name ? " — " : ""}
                    {p.name}
                  </li>
                ))}
              </ul>
            </>
          )}

          {photos.length > 0 && (
            <>
              <h3>Photos</h3>
              <ExhibitionGallery photos={photos} />
              <p className={styles.caption}>Photos by {PHOTO_CREDIT}.</p>
            </>
          )}
        </section>
        <p>
          <Link href="/exhibitions">Back to exhibitions</Link>
        </p>
      </main>
    </ZxyLayout>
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
  return {
    props: {
      exhibition,
      photos: withPhotoCredit(getExhibitionPhotos(params.slug)),
    },
  };
}
