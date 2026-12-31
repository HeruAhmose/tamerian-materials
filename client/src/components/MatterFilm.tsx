import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { useSound } from "@/contexts/SoundContext";

const artRoot = "/images/tamerian/cinematic/";
export const FILAMENT_STUDY_ID = "filament-study";

const chapters = [
  {
    id: "origin",
    file: "01-origin-concept-r19.webp",
    label: "01 / Origin",
    title: "Where Carbon Meets Crystal",
    alt: "Imagined golden bast fibers, dark carbon strands and quartz facets",
    caption:
      "Concept illustration · AI-generated, not microscopy or measured data.",
  },
  {
    id: "transformation",
    file: "02-transformation.svg",
    label: "02 / Transformation",
    title: "From fiber to architecture",
    alt: "Faceted crystalline forms above a stylized carbon matrix",
    caption: "Concept illustration · Not an observed composite microstructure.",
    copy: "Proposed hemp-derived carbon matrix with functional crystalline phases.",
    href: "#comp",
    action: "Explore the material architecture",
  },
  {
    id: "function",
    file: "03-function.svg",
    label: "03 / Function",
    title: "A material with a purpose",
    alt: "Exploded conceptual composite panel with signal paths",
    caption:
      "Concept illustration · Not measured output or a validated device.",
    copy: "The proposed energy harvesting and sensing need controlled tests and a measured energy budget.",
    href: "#energy",
    action: "Explore the proposed mechanisms",
  },
  {
    id: "application",
    file: "04-application.svg",
    label: "04 / Application",
    title: "From material to environment",
    alt: "Imagined Nu Ta Meri skyline, bridge and sensing locations",
    caption: "Speculative environment · Not a deployed city or sensor network.",
    copy: "Proposed for Nu Ta Meri: floor tiles, wearables and infrastructure monitoring. Field readiness depends on material, device and deployment validation.",
    href: "#apps",
    action: "Explore the application hypotheses",
  },
] as const;

export default function MatterFilm({
  onReplayIntro,
}: {
  onReplayIntro?: (trigger: HTMLButtonElement) => void;
}) {
  const { play } = useSound();
  const origin = chapters[0];
  const [split, setSplit] = useState(46);
  const filamentStudy = useRef<HTMLElement>(null);
  const filamentTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let frame: number | undefined;
    const landOnFilament = () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      if (window.location.hash !== `#${FILAMENT_STUDY_ID}`) return;
      frame = window.requestAnimationFrame(() => {
        filamentTitle.current?.focus({ preventScroll: true });
        filamentStudy.current?.scrollIntoView({
          block: "start",
          behavior: "instant",
        });
      });
    };

    landOnFilament();
    window.addEventListener("hashchange", landOnFilament);
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", landOnFilament);
    };
  }, []);

  return (
    <div className="relative z-10 bg-[#080e12]" data-matter-film>
      <section
        id="hero"
        className="overture relative isolate grid items-center gap-6 px-[5vw] pb-12 pt-20 lg:min-h-[90svh] lg:grid-cols-[0.85fr_1.15fr] lg:gap-8 lg:pb-16 lg:pt-24"
      >
        <div className="illumination" aria-hidden="true">
          <img
            alt=""
            fetchPriority="high"
            sizes="100vw"
            src={import.meta.env.BASE_URL + "studio/filament.webp"}
            srcSet={
              import.meta.env.BASE_URL +
              "studio/filament.webp 1672w, " +
              import.meta.env.BASE_URL +
              "studio/filament-uhd.webp 3840w"
            }
          />
          <svg
            viewBox="0 0 1600 300"
            preserveAspectRatio="none"
            fill="none"
            stroke="#ffda8c"
          >
            <path opacity=".56" d="M-30 220C520 465 974 -58 1630 240" />
            <path opacity=".32" d="M-30 229C500 451 983 -88 1630 239" />
            <path opacity=".23" d="M-30 234C510 414 1004 -147 1630 238" />
            <path opacity=".19" d="M-30 226C510 493 960 25 1630 238" />
          </svg>
          <span>Hemp fiber and carbon · Concept art</span>
        </div>
        <figure className="min-w-0" data-matter-chapter={origin.id}>
          <img
            src={artRoot + origin.file}
            alt={origin.alt}
            width={1672}
            height={941}
            fetchPriority="high"
            decoding="async"
            className="block h-auto w-full border border-[#c5b078]/25"
          />
          <figcaption className="border-l border-[#c5b078] bg-[#101b1e] px-4 py-3 text-sm leading-relaxed text-[#d9dfd8]">
            {origin.caption}
          </figcaption>
        </figure>
        <div className="lead-text relative z-10 min-w-0">
          <p className="mb-5 font-mono text-xs tracking-[0.18em] text-[#c5b078]">
            THE ARCHITECTURE OF MATTER / {origin.label}
          </p>
          <p className="mb-4 font-mono text-xs text-[#82d9cd]">
            Documented provisional filing · U.S. App. No. 63/934,269
          </p>
          <h1
            id="materials-home-title"
            className="mb-6 font-serif text-4xl leading-[1.02] text-[#f0e8d8] md:text-6xl xl:text-7xl"
          >
            Where Carbon
            <br />
            Meets <em className="text-[#8bddd0]">Crystal</em>
          </h1>
          <p className="mb-8 max-w-xl text-base leading-relaxed text-[#d2d8d4] md:text-lg">
            Can a material sense a footstep using energy from the step itself?
            The proposed composite pairs hemp-derived carbon with crystalline
            phases. Integrated performance remains to be experimentally
            validated.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#tech"
              onMouseEnter={() => play("hover")}
              className="inline-flex min-h-11 items-center border border-[#82d9cd] bg-[#82d9cd] px-5 py-3 font-mono text-xs font-bold text-[#081316] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Explore the Science ↓
            </a>
            <a
              href="#ip"
              className="inline-flex min-h-11 items-center border border-[#94aaa4] px-5 py-3 font-mono text-xs text-[#f0e8d8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              View All 25 Claims →
            </a>
            {onReplayIntro && (
              <button
                type="button"
                onClick={event => onReplayIntro(event.currentTarget)}
                className="inline-flex min-h-11 items-center px-3 py-2 text-sm text-[#f0e8d8] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                Replay original opening
              </button>
            )}
          </div>
        </div>
      </section>
      <section
        ref={filamentStudy}
        id={FILAMENT_STUDY_ID}
        className="lens scroll-mt-24"
        aria-labelledby="lens-title"
      >
        <div>
          <p>01 — 02 &nbsp; / &nbsp; Material studies</p>
          <h2 ref={filamentTitle} id="lens-title" tabIndex={-1}>
            Where does the fiber end?
          </h2>
          <p>Could one layer sense strain as the material bends?</p>
          <div className="flex flex-wrap items-start gap-x-6">
            <a href="#comp">Study the proposed structure ↓</a>
            <a href="https://heruahmose.github.io/trai-portfolio/studio/index.html#filament">
              Return to First Light: A strand of light ↗
            </a>
          </div>
        </div>
        <figure>
          <div
            className="lens-split"
            style={{ "--lens-split": split + "%" } as CSSProperties}
          >
            {["filament", "tamerian"].map((name, i) => {
              const src = import.meta.env.BASE_URL + "studio/" + name;
              return (
                <img
                  key={name}
                  sizes="(max-width:900px) 100vw, 64vw"
                  alt={
                    i
                      ? "An imagined layered sample under a microscope"
                      : "Gold fibers meeting a dark weave"
                  }
                  src={src + ".webp"}
                  srcSet={src + ".webp 1672w, " + src + "-uhd.webp 3840w"}
                  style={
                    i ? { clipPath: "inset(0 0 0 " + split + "%)" } : undefined
                  }
                  loading="lazy"
                />
              );
            })}
            <span aria-hidden="true">↔</span>
            <input
              type="range"
              min="0"
              max="100"
              value={split}
              aria-label="Compare weave and cross-section"
              aria-valuetext={
                split + "% weave, " + (100 - split) + "% cut edge"
              }
              onChange={e => setSplit(+e.target.value)}
            />
          </div>
          <figcaption>
            <span>Concept artwork · No microscopy data</span>
            <a
              className="lens-handoff"
              href="https://heruahmose.github.io/trai-portfolio/melanina/#split-apex-study"
              aria-label="MeLaNiNa: open the Interrupted Seam study"
            >
              <img
                src={
                  import.meta.env.BASE_URL + "studio/interrupted-seam-480.webp"
                }
                srcSet={`${import.meta.env.BASE_URL}studio/interrupted-seam-480.webp 480w, ${import.meta.env.BASE_URL}studio/interrupted-seam-768.webp 768w`}
                sizes="208px"
                width={480}
                height={270}
                loading="lazy"
                decoding="async"
                alt=""
              />
              <span className="lens-handoff-label">
                <strong>MeLaNiNa</strong>
                <small>Next · Blender render</small>
              </span>
            </a>
          </figcaption>
        </figure>
      </section>
      <section className="scale-study">
        <div className="lab-reference order-first min-w-0 lg:order-none">
          <Photo name="optic" study="tamerian" />
          <div className="question">
            <small>From fiber to section</small>
            <h2>Look at the cut edge.</h2>
            <p>
              How evenly does the crystalline phase meet the carbon, and does
              that contact survive repeated loading?
            </p>
          </div>
        </div>
      </section>
      <nav
        aria-label="Architecture of Matter chapters"
        className="grid grid-cols-2 gap-px border-y border-[#4c6666] bg-[#4c6666] md:grid-cols-4"
      >
        {chapters.map(chapter => (
          <a
            key={chapter.id}
            href={chapter.id === "origin" ? "#hero" : "#" + chapter.id}
            className="flex min-h-14 items-center bg-[#101b1e] px-4 py-3 font-mono text-xs text-[#f0e8d8] hover:bg-[#223d40] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#82d9cd]"
          >
            {chapter.label}
          </a>
        ))}
      </nav>
      {chapters.slice(1).map((chapter, index) => (
        <article
          key={chapter.id}
          id={chapter.id}
          className={
            index % 2
              ? "grid scroll-mt-24 items-center gap-8 border-b border-[#34494a] px-[5vw] py-16 lg:grid-cols-[0.7fr_1.3fr] lg:py-24"
              : "grid scroll-mt-24 items-center gap-8 border-b border-[#34494a] px-[5vw] py-16 lg:grid-cols-[1.3fr_0.7fr] lg:py-24"
          }
          data-matter-chapter={chapter.id}
        >
          <figure className={index % 2 ? "min-w-0 lg:order-2" : "min-w-0"}>
            <img
              src={artRoot + chapter.file}
              alt={chapter.alt}
              width={3840}
              height={2160}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full border border-[#82d9cd]/20"
            />
            <figcaption className="border-l border-[#c5b078] bg-[#101b1e] px-4 py-3 text-sm leading-relaxed text-[#d9dfd8]">
              {chapter.caption}
            </figcaption>
          </figure>
          <div className="min-w-0">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-[#c5b078]">
              {chapter.label}
            </p>
            <Photo
              name={
                index === 0 ? "quartz" : index === 1 ? "milling" : "charlotte"
              }
              lazy
            />
            <h2 className="mb-5 font-serif text-3xl leading-tight text-[#f0e8d8] md:text-5xl">
              {chapter.title}
            </h2>
            <p className="mb-6 max-w-xl text-base leading-relaxed text-[#d2d8d4]">
              {"copy" in chapter ? chapter.copy : ""}
            </p>
            {"href" in chapter && (
              <a
                href={chapter.href}
                className="inline-flex min-h-11 items-center border-b border-[#82d9cd] py-2 text-sm text-[#82d9cd] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {chapter.action} →
              </a>
            )}
          </div>
        </article>
      ))}
      <nav className="thread" aria-label="Follow the material">
        <div className="thread-head">
          <p>Follow the material</p>
          <a href="https://heruahmose.github.io/trai-portfolio/studio/index.html#tamerian">
            Studio artwork ↗
          </a>
        </div>
        <div className="thread-cut">
          <a className="thread-link" href="#comp">
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "photography/quartz-960.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "photography/quartz-960.webp 960w, " +
                import.meta.env.BASE_URL +
                "photography/quartz-3840.webp 3840w"
              }
            />
            <span>
              <small>02 / Structure</small>
              <strong>Composition</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
          <a className="thread-link" href="#apps">
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "photography/charlotte-960.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "photography/charlotte-960.webp 960w, " +
                import.meta.env.BASE_URL +
                "photography/charlotte-3840.webp 3840w"
              }
            />
            <span>
              <small>04 / Environment</small>
              <strong>Applications</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
          <a className="thread-link" href="#ip">
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "studio/filament.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "studio/filament.webp 1672w, " +
                import.meta.env.BASE_URL +
                "studio/filament-uhd.webp 3840w"
              }
            />
            <span>
              <small>05 / Filing</small>
              <strong>The claims</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
        </div>
      </nav>
    </div>
  );
}
