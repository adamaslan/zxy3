import ZxyLayout from "../components/ZxyLayout";
import KidAxes from "../components/KidAxes";
import styles from "../styles/zxy.module.css";

// Redesigned homepage: wordmark top left (no small logo here), links to the right, spinning hand-drawn axes in the middle.
export default function Home() {
  return (
    <ZxyLayout title="" showLogo={false}>
      <main className={styles.home}>
        <KidAxes />
      </main>
    </ZxyLayout>
  );
}
