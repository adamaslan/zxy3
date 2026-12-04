import ZxyLayout from "../components/ZxyLayout";
import styles from "../styles/zxy.module.css";

export default function About() {
  return (
    <ZxyLayout title="About">
      <main className={styles.main}>
        <h1 className={styles.artistName}>About</h1>
        <div className={styles.bioText}>
          <p>Placeholder text about ZXY Gallery. Replace this with the gallery's own description: who runs it, when it opened, and what it shows.</p>
          <p>A second paragraph can cover the space, the programs and how to get in touch.</p>
        </div>
      </main>
    </ZxyLayout>
  );
}
