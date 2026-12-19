import "../styles/global.css";
import Head from "next/head";
import { ZxyHeader } from "../components/ZxyLayout";
import styles from "../styles/zxy.module.css";


// Add this to your pages/_app.js file
BigInt.prototype.toJSON = function() {
  return this.toString();
};

const shareImage = "https://zxygallery.com/1-zxy-three-axes-share.png";

export default function App({ Component, pageProps, router }) {
  return (
    <div className={styles.site}>
      <Head>
        <meta property="og:image" content={shareImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="ZXY Gallery's red Three Axes symbol" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={shareImage} />
        <meta name="twitter:image:alt" content="ZXY Gallery's red Three Axes symbol" />
      </Head>
      <ZxyHeader showBall={router.pathname !== "/"} />
      <Component {...pageProps} />
    </div>
  );
}
