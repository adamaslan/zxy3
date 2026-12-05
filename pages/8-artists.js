import Link from "next/link";
import ZxyLayout from "../components/ZxyLayout";
import styles from "../styles/zxy.module.css";

// Placeholder list. Replace with the real artists (names and slugs) from the gallery.
const ARTISTS = [
  { slug: "artist-name", name: "Artist Name" },
  { slug: "artist-name-2", name: "Artist Name Two" },
  { slug: "artist-name-3", name: "Artist Name Three" },
  { slug: "artist-name-4", name: "Artist Name Four" },
  { slug: "artist-name-5", name: "Artist Name Five" },
  { slug: "artist-name-6", name: "Artist Name Six" },
];

export default function Artists() {
  return (
    <ZxyLayout title="Artists">
      <main className={styles.main}>
        <h1 className={styles.artistName}>Artists</h1>
        <p className={styles.sub}>Placeholder names. Each links to an artist page.</p>
        <ul className={styles.list}>
          {ARTISTS.map((a) => (
            <li key={a.slug}>
              <Link href={`/artist/${a.slug}`}>{a.name}</Link>
            </li>
          ))}
        </ul>
      </main>
    </ZxyLayout>
  );
}
