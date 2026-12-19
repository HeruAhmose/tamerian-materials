import { useState } from "react";
import { IMAGES } from "@/lib/data";

const inputs = [
  {
    label: "Cyclic pressure",
    path: "Stress → quartz and tourmaline → electrical response",
    test: "Compare the electrical response with a control specimen under the same mechanical loading.",
    color: "#87e1d4",
    line: "M12 50H30L38 26L49 72L59 42L68 50H88",
  },
  {
    label: "Temperature difference",
    path: "Temperature gradient → carbon–crystal interface → electrical response",
    test: "Measure both temperatures and isolate the response from other sources of voltage.",
    color: "#efc784",
    line: "M12 66H31L67 34H88",
  },
  {
    label: "Magnetic–thermal coupling",
    path: "Temperature gradient → magnetic phase → candidate spin-related response",
    test: "Compare specimens with and without the magnetic phase under matching test conditions.",
    color: "#cdb7ff",
    line: "M12 49C22 14 33 14 41 49S61 85 69 49S81 24 88 49",
  },
] as const;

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
          {active && (
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full bg-black/65"
            >
              <path
                d={active.line}
                stroke={active.color}
                strokeWidth="1.75"
                fill="none"
              />
            </svg>
          )}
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
        Concept diagram and schematic gestures · not measured signals or device
        output
      </figcaption>
    </figure>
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
        <details className="mt-3 border-t border-[#bc9bdc]/35">
          <summary className="min-h-11 cursor-pointer py-3 text-sm text-[#e0c5ff] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
            What would count as evidence?
          </summary>
          <p className="pb-3 text-sm leading-relaxed text-[#e7dfec]">
            A room-temperature coherence claim needs a measurement on an
            identified specimen, a control, the conditions of the readout, and
            an uncertainty estimate. The illustration provides none of those.
          </p>
        </details>
      </div>
      <figcaption className="border-t border-[#bc9bdc]/35 px-5 py-3 text-xs text-[#e7dfec]">
        Concept illustration · not spectroscopy or measured coherence data
      </figcaption>
    </figure>
  );
}
