import Link from "next/link";
import { useRouter } from "next/router";
import ZxyLayout from "../../components/ZxyLayout";
import styles from "../../styles/zxy.module.css";
import { PAST_SHOWS } from "../../lib/pastShows";

export default function PastShow() {
  const { query } = useRouter();
  const show = PAST_SHOWS.find((s) => s.slug === query.slug);
  if (!show) {
    return (
      <ZxyLayout title="Exhibition">
        <main className={styles.main}>
          <p><Link href="/exhibitions">Back to exhibitions</Link></p>
        </main>
      </ZxyLayout>
    );
  }
  return (
    <ZxyLayout title={show.title}>
      <main className={styles.main}>
        <p className={styles.sub}>{show.year}</p>
        <h1 className={styles.artistName}>{show.title}</h1>
        <section dangerouslySetInnerHTML={{ __html: show.html }} />
        <p><Link href="/exhibitions">Back to exhibitions</Link></p>
      </main>
    </ZxyLayout>
  );
}
