import Head from "next/head";
import Link from "next/link";
import { EB_Garamond } from "next/font/google";
import styles from "../styles/zxy.module.css";

// EB Garamond is loaded here (self-hosted by Next at build time) so it looks the same for every visitor.
export const garamond = EB_Garamond({ subsets: ["latin"], display: "swap" });

const LINKS = [
  { href: "/exhibitions", label: "Current Exhibitions" },
  { href: "/posts/artists", label: "Artists" },
  { href: "/posts/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// showLogo: the small kid-drawn axes logo left of the wordmark. Off on the homepage, on everywhere else.
export default function ZxyLayout({ title, showLogo = true, children }) {
  return (
    <div className={`${garamond.className} ${styles.page}`}>
      <Head>
        <title>{title ? `${title} | ZXY Gallery` : "ZXY Gallery"}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="ZXY Gallery home">
          {showLogo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/zxy-kid-logo.svg" alt="" className={styles.logo} />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/zxy-wordmark.svg" alt="ZXY Gallery" className={styles.wordmark} />
        </Link>
        <nav className={styles.nav}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
