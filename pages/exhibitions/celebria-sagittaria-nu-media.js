import ZxyLayout from "../../components/ZxyLayout";
import styles from "../../styles/zxy.module.css";

const title = "Celebria Sagittaria Nü Media";

export default function CelebriaSagittaria() {
  return (
    <ZxyLayout title={title}>
      <main className={styles.main}>
        <h1>{title}</h1>
        <p><time dateTime="2026-12-12">Saturday, December 12, 2026</time><br />6 pm to around 10 pm<br />ZXY Gallery</p>
        <video
          aria-label="Celebria Sagittaria Nü Media event flyer"
          controls
          playsInline
          preload="none"
          poster="/2-celebria-sagittaria-flyer.webp"
          width={1024}
          height={1280}
          style={{ display: "block", width: "100%", maxWidth: 512, height: "auto" }}
        >
          <source src="/1-celebria-sagittaria-flyer.mp4" type="video/mp4" />
          <a href="/1-celebria-sagittaria-flyer.mp4">Watch the event flyer video</a>
        </video>
      </main>
    </ZxyLayout>
  );
}
