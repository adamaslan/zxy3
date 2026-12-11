import Head from "next/head";
import Link from "next/link";
import { EB_Garamond } from "next/font/google";
import SilverSphereArtwork from "./SilverSphere";
import styles from "../styles/zxy.module.css";

// EB Garamond is loaded here (self-hosted by Next at build time) so it looks the same for every visitor.
export const garamond = EB_Garamond({ subsets: ["latin"], display: "swap" });

const LINKS = [
  { href: "/posts/pastshows", label: "Exhibitions" },
  { href: "/posts/artists", label: "Artists" },
  { href: "/posts/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function ZxyHeader({ showBall = true }) {
  return (
      <header className={`${garamond.className} ${styles.header}`}>
        <Link href="/" className={styles.brand} aria-label="ZXY Gallery home">
          {showBall && <span className={styles.headerBall} aria-hidden="true"><SilverSphereArtwork /></span>}
          <span className={styles.displayWordmark}>ZXY Gallery</span>
        </Link>
        <nav aria-label="Main navigation" className={styles.nav}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
  );
}

export default function ZxyLayout({ title, children }) {
  return (
    <div className={`${garamond.className} ${styles.page}`}>
      <Head>
        <title>{title ? `${title} | ZXY Gallery` : "ZXY Gallery"}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="A technology focused Art Gallery located in Bushwick, Brooklyn" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="https://res.cloudinary.com/adamaslan/image/upload/c_thumb,w_200,g_face/v1666992137/ZXY%20/zxy-logo_cos9hl.jpg" />
        <meta property="og:image" content="https://res.cloudinary.com/adamaslan/image/upload/v1666992137/ZXY%20/zxy-logo_cos9hl.jpg" />
      </Head>
      {children}
    </div>
  );
}
