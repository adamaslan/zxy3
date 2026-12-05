import Link from "next/link";
import ZxyLayout from "../components/ZxyLayout";
import ExhibitionGallery from "../components/ExhibitionGallery";
import {
  getExhibitions,
  getExhibition,
  getExhibitionPhotos,
  getCover,
} from "../lib/exhibitions";
import { withPhotoCredit, PHOTO_CREDIT } from "../lib/photoCredit";
import styles from "../styles/zxy.module.css";

const CURRENT_SLUG = "horizonality";

// Current show plus the full list of previous exhibitions, from the
// centralized archive records (data/exhibitions.js + data/photos.js).
export default function Exhibitions({ current, currentPhotos, currentCover, previous }) {
  return (
    <ZxyLayout title="Current Exhibitions">
      <main className={styles.main}>
        <h1 className={styles.artistName}>Current Exhibitions</h1>
        <section>
          {currentCover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={`${current.title} at ZXY Gallery`}
              className={styles.showPhoto}
              src={currentCover}
            />
          )}

          <h2 className={styles.showTitle}>{current.title}</h2>
          {current.dates?.text && <p className={styles.sub}>{current.dates.text}</p>}

          <p>{current.description}</p>

          {current.artists.length > 0 && (
            <>
              <h3>Artists exhibited</h3>
              <ul>
                {current.artists.map((a, i) => (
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

          {current.performers.length > 0 && (
            <>
              <h3>Performances and readings by:</h3>
              <ul>
                {current.performers.map((p, i) => (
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

          {currentPhotos.length > 0 && (
            <>
              <h3>Photos</h3>
              <ExhibitionGallery photos={currentPhotos} />
              <p className={styles.caption}>Photos by {PHOTO_CREDIT}.</p>
            </>
          )}

          <p>
            Find more on our Instagram{" "}
            <a
              href="https://www.instagram.com/zxygallery/"
              target="_blank"
              rel="noopener noreferrer"
            >
              @zxygallery
            </a>
          </p>
        </section>
        <h2 className={styles.artistName}>Previous Exhibitions</h2>
        <ul className={styles.list}>
          {previous.map((s) => (
            <li key={s.slug}>
              <Link href={`/exhibitions/${s.slug}`}>{s.title}</Link>{" "}
              <span className={styles.sub}>{s.year}</span>
            </li>
          ))}
        </ul>
      </main>
    </ZxyLayout>
  );
}

export async function getStaticProps() {
  const current = getExhibition(CURRENT_SLUG);
  const previous = getExhibitions().filter((e) => e.slug !== CURRENT_SLUG);
  return {
    props: {
      current,
      currentPhotos: withPhotoCredit(getExhibitionPhotos(CURRENT_SLUG)),
      currentCover: getCover(current),
      previous: previous.map((e) => ({ slug: e.slug, title: e.title, year: e.year })),
    },
  };
}
