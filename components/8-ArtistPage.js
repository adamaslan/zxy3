import { Fragment } from "react";
import Link from "next/link";
import ZxyLayout from "./ZxyLayout";
import styles from "../styles/zxy.module.css";
import { PLACEHOLDER_ARTIST as a } from "../lib/placeholderArtist";

const TABS = [
  ["bio", "Bio", ""],
  ["works", "Works", "/works"],
  ["exhibitions", "Exhibitions", "/exhibitions"],
  ["press", "Press", "/press"],
];

export default function ArtistPage({ slug, tab }) {
  const base = `/artist/${slug}`;
  return (
    <ZxyLayout title={`${a.name}`}>
      <main className={`${styles.main} ${styles.artist}`}>
        <h1 className={styles.artistName}>{a.name}</h1>
        <div className={styles.sub}>{a.nationality}</div>
        <div className={styles.tabs}>
          {TABS.map(([key, label, path]) =>
            key === tab ? <b key={key}>{label}</b> : <Link key={key} href={base + path}>{label}</Link>
          )}
        </div>

        {tab === "bio" && (
          <div className={styles.bio}>
            <div>
              <div className={styles.photo}>Artist photo</div>
              <div className={styles.caption}>{a.photoCaption}</div>
            </div>
            <div className={styles.bioText}>
              {a.bio.map((p, i) => <p key={i}>{p}</p>)}
              <p className={styles.small}><a href="#">Chronology (PDF)</a></p>
            </div>
          </div>
        )}

        {tab === "works" && (
          <div className={styles.works}>
            {a.works.map((w, i) => (
              <div key={i} className={styles.work}>
                <div className={styles.photo}>Image</div>
                <div>{w.title}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "exhibitions" && (
          <div className={styles.rows}>
            {a.exhibitions.map((e, i) => (
              <Fragment key={i}>
                <span>{e.year}</span>
                <span>{e.title}</span>
              </Fragment>
            ))}
          </div>
        )}

        {tab === "press" && (
          <div>
            {a.press.map((p, i) => (
              <div key={i} className={styles.press}>
                <div className={styles.photo}>Image</div>
                <div>
                  <div className={styles.pressTitle}>{p.title}</div>
                  <div className={styles.pressMeta}>{p.meta}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </ZxyLayout>
  );
}
