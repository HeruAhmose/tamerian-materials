import { useId, useState } from "react";
import { IMAGES } from "@/lib/data";

const inputs = [
  {
    label: "Cyclic pressure",
    path: "Stress → quartz and tourmaline → electrical response",
    test: "Compare the electrical response with a control specimen under the same mechanical loading.",
    color: "#87e1d4",
    probe: "Mechanical load",
  },
  {
    label: "Temperature difference",
    path: "Temperature gradient → carbon–crystal interface → electrical response",
    test: "Measure both temperatures and isolate the response from other sources of voltage.",
    color: "#efc784",
    probe: "Thermal gradient",
  },
  {
    label: "Magnetic–thermal coupling",
    path: "Temperature gradient → magnetic phase → candidate spin-related response",
    test: "Compare specimens with and without the magnetic phase under matching test conditions.",
    color: "#cdb7ff",
    probe: "Magnetic phase + gradient",
  },
] as const;

function BenchDiagram({ mode }: { mode: number }) {
  const id = useId();
  const { color, probe } = inputs[mode];
  return (
    <svg
      role="img"
      aria-label={`${probe}: compare the proposed composite against a control, with the same input and electrical readout. Test layout, not measured data.`}
      data-material-bench={mode}
      viewBox="0 0 600 400"
      className="absolute inset-0 h-full w-full bg-[#07161b]/95"
    >
      <defs>
        <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse">
          <path
            d="M0 26V0H26"
            fill="none"
            stroke="#579193"
            strokeOpacity=".22"
          />
        </pattern>
      </defs>
      <path d="M0 0H600V400H0Z" fill={`url(#${id})`} />
      <g fill="#d6eee9" fontFamily="monospace" fontSize="19">
        <text x="34" y="45" fill={color}>
          {probe}
        </text>
        <text x="34" y="375" fill="#b3c9c9">
          SCHEMATIC TEST LAYOUT
        </text>
      </g>
      <path
        d="M120 111V280M120 153H170M120 280H170"
        fill="none"
        stroke={color}
        strokeWidth="3"
      />
      <g stroke={color} strokeWidth="3" fill="none">
        {mode === 0 && (
          <path d="M91 74H148V100H91ZM120 100V129M109 120L120 131L131 120" />
        )}
        {mode === 1 && <path d="M89 91H151M89 102H142M89 113H133M89 124H124" />}
        {mode === 2 && (
          <path d="M99 127V91A21 21 0 0 1 141 91V127M108 127V92A12 12 0 0 1 132 92V127M108 107H132" />
        )}
      </g>
      {[
        { y: 140, label: "PROPOSED COMPOSITE" },
        { y: 267, label: "CONTROL" },
      ].map(({ y, label }, i) => (
        <g key={label}>
          <path
            d={`M170 ${y}h166l22 13-22 13H170Z`}
            fill={i === 0 ? "#23494b" : "#193139"}
            stroke={i === 0 ? color : "#9bb3b3"}
            strokeWidth="2"
          />
          <path
            d={`M184 ${y + 9}h131M184 ${y + 17}h131`}
            stroke={i === 0 ? color : "#7a9999"}
            strokeOpacity=".63"
          />
          <text
            x="173"
            y={y + 52}
            fill="#d6eee9"
            fontFamily="monospace"
            fontSize="15"
          >
            {label}
          </text>
          <path
            d={`M358 ${y + 13}H408V${y + 4}H450`}
            fill="none"
            stroke={i === 0 ? color : "#a0bcbc"}
            strokeWidth="2"
          />
          <rect
            x="450"
            y={y - 20}
            width="102"
            height="57"
            rx="5"
            fill="#12282e"
            stroke="#90b8b8"
          />
          <text
            x="501"
            y={y + 12}
            textAnchor="middle"
            fill="#e0efed"
            fontFamily="monospace"
            fontSize="14"
          >
            READOUT
          </text>
        </g>
      ))}
    </svg>
  );
}

export function EnergyOpening() {
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? null : inputs[selected];

  return (
    <figure className="my-9 overflow-hidden border border-[#e5b873]/30 bg-[#101b1e]">
      <div className="grid md:grid-cols-[1.06fr_1fr]">
        <div className="relative min-h-52 overflow-hidden md:min-h-full">
          <img
            src={IMAGES.energy}
            alt="Concept diagram of the proposed energy pathways in the composite."
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          {selected !== null && <BenchDiagram mode={selected} />}
        </div>
        <div className="p-5 md:p-8">
          <p className="font-mono text-xs tracking-widest text-[#efc784]">
            ENERGY / INPUT PATHWAYS
          </p>
          <h3 className="mt-3 font-serif text-3xl text-[#fff0dc]">
            Start with what enters the material.
          </h3>
          <div
            role="group"
            aria-label="Choose a proposed energy input"
            className="mt-4 flex flex-wrap gap-x-4"
          >
            {inputs.map(({ label }, index) => (
              <button
                key={label}
                aria-pressed={selected === index}
                type="button"
                onClick={() => setSelected(index)}
                className="min-h-11 border-b-2 border-transparent text-left text-sm text-[#f1dfbd] aria-pressed:border-[#efc784] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {label}
              </button>
            ))}
          </div>
          <div
            aria-live="polite"
            className="mt-4 space-y-2 text-sm leading-relaxed"
          >
            {active ? (
              <>
                <p className="font-semibold" style={{ color: active.color }}>
                  {active.path}
                </p>
                <p className="text-[#e5e7df]">{active.test}</p>
              </>
            ) : (
              <p className="text-[#e5e7df]">
                Choose an input to expose its proposed pathway and a control
                that could help isolate the effect.
              </p>
            )}
          </div>
        </div>
      </div>
      <figcaption className="border-t border-[#e5b873]/30 px-5 py-3 text-xs text-[#e7d5b5]">
        Concept artwork and proposed test layout · not measured signals or
        device output
      </figcaption>
    </figure>
  );
}

const evidenceRecord = [
  {
    name: "Identified specimen",
    note: "Which specimen the reading refers to.",
    glyph: "M9 16l7-4 7 4-7 5zm0 0v6l7 4 7-4v-6m-7 5v5",
  },
  {
    name: "Control",
    note: "What the result was compared against.",
    glyph: "M9 10h14v13H9zm7 0v13m-4-8h2m4 3h2",
  },
  {
    name: "Readout conditions",
    note: "The context recorded with the measurement.",
    glyph: "M9 12h14M9 17h14M9 22h14m-9-12v4m5 1v4m-7 1v4",
  },
  {
    name: "Uncertainty",
    note: "How precise the reported result is.",
    glyph: "M8 16h16M8 12v8m16-8v8m-8-6v4",
  },
] as const;

function EvidenceRecord() {
  return (
    <div
      data-evidence-record
      className="mb-4 rounded-lg border border-[#bc9bdc]/35 bg-[#100e1a] p-3 sm:p-4"
    >
      <p className="mb-3 text-xs font-semibold tracking-widest text-[#e0c5ff]">
        Anatomy of an evidence record
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {evidenceRecord.map(({ name, note, glyph }) => (
          <li
            key={name}
            className="flex items-start gap-2 rounded border border-white/10 px-2 py-2"
          >
            <svg
              viewBox="0 0 32 32"
              aria-hidden="true"
              className="h-8 w-8 shrink-0 text-[#d5b8f4]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="26" height="26" rx="4" opacity=".34" />
              <path d={glyph} />
            </svg>
            <div>
              <span className="block text-sm font-semibold text-[#fff2e9]">
                {name}
              </span>
              <span className="block text-xs leading-relaxed text-[#e7dfec]">
                {note}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[#e0c5ff]">
        Record outline only · no readings shown
      </p>
    </div>
  );
}

export function QuantumOpening() {
  return (
    <figure className="overflow-hidden border border-[#bc9bdc]/35 bg-[#171422]">
      <img
        src={IMAGES.quantum}
        alt="Concept illustration of candidate rare-earth sensing sites in the composite."
        loading="lazy"
        className="block aspect-video w-full object-cover"
      />
      <div className="p-5">
        <p className="font-mono text-xs text-[#e0c5ff]">
          SENSING / HYPOTHESIS AND EVIDENCE
        </p>
        <h3 className="mt-2 font-serif text-2xl text-[#fff2e9]">
          An illustrated site is not a readout.
        </h3>
        <details
          id="tamerian-evidence-disclosure"
          className="mt-3 border-t border-[#bc9bdc]/35"
        >
          <summary className="min-h-11 cursor-pointer py-3 text-sm text-[#e0c5ff] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
            What would count as evidence?
          </summary>
          <p className="pb-3 text-sm leading-relaxed text-[#e7dfec]">
            A room-temperature coherence claim needs a measurement on an
            identified specimen, a control, the conditions of the readout, and
            an uncertainty estimate. The illustration provides none of those.
          </p>
          <EvidenceRecord />
        </details>
      </div>
      <figcaption className="border-t border-[#bc9bdc]/35 px-5 py-3 text-xs text-[#e7dfec]">
        Concept illustration · not spectroscopy or measured coherence data
      </figcaption>
    </figure>
  );
}
