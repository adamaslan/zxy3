import React, { useEffect, useCallback, useRef } from "react";

// Full-screen photo viewer.
// - Keyboard: left/right arrows to move, Escape to close
// - Mobile: swipe left/right to move, tap backdrop or close button to exit
// - Shows image counter, caption, artist and photo credit
// - Portrait and landscape images are contained, never cropped
export default function Lightbox({ photos, index, onClose, onNavigate }) {
  const touchStartX = useRef(null);
  const photo = photos[index];

  const prev = useCallback(() => {
    onNavigate((index - 1 + photos.length) % photos.length);
  }, [index, photos.length, onNavigate]);

  const next = useCallback(() => {
    onNavigate((index + 1) % photos.length);
  }, [index, photos.length, onNavigate]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, prev, next]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      style={styles.overlay}
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 40) {
          if (dx < 0) next();
          else prev();
        }
        touchStartX.current = null;
      }}
    >
      <button aria-label="Close" style={styles.close} onClick={onClose}>
        ×
      </button>
      <button
        aria-label="Previous photo"
        style={{ ...styles.arrow, left: "0.5rem" }}
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
      >
        ‹
      </button>
      <figure style={styles.figure} onClick={(e) => e.stopPropagation()}>
        <img src={photo.src} alt={captionAlt(photo)} style={styles.image} />
        <figcaption style={styles.caption}>
          <span style={styles.counter}>
            {index + 1} / {photos.length}
          </span>
          {photo.artworkBy && <span style={styles.credit}>Work by {photo.artworkBy}</span>}
          {photo.credit && <span style={styles.credit}>Photo: {photo.credit}</span>}
          {photo.caption && <span style={styles.captionText}>{shortCaption(photo.caption)}</span>}
          <a
            href={photo.url}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.source}
          >
            Instagram, {photo.date}
          </a>
        </figcaption>
      </figure>
      <button
        aria-label="Next photo"
        style={{ ...styles.arrow, right: "0.5rem" }}
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
      >
        ›
      </button>
    </div>
  );
}

function shortCaption(caption) {
  const clean = caption.replace(/\s+/g, " ").trim();
  return clean.length > 220 ? clean.slice(0, 217) + "…" : clean;
}

function captionAlt(photo) {
  const clean = (photo.caption || "").replace(/\s+/g, " ").trim();
  return clean ? clean.slice(0, 120) : "Exhibition photo";
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.92)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  figure: {
    margin: 0,
    maxWidth: "90vw",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.5rem",
  },
  image: {
    maxWidth: "90vw",
    maxHeight: "72vh",
    objectFit: "contain",
  },
  caption: {
    color: "#eee",
    fontSize: "0.85rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.2rem",
    alignItems: "center",
    textAlign: "center",
    maxWidth: "80vw",
  },
  counter: { color: "#aaa", fontSize: "0.8rem" },
  credit: { fontWeight: 600 },
  captionText: { lineHeight: 1.4, color: "#ccc" },
  source: { color: "#999", fontSize: "0.75rem" },
  close: {
    position: "absolute",
    top: "0.75rem",
    right: "1rem",
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: "2.25rem",
    cursor: "pointer",
    lineHeight: 1,
    zIndex: 1001,
  },
  arrow: {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: "3rem",
    cursor: "pointer",
    padding: "0 0.5rem",
    zIndex: 1001,
    userSelect: "none",
  },
};
