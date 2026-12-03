import ZxyLayout from "../components/ZxyLayout";
import styles from "../styles/zxy.module.css";

export default function Contact() {
  return (
    <ZxyLayout title="Contact">
      <main className={styles.main}>
        <h1 className={styles.artistName}>Contact</h1>
        <p>ZXY Gallery, Bushwick, Brooklyn.</p>
        <p>
          For info on upcoming events, message us on Instagram:{" "}
          <a href="https://www.instagram.com/zxygallery/?hl=en" target="_blank" rel="noopener noreferrer">@zxygallery</a>
        </p>
        {/* TODO (gallery to supply): street address, email, opening hours. */}
      </main>
    </ZxyLayout>
  );
}
