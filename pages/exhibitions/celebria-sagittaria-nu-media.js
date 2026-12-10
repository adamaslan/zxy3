import ZxyLayout from "../../components/ZxyLayout";
import styles from "../../styles/zxy.module.css";

const title = "Celebria Sagittaria Nü Media";

export default function CelebriaSagittaria() {
  return (
    <ZxyLayout title={title}>
      <main className={styles.main}>
        <h1>{title}</h1>
        <p><time dateTime="2026-12-12">Saturday, December 12, 2026</time><br />6 pm to around 10 pm<br />ZXY Gallery</p>
      </main>
    </ZxyLayout>
  );
}
