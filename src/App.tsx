import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import ChessPuzzle from "./ChessPuzzle";
import CursorTrail from "./CursorTrail";
import Iceberg, { meltDurationSeconds } from "./Iceberg";
import {
  externalLinks,
  machineAlbum,
  machines,
  observations,
  recommendations,
  sections,
  type SectionId,
} from "./data";

type Theme = "dark" | "light";

const canvasSections = [
  ...sections,
  { id: "chess", label: "chess/", hint: "Daily puzzle", x: 51, y: 84, color: "purple" },
] as const;

type CanvasPoint = { x: number; y: number };
type CanvasPositions = Partial<Record<SectionId, CanvasPoint>>;
type CanvasView = CanvasPoint & { scale: number };

function SectionRailIcon({ section }: { section: Exclude<SectionId, "chess"> }) {
  const iconProps = {
    className: "rail-section-icon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (section) {
    case "about":
      return <svg {...iconProps}><circle cx="12" cy="8" r="3" /><path d="M5 21a7 7 0 0 1 14 0" /></svg>;
    case "projects":
      return <svg {...iconProps}><path d="M3 6h7l2 2h9v11H3z" /><path d="M3 9h18" /></svg>;
    case "research":
      return <svg {...iconProps}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></svg>;
    case "photography":
      return <svg {...iconProps}><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.5" /></svg>;
    case "motorcycles":
      return <svg {...iconProps}><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="m6 17 4-6h4l4 6m-8-6-2-3h4m4 3 2-4h3" /></svg>;
    case "travel":
      return <svg {...iconProps}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg>;
    case "experiments":
      return <svg {...iconProps}><path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3m-6 12h10" /></svg>;
    case "writing":
      return <svg {...iconProps}><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10zM14 7l3 3" /></svg>;
    case "contact":
      return <svg {...iconProps}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
    case "recommendations":
      return <svg {...iconProps}><path d="M10 13a5 5 0 0 0 7.07 0l1.5-1.5a5 5 0 0 0-7.07-7.07l-.86.86" /><path d="M14 11a5 5 0 0 0-7.07 0l-1.5 1.5a5 5 0 0 0 7.07 7.07l.86-.86" /></svg>;
  }
}

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem("field-notes-theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch (error) {
    console.warn("Theme preference is unavailable in this browser.", error);
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function ComingSoonPanel() {
  return (
    <div className="coming-soon-panel" role="status">
      <span className="coming-soon-code">ERROR / 404</span>
      <h3>Link broken.</h3>
      <p>Just kidding — coming soon :)</p>
    </div>
  );
}

function PanelBody({ section }: { section: Exclude<SectionId, "chess"> }) {
  const [largePhoto, setLargePhoto] = useState<string | null>(null);

  switch (section) {
    case "about":
      return (
        <div className="about-layout">
          <img
            className="about-portrait"
            src="./darshan-sarode.jpeg"
            alt="Darshan Sarode on a mountain trek"
            loading="lazy"
          />
          <div className="prose-block">
            <p className="lead">Engineer, researcher, maker, and mountain enthusiast.</p>
            <p>Engineer by profession, curious by nature. I work at the intersection of technology, environmental systems, in the Trans-Himalayas. Building things, exploring ideas, and trying to understand the world a little better. Interested in mountains, machines, maps, water, code, and the things that connect them.
Based in Ladakh. Usually working on something.</p>
            <p className="aside-note">The visible part is rarely the whole story.</p>
          </div>
        </div>
      );
    case "projects":
    case "research":
    case "travel":
    case "photography":
    case "experiments":
      return <ComingSoonPanel />;
    case "motorcycles":
      return (
        <div className="machines-section">
          <div className="machines-intro prose-block">
            <p className="lead">I like machines that have a little more to give than what meets the eye.</p>
            <p>I&apos;ve spent most of my riding years on motorcycles, exploring everything from highways and mountain passes to rough trails and places where the road simply ends. I like riding fast, riding far, and finding out what a machine is capable of when you take it beyond its intended comfort zone.</p>
            <p>I&apos;m equally interested in what lies beneath the surface. I modify, tune, and experiment with my machines—not for appearances, but to extract their hidden horsepower, torque, and potential. I prefer building sleeper machines: understated, unassuming, and capable of surprising anyone who underestimates them.</p>
            <p className="machine-manifesto">Not lookers. Performers.</p>
          </div>
          <div className="machine-list">
            {machines.map((machine) => (
              <article className="machine-card" key={machine.name}>
                <div className="machine-details">
                  <h3>{machine.name}</h3>
                  <div className="machine-meta">
                    <span>{machine.period}</span>
                    {machine.note && <span>· {machine.note}</span>}
                  </div>
                  <p>{machine.description}</p>
                </div>
              </article>
            ))}
          </div>
          <section className="machine-album" aria-label="Machine photo and video album">
            <header className="machine-album-heading">
              <h3>Ride archive</h3>
              <span>
                {machineAlbum.filter((item) => item.type === "image").length} PHOTOS ·{" "}
                {machineAlbum.filter((item) => item.type === "video").length} VIDEOS
              </span>
            </header>
            <div className="machine-album-grid">
              {machineAlbum.map((item) => item.type === "image" ? (
                <button
                  type="button"
                  className="machine-album-image"
                  key={item.src}
                  onClick={() => setLargePhoto(largePhoto === item.src ? null : item.src)}
                  aria-label={`View larger image: ${item.alt}`}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" />
                </button>
              ) : (
                <video
                  className="machine-album-video"
                  key={item.src}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={item.label}
                >
                  <source src={item.src} type="video/mp4" />
                </video>
              ))}
            </div>
            {largePhoto && <img className="photo-expanded" src={largePhoto} alt="Selected image from the machine album, enlarged." />}
          </section>
          <div className="machines-outro prose-block">
            <p>From highways to off-road trails, mountain passes to nowhere in particular.</p>
            <p className="lead">I ride fast. I go far. And when the road ends, I usually keep going.</p>
          </div>
        </div>
      );
    case "writing":
      return (
        <div className="observations prose-block">
          <p className="lead">In Ladakh, water is never only a resource; it is a living presence woven into the high-altitude landscape, livelihoods, and life itself.</p>
          <p>Its seasonal rhythms, springs and glaciers, and the land it sustains matter as much as abundance or scarcity. Terrain, hydrology, ecology, and institutions shape the path from source to household.</p>
          <div className="observation-list">
            {observations.map((observation, index) => (
              <article key={observation.title}>
                <span className="observation-index">0{index + 1}</span>
                <div>
                  <h3>{observation.title}</h3>
                  <p>{observation.description}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="aside-note">Notes shaped by fieldwork, engineering, and conversations with communities.</p>
        </div>
      );
    case "recommendations":
      return (
        <div className="recommendations-panel prose-block">
          <p className="lead">Videos, websites, and unexpected rabbit holes worth passing along.</p>
          {recommendations.length > 0 ? (
            <div className="recommendation-list">
              {recommendations.map((recommendation) => (
                <a className="recommendation-card" href={recommendation.url} key={recommendation.url} target="_blank" rel="noreferrer">
                  <span>{recommendation.kind}</span>
                  <h3>{recommendation.title}</h3>
                  <p>{recommendation.description}</p>
                  <small>Open link ↗</small>
                </a>
              ))}
            </div>
          ) : (
            <div className="recommendation-empty">
              <span>LINK COLLECTION / 00</span>
              <p>No links saved yet.</p>
              <small>Add a video, website, or interesting find whenever something catches your eye.</small>
            </div>
          )}
        </div>
      );
    case "contact":
      return (
        <div className="prose-block">
          <p className="lead">Good conversations start with a small question.</p>
          <div className="contact-links">
            <a href="mailto:darshan.sarode@proton.me">Email <span>↗</span></a>
            <a href={externalLinks.github} target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
            <a href={externalLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a>
            <a href={externalLinks.instagram} target="_blank" rel="noreferrer">Instagram <span>↗</span></a>
            <a href={externalLinks.calendar} target="_blank" rel="noreferrer">Schedule a meeting <span>↗</span></a>
            <a href={externalLinks.cv} target="_blank" rel="noreferrer">CV<span>↗</span></a>
          </div>
        </div>
      );
  }
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [openSections, setOpenSections] = useState<SectionId[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [videoReplayKey, setVideoReplayKey] = useState(0);
  const [canvasView, setCanvasView] = useState<CanvasView>({ x: 0, y: 0, scale: 1 });
  const [nodePositions, setNodePositions] = useState<CanvasPositions>({});
  const [isIcebergMelted, setIsIcebergMelted] = useState(false);
  const [isCanvasPanning, setIsCanvasPanning] = useState(false);
  const [draggingNode, setDraggingNode] = useState<SectionId | null>(null);
  const [isMobileLayout, setIsMobileLayout] = useState(() => window.matchMedia("(max-width: 560px)").matches);
  const backgroundVideoRef = useRef<HTMLVideoElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const mobileDialogRef = useRef<HTMLElement>(null);
  const mobileDialogTriggerRef = useRef<HTMLElement | null>(null);
  const canvasPointerRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const nodePointerRef = useRef<{ pointerId: number; sectionId: SectionId; startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null);
  const suppressNodeClickRef = useRef<SectionId | null>(null);
  const restoreMobileFocusRef = useRef(false);
  const contentNodeRefs = useRef<Partial<Record<SectionId, HTMLElement>>>({});
  const pendingFocusNode = useRef<SectionId | null>(null);
  const markIcebergMelted = useCallback(() => setIsIcebergMelted(true), []);
  const applyZoom = useCallback((factor: number, anchorX: number, anchorY: number) => {
    setCanvasView((current) => {
      const scale = Math.min(2.5, Math.max(0.5, current.scale * factor));
      const ratio = scale / current.scale;
      return {
        scale,
        x: anchorX - (anchorX - current.x) * ratio,
        y: anchorY - (anchorY - current.y) * ratio,
      };
    });
  }, []);
  const handleCanvasWheel = useCallback((event: WheelEvent) => {
    if (window.matchMedia("(max-width: 560px)").matches) return;
    if (event.target instanceof Element && event.target.closest(".canvas-content-body")) return;
    const scene = sceneRef.current;
    if (!scene) return;
    event.preventDefault();
    const bounds = scene.getBoundingClientRect();
    applyZoom(Math.exp(-event.deltaY * 0.001), event.clientX - bounds.left, event.clientY - bounds.top);
  }, [applyZoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener("wheel", handleCanvasWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleCanvasWheel);
  }, [handleCanvasWheel]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 560px)");
    const updateLayout = () => {
      setIsMobileLayout(mediaQuery.matches);
      if (mediaQuery.matches) setOpenSections((current) => current.slice(0, 1));
    };
    mediaQuery.addEventListener("change", updateLayout);
    return () => mediaQuery.removeEventListener("change", updateLayout);
  }, []);

  useEffect(() => {
    if (!isMobileLayout || openSections.length === 0) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeButton = mobileDialogRef.current?.querySelector<HTMLButtonElement>(".canvas-content-close");
    (closeButton ?? mobileDialogRef.current)?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeSection(openSections[0]);
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = mobileDialogRef.current;
      if (!dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable.item(0);
      const last = focusable.item(focusable.length - 1);
      if (!first) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && (document.activeElement === dialog || document.activeElement === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileLayout, openSections]);

  useEffect(() => {
    if (!isMobileLayout || openSections.length > 0 || !restoreMobileFocusRef.current) return;
    mobileDialogTriggerRef.current?.focus();
    restoreMobileFocusRef.current = false;
  }, [isMobileLayout, openSections]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0d1117" : "#f5f7f9");
    try {
      localStorage.setItem("field-notes-theme", theme);
    } catch (error) {
      console.warn("Could not save the theme preference.", error);
    }
  }, [theme]);

  useEffect(() => {
    const video = backgroundVideoRef.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const startedAt = performance.now();
    const setPlaybackRate = () => {
      const sourceDuration = Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : 10;
      video.playbackRate = sourceDuration / meltDurationSeconds;
    };
    const syncToMeltProgress = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const progress = Math.min((performance.now() - startedAt) / (meltDurationSeconds * 1000), 1);
      video.currentTime = progress * video.duration;
    };
    const playVideo = () => {
      setPlaybackRate();
      syncToMeltProgress();
      if (performance.now() - startedAt >= meltDurationSeconds * 1000) {
        video.pause();
        return;
      }
      void video.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.warn("Could not start the background video.", error);
      });
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") playVideo();
      else video.pause();
    };
    video.addEventListener("loadedmetadata", syncToMeltProgress);
    video.addEventListener("loadedmetadata", setPlaybackRate);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    setPlaybackRate();
    if (document.visibilityState === "visible") playVideo();

    return () => {
      video.removeEventListener("loadedmetadata", syncToMeltProgress);
      video.removeEventListener("loadedmetadata", setPlaybackRate);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      video.pause();
    };
  }, [videoReplayKey]);

  const openSection = (section: SectionId) => {
    if (isMobileLayout) {
      if (openSections.length === 1 && openSections[0] === section) {
        closeSection(section);
        return;
      }
      mobileDialogTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpenSections([section]);
      return;
    }
    if (openSections.includes(section)) {
      setOpenSections((current) => current.filter((openSection) => openSection !== section));
      return;
    }
    pendingFocusNode.current = section;
    setOpenSections((current) => current.includes(section) ? current : [...current, section]);
  };
  const closeSection = (section: SectionId) => {
    setOpenSections((current) => current.filter((openSection) => openSection !== section));
    if (isMobileLayout) restoreMobileFocusRef.current = true;
  };
  useLayoutEffect(() => {
    const section = pendingFocusNode.current;
    const scene = sceneRef.current;
    const node = section ? contentNodeRefs.current[section] : null;
    if (!section || !scene || !node) return;

    pendingFocusNode.current = null;
    const panNodeIntoView = () => {
      const sceneBounds = scene.getBoundingClientRect();
      const nodeBounds = node.getBoundingClientRect();
      const heading = scene.querySelector(".scene-heading")?.getBoundingClientRect();
      const margin = 28;
      const x = nodeBounds.left < sceneBounds.left + margin
        ? sceneBounds.left + margin - nodeBounds.left
        : nodeBounds.right > sceneBounds.right - margin
          ? sceneBounds.right - margin - nodeBounds.right
          : 0;
      const overlapsHeading = heading && nodeBounds.left < heading.right && nodeBounds.right > heading.left;
      const topBoundary = overlapsHeading
        ? Math.max(sceneBounds.top + margin, heading.bottom + 18)
        : sceneBounds.top + margin;
      const bottomBoundary = sceneBounds.bottom - margin;
      const y = nodeBounds.height > bottomBoundary - topBoundary
        ? (sceneBounds.top + sceneBounds.bottom - nodeBounds.top - nodeBounds.bottom) / 2
        : nodeBounds.top < topBoundary
          ? topBoundary - nodeBounds.top
        : nodeBounds.bottom > sceneBounds.bottom - margin
          ? bottomBoundary - nodeBounds.bottom
          : 0;
      if (x || y) setCanvasView((current) => ({ ...current, x: current.x + x, y: current.y + y }));
    };

    panNodeIntoView();
    const observer = new ResizeObserver(panNodeIntoView);
    observer.observe(node);
    return () => observer.disconnect();
  }, [openSections]);
  const startCanvasPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    if (!(event.target instanceof Element) || event.target.closest(".graph-node, .iceberg-wrap, .canvas-content-node")) return;

    event.preventDefault();
    canvasPointerRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: canvasView.x,
      originY: canvasView.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsCanvasPanning(true);
  };
  const startNodeDrag = (section: (typeof canvasSections)[number], event: ReactPointerEvent<HTMLElement>) => {
    if (window.matchMedia("(max-width: 560px)").matches || event.button !== 0 || !event.isPrimary) return;
    if (event.target instanceof Element && event.target.closest(".canvas-content-close")) return;

    event.preventDefault();
    event.stopPropagation();
    const position = nodePositions[section.id] ?? { x: section.x, y: section.y };
    nodePointerRef.current = {
      pointerId: event.pointerId,
      sectionId: section.id,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingNode(section.id);
  };
  const moveCanvasPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    const nodePointer = nodePointerRef.current;
    if (nodePointer?.pointerId === event.pointerId) {
      const scene = sceneRef.current;
      if (!scene) return;
      const deltaX = event.clientX - nodePointer.startX;
      const deltaY = event.clientY - nodePointer.startY;
      if (Math.hypot(deltaX, deltaY) > 3) nodePointer.moved = true;
      if (!nodePointer.moved) return;

      setNodePositions((current) => ({
        ...current,
        [nodePointer.sectionId]: {
          x: Math.min(98, Math.max(2, nodePointer.originX + (deltaX / (scene.clientWidth * canvasView.scale)) * 100)),
          y: Math.min(98, Math.max(2, nodePointer.originY + (deltaY / (scene.clientHeight * canvasView.scale)) * 100)),
        },
      }));
      return;
    }
    const pointer = canvasPointerRef.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    setCanvasView((current) => ({
      ...current,
      x: pointer.originX + event.clientX - pointer.startX,
      y: pointer.originY + event.clientY - pointer.startY,
    }));
  };
  const stopCanvasPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    const nodePointer = nodePointerRef.current;
    if (nodePointer?.pointerId === event.pointerId) {
      if (nodePointer.moved) {
        suppressNodeClickRef.current = nodePointer.sectionId;
        window.setTimeout(() => {
          if (suppressNodeClickRef.current === nodePointer.sectionId) suppressNodeClickRef.current = null;
        }, 0);
      }
      nodePointerRef.current = null;
      setDraggingNode(null);
      return;
    }
    if (canvasPointerRef.current?.pointerId !== event.pointerId) return;
    canvasPointerRef.current = null;
    setIsCanvasPanning(false);
  };
  const zoomCanvas = (factor: number) => {
    const scene = sceneRef.current;
    if (!scene) return;
    applyZoom(factor, scene.clientWidth / 2, scene.clientHeight / 2);
  };
  const renderCanvasNode = (sectionId: SectionId, mobileDialog = false) => {
    const section = canvasSections.find((item) => item.id === sectionId);
    if (!section) return null;
    const position = nodePositions[section.id] ?? { x: section.x, y: section.y };
    const nodeIndex = String(canvasSections.findIndex((item) => item.id === sectionId) + 1).padStart(2, "0");
    const snippetName = sectionId === "chess"
      ? "dailyPuzzle"
      : sectionId === "motorcycles"
        ? "machines"
        : sectionId;

    return (
      <article
        className={`canvas-content-node${mobileDialog ? " mobile-dialog-node" : ` ${position.x < 50 ? "side-right" : "side-left"}${draggingNode === sectionId ? " is-dragging" : ""}`}`}
        data-node-id={sectionId}
        data-syntax-color={section.color}
        key={sectionId}
        ref={mobileDialog ? undefined : (element) => {
          if (element) contentNodeRefs.current[sectionId] = element;
          else delete contentNodeRefs.current[sectionId];
        }}
        style={mobileDialog ? undefined : { "--node-x": `${position.x}%`, "--node-y": `${position.y}%` } as CSSProperties}
        role="region"
        aria-labelledby={`canvas-node-title-${sectionId}`}
      >
        <header className="canvas-content-header" onPointerDown={mobileDialog ? undefined : (event) => startNodeDrag(section, event)}>
          <div>
            <span className="canvas-content-index">CANVAS NODE / {nodeIndex}</span>
            <h2 id={`canvas-node-title-${sectionId}`}>{section.label}</h2>
          </div>
          <button
            className="canvas-content-close"
            type="button"
            onClick={() => closeSection(sectionId)}
            aria-label={`Close ${section.label} node`}
            title="Close node"
          >
            ×
          </button>
        </header>
        <div className="canvas-content-body">
          <div className="section-code-snippet" data-syntax-color={section.color}>
            <div className="section-code-signature" aria-hidden="true">
              <span className="syntax-keyword">export const</span>
              <span className="syntax-variable">{snippetName}</span>
              <span className="syntax-operator">=</span>
              <span className="syntax-brace">{"{"}</span>
            </div>
            <div className="section-code-content">
              {sectionId === "chess"
                ? <ChessPuzzle />
                : <PanelBody section={sectionId} />}
            </div>
            <div className="section-code-end" aria-hidden="true">{"};"}</div>
          </div>
        </div>
      </article>
    );
  };
  const mobileDialog = isMobileLayout && openSections.length > 0
    ? createPortal(
      <div
        className="mobile-panel-backdrop"
        onClick={() => closeSection(openSections[0])}
      >
        <section
          className="mobile-panel-dialog"
          ref={mobileDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`canvas-node-title-${openSections[0]}`}
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          {renderCanvasNode(openSections[0], true)}
        </section>
      </div>,
      document.body,
    )
    : null;
  return (
    <div className="app-shell">
      <CursorTrail />
      <aside className="activity-rail" aria-label="Workspace">
        <div className="rail-mark" aria-hidden="true"><span>ds</span><i /></div>
        <button className="rail-button is-active" aria-label="Explore the knowledge graph" title="Explore">⌘</button>
        <nav className="rail-sections" aria-label="Portfolio section shortcuts">
          {sections.map((section) => (
            <button
              type="button"
              key={section.id}
              className={`rail-button rail-section-button rail-accent-${section.color}${openSections.includes(section.id) ? " is-active" : ""}`}
              onClick={() => openSection(section.id)}
              aria-label={`${openSections.includes(section.id) ? "Close" : "Open"} ${section.label} section: ${section.hint}`}
              aria-expanded={openSections.includes(section.id)}
              title={`${section.label} — ${section.hint}`}
            >
              <SectionRailIcon section={section.id} />
            </button>
          ))}
        </nav>
        <div className="rail-spacer" />
        <button className={`rail-button chess-easter${openSections.includes("chess") ? " is-active" : ""}`} aria-label={`${openSections.includes("chess") ? "Close" : "Open"} the daily chess puzzle`} aria-expanded={openSections.includes("chess")} title="A small side quest" onClick={() => openSection("chess")}>♟</button>
        <button
          className="rail-button theme-button"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? "☼" : "◐"}
        </button>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><b>/</b><span>darshan</span><b>/</b><span>home.canvas</span></div>        
          </header>
        <section className="scene" ref={sceneRef} aria-label="Interactive portfolio knowledge graph">
          <video
            ref={backgroundVideoRef}
            className="scene-background-video"
            src="./climate-clock-background.mp4"
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
          />
          <div className="scene-heading">
            <span className="eyebrow">WELCOME TO MY NOTEBOOK, I AM</span>
            <h1>Darshan <span>Sarode : ) </span></h1>
            <p>📍Ladakh</p>
          </div>

          <div
            ref={canvasRef}
            className={`graph-canvas${isCanvasPanning ? " is-panning" : ""}${draggingNode ? " is-node-dragging" : ""}`}
            style={{ "--pan-x": `${canvasView.x}px`, "--pan-y": `${canvasView.y}px`, "--canvas-zoom": canvasView.scale } as CSSProperties}
            role="group"
            onPointerDown={startCanvasPan}
            onPointerMove={moveCanvasPan}
            onPointerUp={stopCanvasPan}
            onPointerCancel={stopCanvasPan}
            aria-label="Canvas. Drag empty space to pan, drag a node to move it, and scroll to zoom."
          >
            <svg className="graph-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {!isIcebergMelted && canvasSections.map((section) => {
                const position = nodePositions[section.id] ?? { x: section.x, y: section.y };
                return (
                <line
                  key={section.id}
                  x1="50"
                  y1="51"
                  x2={position.x}
                  y2={position.y}
                  className={`graph-line${hovered === section.id || openSections.includes(section.id) ? " is-lit" : ""}`}
                />
                );
              })}
              {!isIcebergMelted && <circle className="graph-origin" cx="50" cy="51" r=".12" />}
            </svg>

            <div className="iceberg-wrap" onMouseEnter={() => setHovered("iceberg")} onMouseLeave={() => setHovered(null)}>
              <Iceberg
                onMelt={markIcebergMelted}
                onReplay={() => {
                  setIsIcebergMelted(false);
                  setVideoReplayKey((key) => key + 1);
                }}
              />
            </div>

            <nav className="constellation" aria-label="Portfolio sections">
              {canvasSections.map((section, index) => {
                const position = nodePositions[section.id] ?? { x: section.x, y: section.y };
                return (
                  <button
                    type="button"
                    key={section.id}
                    className={`graph-node node-${section.id} ${position.x >= 50 ? "node-align-left" : "node-align-right"}${hovered === section.id ? " is-hovered" : ""}${openSections.includes(section.id) ? " is-open" : ""}`}
                    style={{ "--node-x": `${position.x}%`, "--node-y": `${position.y}%`, "--node-index": index } as CSSProperties}
                    onPointerDown={(event) => startNodeDrag(section, event)}
                    onMouseEnter={() => setHovered(section.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(section.id)}
                    onBlur={() => setHovered(null)}
                    onClick={() => {
                      if (suppressNodeClickRef.current === section.id) {
                        suppressNodeClickRef.current = null;
                        return;
                      }
                      openSection(section.id);
                    }}
                    aria-label={`${openSections.includes(section.id) ? "Close" : "Open"} ${section.label.replace(/[./]/g, "")}: ${section.hint}`}
                    aria-expanded={openSections.includes(section.id)}
                  >
                    <span className={`node-point ${section.color}`} />
                    <span className="node-label">{section.label}</span>
                    <span className="node-hint">{section.hint}</span>
                  </button>
                );
              })}
            </nav>
            {!isMobileLayout && openSections.length > 0 && (
              <div className="canvas-content-nodes">
                {openSections.map((sectionId) => renderCanvasNode(sectionId))}
              </div>
            )}
          </div>
          <div className="canvas-view-controls" role="group" aria-label="Canvas view controls">
            <button type="button" className="canvas-zoom-button" onClick={() => zoomCanvas(1 / 1.2)} aria-label="Zoom out" title="Zoom out">−</button>
            <output className="canvas-zoom-level" aria-live="off">{Math.round(canvasView.scale * 100)}%</output>
            <button type="button" className="canvas-zoom-button" onClick={() => zoomCanvas(1.2)} aria-label="Zoom in" title="Zoom in">+</button>
            <button
              className="canvas-reset"
              type="button"
              onClick={() => setCanvasView({ x: 0, y: 0, scale: 1 })}
              aria-label="Center canvas and reset zoom"
              title="Center canvas and reset zoom"
            >
              <span aria-hidden="true">⌖</span> Center
            </button>
          </div>
        </section>

        <footer className="statusbar">
          <span><i className="status-branch">&copy;</i>Darshan Sarode</span>
          <span className="status-center">A little more below the surface.</span>
          <span><span className="status-sync" /> ALL SYSTEMS CURIOUS</span>
        </footer>
      </main>
      {mobileDialog}
    </div>
  );
}
