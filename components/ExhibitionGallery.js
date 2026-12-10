import React, { useState } from "react";
import Lightbox from "./Lightbox";

// Thumbnail grid for one exhibition's photos. Thumbnails lazy-load;
// clicking one opens the full-screen Lightbox viewer.
export default function ExhibitionGallery({ photos }) {
  const [open, setOpen] = useState(null);
  if (!photos || photos.length === 0) return null;

  return (
    <>
      <div style={styles.grid}>
        {photos.map((p, i) => (
          <button
            key={p.file}
            style={styles.thumbButton}
            onClick={() => setOpen(i)}
            aria-label={`Open photo ${i + 1} of ${photos.length}`}
          >
            <img
              src={p.src}
              alt={(p.caption || "Exhibition photo").replace(/\s+/g, " ").slice(0, 120)}
              loading="lazy"
              decoding="async"
              style={styles.thumb}
            />
          </button>
        ))}
      </div>
      {open != null && (
        <Lightbox
          photos={photos}
          index={open}
          onClose={() => setOpen(null)}
          onNavigate={setOpen}
        />
      )}
    </>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: "0.5rem",
    margin: "1rem 0",
  },
  thumbButton: {
    padding: 0,
    border: "none",
    background: "none",
    cursor: "pointer",
    aspectRatio: "1",
    overflow: "hidden",
    borderRadius: "4px",
  },
  thumb: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
};
