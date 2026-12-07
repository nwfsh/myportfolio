"use client";

// Adapted from React Bits (https://reactbits.dev) — AccordionGallery, turned sideways (a column
// of horizontal strips) and made to hold a project: the title/labels always show, and the
// open strip reveals the description and stack. The image (or grey placeholder) is the backdrop.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { gsap } from "gsap";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlayCircleIcon } from "@hugeicons/core-free-icons";
import { CATEGORIES, type Project } from "../projects";
import ProjectModal from "./ProjectModal";
import RepoLink from "./RepoLink";
import { rich } from "./rich";
import { setHueSync } from "./hueSync";
import "./ProjectAccordion.css";

type Item = { project: Project; dim?: boolean; highlightCategory?: string };

type Props = {
  items: Item[];
  /** Changing this re-opens the first strip, or closes all on phones (used when the filter reorders the list). */
  resetKey?: string;
  height?: number;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: "hover" | "click";
  grayscale?: boolean;
  /** Which write-up each strip shows. "technical" falls back to the pitch where there is none. */
  view?: "pitch" | "technical";
};

const OPEN_PX = 400;
const CLOSED_PX = 110;

const labelOf = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export default function ProjectAccordion({
  items,
  resetKey,
  height: heightProp,
  gap = 10,
  radius = 14,
  expandRatio: expandRatioProp,
  duration = 0.6,
  ease = "power3.out",
  parallax = 0.5,
  tilt = 3,
  stagger = 0.06,
  trigger = "hover",
  grayscale = true,
  view = "pitch",
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const detailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);
  const reducedRef = useRef(false);

  const count = items.length;
  // By default the list sizes itself from the number of projects so every strip keeps its size:
  // the open one OPEN_PX tall, the closed ones CLOSED_PX (room for title + stack).
  const height = heightProp ?? OPEN_PX + (CLOSED_PX + gap) * (count - 1);
  const expandRatio = expandRatioProp ?? OPEN_PX / (height - gap * (count - 1));
  const [active, setActive] = useState(0);
  // Project shown in the "Read more" pop-up, if any.
  const [reading, setReading] = useState<Project | null>(null);
  // Identity of the current order. The filter can reorder strips without changing `active`
  // (it stays 0), so the layout must also re-run when the order changes — otherwise the
  // previously open strip keeps its size at its new position and the new first strip is stuck small.
  const orderKey = items.map((it) => it.project.title).join("|");

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // A project's video plays from the start while its strip is hovered, and pauses when the
  // pointer leaves. Nothing plays for reduced-motion users (they see the first frame).
  const playVideo = (i: number) => {
    const video = videoRefs.current[i];
    if (!video || reducedRef.current) return;
    video.currentTime = 0;
    video.play().catch(() => {});
  };
  const pauseVideo = (i: number) => {
    videoRefs.current[i]?.pause();
  };

  // Phones (no hover): the open card's video plays from the start, every other one pauses; then
  // the opened card is scrolled into view, since closing the one above it shifts the page. Not on
  // the first run, so loading the page doesn't jump down to the projects.
  const tappedRef = useRef(false);

  // Video preloading. Starts as "metadata" (just the size and first frame; the poster covers the
  // box), then goes to "auto" everywhere except Chrome, matching how it was. Chrome keeps
  // "metadata" and downloads each video the first time its card is hovered, so ~10 MB of video
  // doesn't compete with the page (and the splash waiting on it) while it loads.
  const [preload, setPreload] = useState<"metadata" | "auto">("metadata");
  useEffect(() => {
    if (document.documentElement.dataset.engine !== "blink") setPreload("auto");
  }, []);

  // Chrome: put the cards' glow colour on the shared clock (see hueSync.ts).
  useEffect(() => setHueSync(rootRef.current), []);
  useEffect(() => {
    if (!window.matchMedia("(max-width: 640px)").matches) return;
    if (!tappedRef.current) {
      tappedRef.current = true;
      return;
    }
    videoRefs.current.forEach((v, idx) => {
      if (!v) return;
      if (idx === active && !reducedRef.current) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
    const panel = panelRefs.current[active];
    if (panel) requestAnimationFrame(() => panel.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  }, [active]);

  // A filter change reorders the strips; open the first (best-matching) one.
  // On load and on every filter change: desktop opens the first strip; phones start with every
  // card closed, so a project only opens when it's tapped.
  useEffect(() => {
    setActive(window.matchMedia("(max-width: 640px)").matches ? -1 : 0);
  }, [resetKey]);

  const applyLayout = useCallback(
    (animate: boolean) => {
      const panels = panelRefs.current.slice(0, count);
      if (!panels.length) return;

      const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;
      const reduced = reducedRef.current;

      tlRef.current?.kill();
      const dur = animate && !reduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const details = detailRefs.current[i];
        const rot = isActive ? 0 : i < active ? tilt : -tilt;

        tl.to(panel, { flexGrow: isActive ? grow : 1, rotateX: -rot, duration: dur, ease }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = drift * parallax * mediaSize * 0.06;
          tl.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: 0,
              y: isActive ? 0 : shift,
              "--ag-gray": grayscale ? (isActive ? 0 : 1) : 0,
              "--ag-dim": isActive ? 0 : 0.15, // light wash so closed strips still look crisp
              duration: dur,
              ease,
            },
            0
          );
        }

        if (details) {
          if (isActive) {
            tl.to(details.children, { opacity: 1, y: 0, duration: dur, ease, stagger: reduced ? 0 : stagger }, 0);
          } else {
            tl.to(details.children, { opacity: 0, y: 8, duration: dur * 0.6, ease }, 0);
          }
        }
      });

      tlRef.current = tl;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- orderKey: re-apply after reordering
    [active, count, orderKey, expandRatio, duration, ease, tilt, parallax, grayscale, stagger]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const usable = Math.max(el.getBoundingClientRect().height - gap * (count - 1), 120);
      const size = Math.max(140, usable * Math.min(Math.max(expandRatio, 0.2), 0.9) * 1.22);
      mediaSizeRef.current = size;
      el.style.setProperty("--ag-media-size", `${size}px`);
      // The open strip's final height: Chrome sizes the video column from this, not the live height.
      el.style.setProperty("--pa-open-h", `${usable * Math.min(Math.max(expandRatio, 0.2), 0.9)}px`);
      applyLayout(!firstRunRef.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyLayout, gap, count, expandRatio]);

  useEffect(() => {
    applyLayout(!firstRunRef.current);
    firstRunRef.current = false;
  }, [applyLayout]);

  useEffect(() => () => void tlRef.current?.kill(), []);

  // Chrome (desktop) only: the text column snaps to its new width instead of animating it (which
  // re-wraps all the text every frame; see ProjectAccordion.css), so the date would jump. Instead it
  // glides from where it was to its new place with a transform, which is cheap. Each strip's date
  // position is remembered after every change; the slide starts from wherever it visibly was.
  const datePosRef = useRef(new Map<HTMLElement, { x: number; y: number }>());
  useLayoutEffect(() => {
    if (document.documentElement.dataset.engine !== "blink") return;
    const glide = !reducedRef.current && !window.matchMedia("(max-width: 640px)").matches;
    panelRefs.current.slice(0, count).forEach((panel) => {
      const date = panel?.querySelector<HTMLElement>(".pa-date");
      if (!panel || !date) return;
      const shownX = Number(gsap.getProperty(date, "x")) || 0;
      const shownY = Number(gsap.getProperty(date, "y")) || 0;
      gsap.killTweensOf(date);
      gsap.set(date, { x: 0, y: 0 });
      const box = panel.getBoundingClientRect();
      const r = date.getBoundingClientRect();
      const now = { x: r.left - box.left, y: r.top - box.top };
      const was = datePosRef.current.get(date);
      datePosRef.current.set(date, now);
      if (!glide || !was) return;
      const dx = was.x + shownX - now.x;
      const dy = was.y + shownY - now.y;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      gsap.fromTo(date, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.45, ease: "power3.out" });
    });
  }, [active, count, orderKey]);

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % count;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + count) % count;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    panelRefs.current[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className="project-accordion"
      style={{ "--ag-gap": `${gap}px`, "--ag-radius": `${radius}px`, height: `${height}px` } as CSSProperties}
      role="list"
      aria-label="Projects"
    >
      {items.map(({ project: p, dim, highlightCategory }, i) => {
        const isActive = i === active;
        const tags = (
          <div className="pa-tags">
            {p.tags.map((t) => (
              <span key={t} className="pa-tag">
                {t}
              </span>
            ))}
          </div>
        );
        return (
          <div
            key={p.title}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
            className={`pa-panel${isActive ? " pa-panel--active" : ""}`}
            data-dim={dim ? "" : undefined}
            // Every strip has the right-hand column now (a video, or a "coming soon" box).
            data-has-video=""
            // Hover is mouse only: on phones a tap also fires enter events, which would fight the
            // tap-to-open below.
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              if (trigger === "hover") setActive(i);
              playVideo(i);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") pauseVideo(i);
            }}
            onMouseMove={(e) => {
              // Spotlight (from React Bits' SpotlightCard): the glow follows the cursor.
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
              e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
            }}
            onClick={() => {
              // Phones: tap a card to open it, tap the open one again to close it.
              if (window.matchMedia("(max-width: 640px)").matches && i === active) setActive(-1);
              else setActive(i);
            }}
            // Keyboard focus opens a card; a tap's focus doesn't (the click above handles taps).
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) setActive(i);
            }}
            onKeyDown={(e) => onKeyDown(i, e)}
            role="listitem"
            tabIndex={0}
            aria-current={isActive ? "true" : undefined}
            aria-label={p.title}
          >
            <span className="pa-panel__frame" aria-hidden="true">
              <span
                className="pa-panel__media"
                ref={(el) => {
                  mediaRefs.current[i] = el;
                }}
              >
                {p.image ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" draggable={false} />
                    {/* Grey copy, Chrome only (hidden elsewhere): cross-fades over the colour image
                        instead of animating a grayscale filter. See ProjectAccordion.css. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="pa-panel__gray" src={p.image} alt="" draggable={false} />
                  </>
                ) : null}
              </span>
              <span className="pa-panel__overlay" />
            </span>

            <div className="pa-content">
              {/* Always visible (open or closed): title, date and tech stack. */}
              <div className="pa-head">
                <h3>{p.title}</h3>
                {/* Award sits right beside the title, visible even on a closed strip. */}
                {p.award ? <span className="pa-badge">{p.award}</span> : null}
                {p.date ? <span className="pa-date">{p.date}</span> : null}
              </div>
              {tags}
              {/* Revealed on the open strip: description, then project type / categories. */}
              <div
                className="pa-details"
                ref={(el) => {
                  detailRefs.current[i] = el;
                }}
              >
                {/* Keyed inner block: the new text fades in when the switch flips (the outer div
                    stays, since GSAP owns its opacity). */}
                <div className="pa-text">
                  <div key={view} className="pa-desc">
                    <p>{rich(view === "technical" && p.technical ? p.technical : p.description)}</p>
                  </div>
                </div>
                {p.note ? <p className="pa-note">{rich(p.note)}</p> : null}
                {view === "technical" && p.technicalNote ? (
                  <p className="pa-note">{rich(p.technicalNote)}</p>
                ) : null}
                {/* Bullet points only appear in the pop-up. */}
                {p.points?.length ? (
                  <button
                    type="button"
                    className="pa-more"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReading(p);
                    }}
                  >
                    Read more
                  </button>
                ) : null}
                {/* Wins dropdown, closed by default. */}
                {p.wins?.length ? (
                  <details className="pa-drop pa-drop--small">
                    <summary>Wins</summary>
                    <ul>
                      {p.wins.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </details>
                ) : null}
                <div className="pa-meta">
                  {p.kind ? <span className="pa-kind">{p.kind}</span> : null}
                  {p.categories.map((c) => (
                    <span key={c} className="pa-cat" data-on={highlightCategory === c ? "" : undefined}>
                      {labelOf(c)}
                    </span>
                  ))}
                  {p.status ? <span className="pa-badge pa-badge--status">{p.status}</span> : null}
                  {/* Phones only; wider screens show it in the card's corner (below). */}
                  {p.github ? <RepoLink href={p.github} title={p.title} className="pa-repo--inline" /> : null}
                </div>
                {/* The spark: pitch view only. Hidden rather than removed in technical view, since
                    GSAP owns the opacity of these children. */}
                {p.spark ? (
                  <details className="pa-drop pa-drop--spark" hidden={view !== "pitch"}>
                    <summary>The Spark</summary>
                    <p>{p.spark}</p>
                  </details>
                ) : null}
              </div>
            </div>

            {/* Right column on the open strip (not the backdrop): the stack above a framed preview,
                or a "coming soon" box for projects without a video yet. The stack moves here from
                under the title when the strip opens. */}
            {/* GitHub logo in the top-right corner, faded in with the open strip. */}
            {p.github ? <RepoLink href={p.github} title={p.title} className="pa-repo--corner" /> : null}

            <div className="pa-side">
              {tags}
              {p.video ? (
                <div className="pa-video">
                  <video
                    ref={(el) => {
                      videoRefs.current[i] = el;
                    }}
                    src={p.video}
                    poster={p.poster}
                    muted
                    loop
                    playsInline
                    preload={preload}
                    aria-label={`${p.title} demo`}
                    // Size the box to this clip's own shape so none of it is cropped.
                    onLoadedMetadata={(e) => {
                      const v = e.currentTarget;
                      if (v.videoWidth && v.videoHeight) {
                        v.closest<HTMLElement>(".pa-side")?.style.setProperty(
                          "--pa-video-ar",
                          `${v.videoWidth} / ${v.videoHeight}`,
                        );
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="pa-video pa-video--soon">
                  <HugeiconsIcon icon={PlayCircleIcon} size={28} strokeWidth={1.5} />
                  <span>Video demo coming soon</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
      {reading ? <ProjectModal project={reading} onClose={() => setReading(null)} /> : null}
    </div>
  );
}
