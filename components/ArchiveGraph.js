import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { archiveGraphData, exhibitionGraph, overviewGraph } from "../lib/archiveGraph";
import styles from "../styles/archiveGraph.module.css";

function labelLines(label, limit) {
  const lines = [];
  for (const word of label.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length < limit) lines[lines.length - 1] = `${last} ${word}`;
    else if (word.length > limit) { for (let i = 0; i < word.length; i += limit) lines.push(word.slice(i, i + limit)); }
    else lines.push(word);
  }
  return lines;
}

function Diagram({ graph, active, setHovered, setFocused, pinned, toggle, clear, paused, view }) {
  const svg = useRef(null);
  const nodeElements = useRef(new Map());
  const edgeElements = useRef(new Map());
  const elapsed = useRef(0);
  const [size, setSize] = useState({ width: 720, height: 460 });
  const compact = size.width < 560;
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, []);

  const positions = useMemo(() => new Map(graph.nodes.map((node) => {
    const [x, y] = compact ? node.mobile : node.desktop;
    return [node.id, [x * size.width / 100, y * size.height / 100]];
  })), [graph, compact, size]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, previous;
    const draw = (time) => {
      const points = new Map();
      graph.nodes.forEach(({ id }, index) => {
        const [x, y] = positions.get(id);
        const point = [x + Math.sin(time * .65 + index * .82) * (compact ? 3 : 6), y + Math.sin(time * .52 + index * .94) * (compact ? 3 : 5)];
        points.set(id, point);
        nodeElements.current.get(id)?.setAttribute("transform", `translate(${point.join(" ")})`);
      });
      graph.edges.forEach(([from, to], index) => {
        const edge = edgeElements.current.get(index);
        if (!edge) return;
        ["x1", "y1", "x2", "y2"].forEach((attr, i) => edge.setAttribute(attr, [...points.get(from), ...points.get(to)][i]));
      });
    };
    const tick = (now) => {
      if (previous !== undefined) elapsed.current += Math.min(now - previous, 50) / 1000;
      previous = now;
      draw(elapsed.current);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = undefined;
      draw(elapsed.current);
      if (!paused && !reduced.matches) frame = requestAnimationFrame(tick);
    };
    reduced.addEventListener("change", sync);
    sync();
    return () => { cancelAnimationFrame(frame); reduced.removeEventListener("change", sync); };
  }, [graph, positions, compact, paused]);

  return (
    <svg ref={svg} className={styles.diagram} data-view={view} role="group" aria-label="Exhibitions and people" onClick={(event) => { if (event.currentTarget === event.target) clear(); }}>
      <g aria-hidden="true" pointerEvents="none">
        {graph.edges.map(([from, to], index) => {
          const [x1, y1] = positions.get(from), [x2, y2] = positions.get(to);
          return <line key={`${from}:${to}`} ref={(el) => el ? edgeElements.current.set(index, el) : edgeElements.current.delete(index)} {...{ x1, y1, x2, y2 }} className={styles.edge} data-highlight={active === from || active === to} />;
        })}
      </g>
      {graph.nodes.map(({ id, label, kind, side, roles, quiet }) => {
        const lines = labelLines(label, compact ? 15 : 23);
        const showLabel = !quiet || active === id;
        const direction = side === "above" ? -1 : 1;
        const offset = compact ? 12 : 14;
        const [x] = positions.get(id);
        const labelWidth = Math.min(size.width - 16, (Math.max(...lines.map((line) => line.length)) + 1) * (compact ? 9.4 : 12));
        const inset = Math.max(0, 8 + labelWidth / 2 - x) - Math.max(0, x + labelWidth / 2 - size.width + 8);
        return (
          <g key={id} ref={(el) => el ? nodeElements.current.set(id, el) : nodeElements.current.delete(id)} transform={`translate(${positions.get(id).join(" ")})`} role="button" tabIndex={0} aria-label={`${label}, ${kind === "exhibition" ? kind : roles.join(" and ")}`} aria-pressed={pinned === id} data-kind={kind} data-active={active === id} className={styles.node}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(id); }} onPointerLeave={() => setHovered(null)}
            onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocused(id); }} onBlur={() => setFocused(null)}
            onClick={() => toggle(id)} onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(id); }
              if (event.key === "Escape") clear();
            }}>
            <circle r="22" fill="transparent" />
            <circle r="11" className={styles.halo} />
            <circle r={kind === "exhibition" ? 6.5 : 4.5} className={styles.dot} />
            {showLabel && <g transform={`translate(${inset} ${direction * offset})`} pointerEvents="none">
              <g className={`${styles.labelScale} ${side === "above" ? styles.above : styles.below}`}>
                <text className={styles.label} aria-hidden="true" textAnchor="middle" dominantBaseline={side === "above" ? "auto" : "hanging"}>
                  {lines.map((line, index) => <tspan key={index} x="0" y={`${index - (side === "above" ? lines.length - 1 : 0)}em`}>{line}</tspan>)}
                </text>
              </g>
            </g>}
          </g>
        );
      })}
    </svg>
  );
}

export default function ArchiveGraph({ shows, photoCounts = {} }) {
  const [selected, setSelected] = useState("");
  const [page, setPage] = useState(0);
  const [pinned, setPinned] = useState(null);
import Link from "next/link";
import { archiveGraphData, exhibitionGraph, overviewGraph } from "../lib/archiveGraph";
import styles from "../styles/archiveGraph.module.css";

function labelLines(label, limit) {
  const lines = [];
  for (const word of label.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length < limit) lines[lines.length - 1] = `${last} ${word}`;
    else if (word.length > limit) { for (let i = 0; i < word.length; i += limit) lines.push(word.slice(i, i + limit)); }
    else lines.push(word);
  }
  return lines;
}

function Diagram({ graph, active, setHovered, setFocused, pinned, toggle, clear, paused, view }) {
  const svg = useRef(null);
  const nodeElements = useRef(new Map());
  const edgeElements = useRef(new Map());
  const elapsed = useRef(0);
  const [size, setSize] = useState({ width: 720, height: 460 });
  const compact = size.width < 560;
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, []);

  const positions = useMemo(() => new Map(graph.nodes.map((node) => {
    const [x, y] = compact ? node.mobile : node.desktop;
    return [node.id, [x * size.width / 100, y * size.height / 100]];
  })), [graph, compact, size]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, previous;
    const draw = (time) => {
      const points = new Map();
      graph.nodes.forEach(({ id }, index) => {
        const [x, y] = positions.get(id);
        const point = [x + Math.sin(time * .65 + index * .82) * (compact ? 3 : 6), y + Math.sin(time * .52 + index * .94) * (compact ? 3 : 5)];
        points.set(id, point);
        nodeElements.current.get(id)?.setAttribute("transform", `translate(${point.join(" ")})`);
      });
      graph.edges.forEach(([from, to], index) => {
        const edge = edgeElements.current.get(index);
        if (!edge) return;
        ["x1", "y1", "x2", "y2"].forEach((attr, i) => edge.setAttribute(attr, [...points.get(from), ...points.get(to)][i]));
      });
    };
    const tick = (now) => {
      if (previous !== undefined) elapsed.current += Math.min(now - previous, 50) / 1000;
      previous = now;
      draw(elapsed.current);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = undefined;
      draw(elapsed.current);
      if (!paused && !reduced.matches) frame = requestAnimationFrame(tick);
    };
    reduced.addEventListener("change", sync);
    sync();
    return () => { cancelAnimationFrame(frame); reduced.removeEventListener("change", sync); };
  }, [graph, positions, compact, paused]);

  return (
    <svg ref={svg} className={styles.diagram} data-view={view} role="group" aria-label="Exhibitions and people" onClick={(event) => { if (event.currentTarget === event.target) clear(); }}>
      <g aria-hidden="true" pointerEvents="none">
        {graph.edges.map(([from, to], index) => {
          const [x1, y1] = positions.get(from), [x2, y2] = positions.get(to);
          return <line key={`${from}:${to}`} ref={(el) => el ? edgeElements.current.set(index, el) : edgeElements.current.delete(index)} {...{ x1, y1, x2, y2 }} className={styles.edge} data-highlight={active === from || active === to} />;
        })}
      </g>
      {graph.nodes.map(({ id, label, kind, side, roles, quiet }) => {
        const lines = labelLines(label, compact ? 15 : 23);
        const showLabel = !quiet || active === id;
        const direction = side === "above" ? -1 : 1;
        const offset = compact ? 12 : 14;
        const [x] = positions.get(id);
        const labelWidth = Math.min(size.width - 16, (Math.max(...lines.map((line) => line.length)) + 1) * (compact ? 9.4 : 12));
        const inset = Math.max(0, 8 + labelWidth / 2 - x) - Math.max(0, x + labelWidth / 2 - size.width + 8);
        return (
          <g key={id} ref={(el) => el ? nodeElements.current.set(id, el) : nodeElements.current.delete(id)} transform={`translate(${positions.get(id).join(" ")})`} role="button" tabIndex={0} aria-label={`${label}, ${kind === "exhibition" ? kind : roles.join(" and ")}`} aria-pressed={pinned === id} data-kind={kind} data-active={active === id} className={styles.node}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(id); }} onPointerLeave={() => setHovered(null)}
            onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocused(id); }} onBlur={() => setFocused(null)}
            onClick={() => toggle(id)} onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(id); }
              if (event.key === "Escape") clear();
            }}>
            <circle r="22" fill="transparent" />
            <circle r="11" className={styles.halo} />
            <circle r={kind === "exhibition" ? 6.5 : 4.5} className={styles.dot} />
            {showLabel && <g transform={`translate(${inset} ${direction * offset})`} pointerEvents="none">
              <g className={`${styles.labelScale} ${side === "above" ? styles.above : styles.below}`}>
                <text className={styles.label} aria-hidden="true" textAnchor="middle" dominantBaseline={side === "above" ? "auto" : "hanging"}>
                  {lines.map((line, index) => <tspan key={index} x="0" y={`${index - (side === "above" ? lines.length - 1 : 0)}em`}>{line}</tspan>)}
                </text>
              </g>
            </g>}
          </g>
        );
      })}
    </svg>
  );
}

export default function ArchiveGraph({ shows, photoCounts = {} }) {
  const [selected, setSelected] = useState("");
  const [page, setPage] = useState(0);
  const [pinned, setPinned] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const [paused, setPaused] = useState(false);
  const data = useMemo(() => archiveGraphData(shows), [shows]);
  const slug = data.byShow.has(selected) ? selected : "";
  const graph = useMemo(() => slug ? exhibitionGraph(data, slug, page) : overviewGraph(data, page), [slug, data, page]);
  const active = hovered || focused || pinned;
  const details = graph.nodes.find(({ id }) => id === pinned);
  const isShow = details?.kind === "exhibition";
  const key = pinned?.split(":")[1];
  const exhibit = isShow ? data.byShow.get(key)?.show : null;
  const credits = isShow ? [] : [...data.byShow].filter(([, show]) => show.artists.has(key));
  const clear = () => { setPinned(null); setHovered(null); setFocused(null); };
  const select = (id) => { setSelected(id); setPage(0); clear(); };
  if (!shows.length) return null;

  return (
    <section className={styles.section} aria-labelledby="archive-graph-title">
      <h2 id="archive-graph-title">Exhibitions and people</h2>
      <p className={styles.help}>{shows.length} exhibitions · {data.byPerson.size} people</p>
      <p className={styles.help}>{slug ? "Select a point to see the archive entry or a person's exhibition credits." : "Every exhibition connected to its recorded artists and performers. Select any point for its archive details."}</p>
      <div className={styles.controls}>
        <label>Exhibition <select value={slug} onChange={(event) => select(event.target.value)}>
          <option value="">All exhibitions</option>
          {shows.map(({ slug: id, title }) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        <button type="button" className={styles.motion} onClick={() => setPaused(!paused)}>{paused ? "Play motion" : "Pause motion"}</button>
      </div>
      <div className={styles.graphArea} onKeyDown={(event) => { if (event.key === "Escape") clear(); }}>
        <Diagram {...{ graph, active, setHovered, setFocused, pinned, clear, paused }} view={slug ? "show" : "overview"} toggle={(id) => setPinned(pinned === id ? null : id)} />
        {details && <aside className={styles.details} aria-labelledby="node-details-title" aria-live="polite">
          <button type="button" className={styles.close} onClick={clear} aria-label="Close details">×</button>
          <strong id="node-details-title">{details.label}</strong>
          {exhibit ? <>
            <p>{exhibit.dates?.text || exhibit.year}</p>
            {exhibit.description && <p>{exhibit.description}</p>}
            <p>{photoCounts[key] || 0} matched archive photos</p>
            {slug !== key && <button type="button" onClick={() => select(key)}>View connections</button>}{" "}
            <Link href={`/posts/exhibitions/${key}`}>View exhibition</Link>
          </> : <>
            <p>{details.roles.join(" · ")}</p>
            <ul>{credits.map(([id, show]) => <li key={id}><Link href={`/posts/exhibitions/${id}`}>{show.label}</Link>{" · "}{[...show.artists.get(key)].join(", ")}</li>)}</ul>
            <Link href={`/posts/artists/${key}`}>View person in the archive</Link>
          </>}
        </aside>}
      </div>
      <div className={styles.legend}><span className={styles.exhibition}>Exhibition</span><span>Artist or performer</span></div>
      {slug && graph.edges.length === 0 && <p>No people are credited for this exhibition in the archive yet.</p>}
      {graph.pageCount > 1 && <div className={styles.pagination}>
        <button type="button" disabled={graph.page === 0} onClick={() => { setPage(graph.page - 1); clear(); }}>Previous {slug ? "people" : "exhibitions"}</button>
        <span aria-live="polite">Group {graph.page + 1} of {graph.pageCount}</span>
        <button type="button" disabled={graph.page === graph.pageCount - 1} onClick={() => { setPage(graph.page + 1); clear(); }}>Next {slug ? "people" : "exhibitions"}</button>
      </div>}
    </section>
  );
}
