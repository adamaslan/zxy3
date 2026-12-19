import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import styles from "../styles/zxy.module.css";

function SilverSphere({ onReady }) {
  return (
    <Canvas camera={{ position: [0, 0, 1.8], fov: 35 }} frameloop="demand" onCreated={onReady}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <mesh scale={0.88}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="silver" metalness={1.5} />
      </mesh>
    </Canvas>
  );
}

export default function SilverSphereArtwork({ className = "" }) {
  const [webGL, setWebGL] = useState(false);
  const [rendered, setRendered] = useState(false);
  useEffect(() => {
    const sample = document.createElement("canvas");
    const context = sample.getContext("webgl2") || sample.getContext("webgl");
    setWebGL(Boolean(context));
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }, []);

  return (
    <span aria-hidden="true" className={`${styles.ballArtwork} ${rendered ? "" : styles.fallbackBall} ${className}`}>
      {webGL && <SilverSphere onReady={() => setRendered(true)} />}
    </span>
  );
}
