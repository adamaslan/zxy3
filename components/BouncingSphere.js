import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SilverSphereArtwork from "./SilverSphere";
import styles from "../styles/zxy.module.css";

export default function BouncingSphere({ href }) {
  const stageRef = useRef(null);
  const ballRef = useRef(null);
  const position = useRef(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionAllowed(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!motionAllowed || !playing || hovered || focused) return;
    const stage = stageRef.current;
    const ball = ballRef.current;
    const start = position.current || { x: (stage.clientWidth - ball.offsetWidth) / 2, y: (stage.clientHeight - ball.offsetHeight) / 2, dx: 1, dy: 1 };
    const pos = { ...start };
    let t = null;
    let frame;
    const step = (now) => {
      const dt = t === null ? 0 : Math.min(0.04, (now - t) / 1000);
      t = now;
      const maxX = Math.max(0, stage.clientWidth - ball.offsetWidth);
      const maxY = Math.max(0, stage.clientHeight - ball.offsetHeight);
      const speed = stage.clientWidth < 600 ? 95 : 180;
      pos.x += pos.dx * speed * dt;
      pos.y += pos.dy * speed * 0.82 * dt;
      if (pos.x >= maxX && pos.dx > 0) pos.dx = -1;
      else if (pos.x <= 0 && pos.dx < 0) pos.dx = 1;
      if (pos.y >= maxY && pos.dy > 0) pos.dy = -1;
      else if (pos.y <= 0 && pos.dy < 0) pos.dy = 1;
      pos.x = Math.min(maxX, Math.max(0, pos.x));
      pos.y = Math.min(maxY, Math.max(0, pos.y));
      ball.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      position.current = pos;
    };
  }, [motionAllowed, playing, hovered, focused]);

  return (
    <main className={styles.bounceHome}>
      <div className={styles.bounceStage} ref={stageRef}>
        <Link
          href={href}
          aria-label="View the current exhibition"
          className={styles.bounceBall}
          ref={ballRef}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          <SilverSphereArtwork />
        </Link>
      </div>
      {motionAllowed && (
        <button type="button" className={styles.motionButton} onClick={() => setPlaying((value) => !value)}>
          {playing ? "Pause animation" : "Play animation"}
        </button>
      )}
    </main>
  );
}
