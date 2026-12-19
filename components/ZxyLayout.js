import Head from "next/head";
import Link from "next/link";
import { EB_Garamond } from "next/font/google";
import styles from "../styles/zxy.module.css";

// EB Garamond is loaded here (self-hosted by Next at build time) so it looks the same for every visitor.
export const garamond = EB_Garamond({ subsets: ["latin"], display: "swap" });

const LINKS = [
  { href: "/posts/pastshows", label: "Exhibitions" },
  { href: "/posts/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function ZxyHeader({ showBall = true }) {
  return (
      <header className={`${garamond.className} ${styles.header}`}>
        <Link href="/" className={styles.brand} aria-label="ZXY Gallery home">
          {showBall && <span className="mastheadSphere" aria-hidden="true" />}
          <span className={styles.displayWordmark}>ZXY Gallery</span>
        </Link>
        <nav aria-label="Main navigation" className={styles.nav}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <style jsx>{`
          .mastheadSphere { display: block; flex: none; width: 54px; height: 54px; border-radius: 50%; background: radial-gradient(circle at 35% 29%, #fafafa 0%, #d2d2d2 19%, #a6a6a6 38%, #747474 60%, #474747 82%, #272727 100%); box-shadow: inset 0 0 1px rgb(0 0 0 / 30%); }
          @media (max-width: 720px) { .mastheadSphere { width: 40px; height: 40px; } }
        `}</style>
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
      </Head>
      {children}
    </div>
  );
}
