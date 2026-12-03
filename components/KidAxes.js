import { BLUE, GREEN, RED, LETTERS } from "./kidAxesData";
import styles from "../styles/zxy.module.css";

// A hand-drawn style 3D axes drawing that turns like a globe around the vertical (Y) axis.
// Three flat drawn planes sit at right angles inside a CSS 3D scene. The turn is a plain CSS animation.
const Plane = ({ svg, className }) => (
  <svg
    className={`${styles.plane} ${className || ""}`}
    viewBox="0 0 420 340"
    width="420"
    height="340"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: svg }}
  />
);

const Letter = ({ ch, x, y, z }) => (
  <div className={styles.tip} style={{ transform: `translate3d(${x}px, ${y}px, ${z}px)` }}>
    <svg className={styles.letter} viewBox="-14 -14 28 28" width="28" height="28" aria-hidden="true" dangerouslySetInnerHTML={{ __html: LETTERS[ch] }} />
  </div>
);

export default function KidAxes() {
  return (
    <div className={styles.stage} role="img" aria-label="Hand-drawn x, y, z axes turning slowly">
      <div className={styles.tilt}>
        <div className={styles.scene}>
          <Plane svg={BLUE} />
          <Plane svg={GREEN} className={styles.green} />
          <Plane svg={RED} className={styles.red} />
          <Letter ch="x" x={205} y={16} z={0} />
          <Letter ch="y" x={24} y={-160} z={0} />
          <Letter ch="z" x={-4} y={22} z={142} />
        </div>
      </div>
    </div>
  );
}
