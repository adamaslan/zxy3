import "../styles/global.css";
import { ZxyHeader } from "../components/ZxyLayout";
import styles from "../styles/zxy.module.css";


// Add this to your pages/_app.js file
BigInt.prototype.toJSON = function() {
  return this.toString();
};

export default function App({ Component, pageProps, router }) {
  return (
    <div className={styles.site}>
      <ZxyHeader showBall={router.pathname !== "/"} />
      <Component {...pageProps} />
    </div>
  );
}
