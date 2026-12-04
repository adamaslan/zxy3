import Link from "next/link";
import ZxyLayout from "../components/ZxyLayout";
import { PAST_SHOWS } from "../lib/pastShows";
import styles from "../styles/zxy.module.css";

// Content copied from the existing /posts/currentshow and /posts/pastshows pages, shown in the new style.
export default function Exhibitions() {
  return (
    <ZxyLayout title="Current Exhibitions">
      <main className={styles.main}>
        <h1 className={styles.artistName}>Current Exhibitions</h1>
        <section>
            <img
              alt="Horizonality at ZXY Gallery"
              className={styles.showPhoto}
              src="/horizon1.jpg"
             
            />

            <p className={styles.sub}>ZXY Gallery presents:</p>
            <h2 className={styles.showTitle}>Horizonality</h2>

            <p>
              Horizonality refers to the way soil naturally organizes itself into distinct
              horizontal layers over time. Just as soil has horizons and each unique plot of
              land its own specific horizonality, so too does an art exhibition. The ZXY Gallery
              spring exhibition &ldquo;Horizonality&rdquo; seeks to explore the various works in the
              exhibition as akin to soil in a continuous state of mixing new minerals, organisms,
              spring, and rain water.
            </p>

            <h3>Artists exhibited</h3>
            <ul>
              <li><a href="https://www.instagram.com/rugratz4lyfe/" target="_blank" rel="noopener noreferrer">@rugratz4lyfe</a> — Josie Girard</li>
              <li><a href="https://www.instagram.com/theophilusgaffney/" target="_blank" rel="noopener noreferrer">@theophilusgaffney</a> — Theo Gaffney</li>
              <li><a href="https://www.instagram.com/rosesilb/" target="_blank" rel="noopener noreferrer">@rosesilb</a> — Rose Silberman-Gorn</li>
              <li><a href="https://www.instagram.com/mallorywork/" target="_blank" rel="noopener noreferrer">@mallorywork</a> — Mallory Concetta Smith</li>
              <li><a href="https://www.instagram.com/aliceaherbert/" target="_blank" rel="noopener noreferrer">@aliceaherbert</a> — Alice Herbert</li>
              <li><a href="https://www.instagram.com/creepykelli/" target="_blank" rel="noopener noreferrer">@creepykelli</a> — Kelli Mcguire</li>
              <li><a href="https://www.instagram.com/doitforthething/" target="_blank" rel="noopener noreferrer">@doitforthething</a> — Yue Yuan</li>
              <li><a href="https://www.instagram.com/lucindagracielaceramics/" target="_blank" rel="noopener noreferrer">@lucindagracielaceramics</a> — Lucinda Graciela</li>
              <li><a href="https://www.instagram.com/shellemi1/" target="_blank" rel="noopener noreferrer">@shellemi1</a> — Michelle-B-Lin</li>
              <li><a href="https://www.instagram.com/miagrasso__/" target="_blank" rel="noopener noreferrer">@miagrasso__</a> — Mia Grasso</li>
              <li><a href="https://www.instagram.com/goldfinchbolton.studio/" target="_blank" rel="noopener noreferrer">@goldfinchbolton.studio</a> — Goldfinch Bolton</li>
            </ul>

            <h3>Performances and readings by:</h3>
            <ul>
              <li><a href="https://www.instagram.com/hero.magnus/" target="_blank" rel="noopener noreferrer">@hero.magnus</a> — Hero Magnus</li>
              <li><a href="https://www.instagram.com/nycpony/" target="_blank" rel="noopener noreferrer">@nycpony</a> — Adam Aslan</li>
            </ul>

            
            <p>
              Find more on our Instagram{" "}
              <a href="https://www.instagram.com/zxygallery/" target="_blank" rel="noopener noreferrer">@zxygallery</a>
            </p>
        </section>
        <h2 className={styles.artistName}>Previous Exhibitions</h2>
        <ul className={styles.list}>
          {PAST_SHOWS.map((s) => (
            <li key={s.slug}>
              <Link href={`/exhibitions/${s.slug}`}>{s.title}</Link> <span className={styles.sub}>{s.year}</span>
            </li>
          ))}
        </ul>
      </main>
    </ZxyLayout>
  );
}
