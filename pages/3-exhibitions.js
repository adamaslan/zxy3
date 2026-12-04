import ZxyLayout from "../components/ZxyLayout";
import styles from "../styles/zxy.module.css";

// Content copied from the existing /posts/currentshow and /posts/pastshows pages, shown in the new style.
export default function Exhibitions() {
  return (
    <ZxyLayout title="Current Exhibitions">
      <main className={styles.main}>
        <h1 className={styles.artistName}>Current Exhibitions</h1>
        <section>
            <img
              alt="Horizonality at ZXY Gallery"
              className={styles.showPhoto}
              src="/horizon1.jpg"
             
            />

            <p className={styles.sub}>ZXY Gallery presents:</p>
            <h2 className={styles.showTitle}>Horizonality</h2>

            <p>
              Horizonality refers to the way soil naturally organizes itself into distinct
              horizontal layers over time. Just as soil has horizons and each unique plot of
              land its own specific horizonality, so too does an art exhibition. The ZXY Gallery
              spring exhibition &ldquo;Horizonality&rdquo; seeks to explore the various works in the
              exhibition as akin to soil in a continuous state of mixing new minerals, organisms,
              spring, and rain water.
            </p>

            <h3>Artists exhibited</h3>
            <ul>
              <li><a href="https://www.instagram.com/rugratz4lyfe/" target="_blank" rel="noopener noreferrer">@rugratz4lyfe</a> — Josie Girard</li>
              <li><a href="https://www.instagram.com/theophilusgaffney/" target="_blank" rel="noopener noreferrer">@theophilusgaffney</a> — Theo Gaffney</li>
              <li><a href="https://www.instagram.com/rosesilb/" target="_blank" rel="noopener noreferrer">@rosesilb</a> — Rose Silberman-Gorn</li>
              <li><a href="https://www.instagram.com/mallorywork/" target="_blank" rel="noopener noreferrer">@mallorywork</a> — Mallory Concetta Smith</li>
              <li><a href="https://www.instagram.com/aliceaherbert/" target="_blank" rel="noopener noreferrer">@aliceaherbert</a> — Alice Herbert</li>
              <li><a href="https://www.instagram.com/creepykelli/" target="_blank" rel="noopener noreferrer">@creepykelli</a> — Kelli Mcguire</li>
              <li><a href="https://www.instagram.com/doitforthething/" target="_blank" rel="noopener noreferrer">@doitforthething</a> — Yue Yuan</li>
              <li><a href="https://www.instagram.com/lucindagracielaceramics/" target="_blank" rel="noopener noreferrer">@lucindagracielaceramics</a> — Lucinda Graciela</li>
              <li><a href="https://www.instagram.com/shellemi1/" target="_blank" rel="noopener noreferrer">@shellemi1</a> — Michelle-B-Lin</li>
              <li><a href="https://www.instagram.com/miagrasso__/" target="_blank" rel="noopener noreferrer">@miagrasso__</a> — Mia Grasso</li>
              <li><a href="https://www.instagram.com/goldfinchbolton.studio/" target="_blank" rel="noopener noreferrer">@goldfinchbolton.studio</a> — Goldfinch Bolton</li>
            </ul>

            <h3>Performances and readings by:</h3>
            <ul>
              <li><a href="https://www.instagram.com/hero.magnus/" target="_blank" rel="noopener noreferrer">@hero.magnus</a> — Hero Magnus</li>
              <li><a href="https://www.instagram.com/nycpony/" target="_blank" rel="noopener noreferrer">@nycpony</a> — Adam Aslan</li>
            </ul>

            
            <p>
              Find more on our Instagram{" "}
              <a href="https://www.instagram.com/zxygallery/" target="_blank" rel="noopener noreferrer">@zxygallery</a>
            </p>
        </section>
        <h2 className={styles.artistName}>Previous Exhibitions</h2>
        <section>
          <h3 className={styles.year}>Past Shows - 2025</h3>

          <h4 className={styles.showName}>Paula De Martino &amp; Rosalie Smith</h4>
          <p>A two-person exhibition featuring multi-disciplinary artists Paula De Martino and Rosalie Smith at ZXY Gallery in Bushwick.</p>

          <h3 className={styles.year}>Past Shows - 2024</h3>

          <h4 className={styles.showName}>Re-imagined Narrative</h4> 
          <p>"Re-imagined Narrative" explores the work of Roman Kalinovski. <br />
            The paintings are inspired from digital and analog video stills bringing yet another new transformation of the original figure
            once optimized for view in a movie theater and now within the confines of oil on canvas.
          </p>

          <h4 className={styles.showName}>Trad Medium</h4> 
          <p>ah yes…the trad medium…the trad use of material…the trad dichotomy of subject and object…the trad decision to figure or abstract…shall we try to escape it? 
            no…not today…we will embrace it…study it…move forth…appreciating…the works…like a successful trad gallery ought to, should do…ZXY Gal at your trad service sir…
          </p>

          <h3 className={styles.year}>Past Shows - 2023</h3>
          <h4 className={styles.showName}>ZXY Gallery presents "Mayoween"</h4>
          <p>A group exhibition and culinary journey</p>
          
          <p>Work by:</p>
          <ul>
            <li>Carolyn Colsant @jkbutseriously</li>
            <li>Gunner Dongieux @gunlagoon</li>
            <li>Karla Zurita @karlakarlakarlazurita</li>
            <li>Julio Williams @julio.cesar.williams</li>
          </ul>

          <p>Featuring: Kewpie Mayo</p>
          
          <h4 className={styles.showName}>"Atonement ||"</h4>
          <p>The exhibition seeks to atone via bringing in works that are challenging for the gallery to show for various reasons.</p>
          
          <h4 className={styles.showName}>Invoking Pizza</h4>
          <p>Artists present disparate works deconstructing pizza creating a dialogue a posteriori of inherited tropes
            exposing latent meaning within pizza and without as pizza is shown to connect with a larger individual and societal sense of identity
          </p>

          <h3 className={styles.year}>Past Shows - 2022</h3>

          <h4 className={styles.showName}>Holiday Market</h4>
          <p>ZXY Presents a variety of works perfect as Holiday Gifts</p>

          <h4 className={styles.showName}>Meaning in Fragility</h4>
          <p>
            ZXY Gallery is pleased to announce its latest group exhibition,
            "Meaning in Fragility", featuring work by Stefanie Guerrero,
            Lesdavag, and Manuela Riestra. These works speak to the fragility of
            existence for those embracing contemporary values in a society
            fueled by problematic interests. While this fragility is ubiquitous
            for all with similar senses of meaning, it is particularly
            challenging for artists devoted to upholding a sense of self that
            challenges archaic modes and also must put in the time requisite to
            survive as an artist. A tenuous grasp on things becomes meaningful
            as an artist balances concerns for their own physical and mental
            health with the needs of a committed art practice. Stefanie Guerrero
            explores fragility through the uncertainty and chance for error she
            embraces in her work. Manuela Riestra uses art to deconstruct many
            important aspects of the human experience. Lesdavag deals with the
            rejection of personal history by dancing a baile folklorico laden
            with meaning and the vulnerable solitude of diverging from a
            prevailing culture.
          </p>

          <h4 className={styles.showName}>Natural Ephemera</h4>
          <p>
            These works evocative of earthen material will be presented on the
            heavenly confines of the ZXY Gallery roof. Highlighting displacement
            this exhibition speaks to identity questions often faced by
            individuals seeking a place of refuge.
          </p>
          
          <h4 className={styles.showName}>Sea Friends</h4>
          <p>
            With so much connected to the sea, one wonders why we imagine that
            we can seemingly do the type of things to it that we would never
            want to see done to land that is close to where we live. The amount
            of toxic chemicals that are poured into the ocean is astonishing.
            Evoking the beauty and importance of this mysterious and clandestine
            gem, the artists of "Sea Friends" bring together a strong vision of
            what goes into all the aspects of the sea.
          </p>
          
          
          <p>Inquire about specific shows prior to 2021.</p>
        </section>
      </main>
    </ZxyLayout>
  );
}
