import Link from "next/link";
import ZxyLayout from "../components/ZxyLayout";
import styles from "../styles/zxy.module.css";

export default function Exhibitions() {
  return (
    <ZxyLayout title="Current Exhibitions">
      <main className={styles.main}>
        <h1 className={styles.artistName}>Current Exhibitions</h1>
        <p className={styles.sub}>Current and previous exhibitions at ZXY Gallery.</p>
        <h2>Current</h2>
        <p><Link href="/posts/currentshow">Horizonality</Link></p>
        <h2>Previous</h2>
        <p><Link href="/posts/pastshows">Previous exhibitions</Link></p>
      </main>
    </ZxyLayout>
  );
}
