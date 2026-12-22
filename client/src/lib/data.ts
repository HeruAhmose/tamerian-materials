// ═══════════════════════════════════════════════════════════════
// Tamerian Materials — Complete Data Layer
// Design: Cinematic Science Documentary
// Public thematic display; not filing text or complete specifications
// ═══════════════════════════════════════════════════════════════

export const TECH_CARDS = [
  {
    id: "matrix",
    num: "01",
    title: "Hemp-Carbon Matrix",
    color: "#45e8d8",
    colorName: "teal",
    vol: "Proposed backbone",
    claim: "Claim 1",
    short:
      "Hemp-derived carbon forms the candidate structural and electrical backbone.",
    overview:
      "The documented application proposes a hemp-derived carbon network. Its conductivity, morphology, durability and lifecycle impact are not established for the integrated material.",
    specs: [
      ["Feedstock", "Hemp bast fibers"],
      ["Structural role", "Carbon backbone"],
      ["Electrical role", "Candidate conductive paths"],
      ["Evidence", "Characterization pending"],
    ],
    claims: [
      "Claim 1: Hemp-derived carbonaceous matrix",
      "Claim 2: Conversion of hemp to carbon",
      "Claim 3: Defined carbon conversion conditions",
      "Claim 4: Retained fibrous morphology",
    ],
    insight:
      "The design premise is that a continuous carbon-fiber network can create conductive pathways after a percolation threshold is reached. The threshold and resulting conductivity must be measured for each formulation; this interface does not present those values as completed test results.",
  },
  {
    id: "crystals",
    num: "02",
    title: "Crystalline Phases",
    color: "#a485ff",
    colorName: "purple",
    vol: "Four functional phases",
    claim: "Claim 15",
    short:
      "Quartz, tourmaline, magnetite and rare-earth-doped crystals provide candidate functional roles.",
    overview:
      "The proposed architecture combines four crystalline phases with a carbon matrix. Actual spatial arrangement, phase identity and integration remain to be characterized.",
    specs: [
      ["Quartz (SiO₂)", "Piezoelectric phase"],
      ["Tourmaline (Schorl)", "Candidate mechanical and thermal response"],
      ["Magnetite (Fe₃O₄)", "Candidate magnetic phase"],
      ["Rare-Earth Doped", "Candidate sensing centers"],
      ["Polymer Binder", "Structural integration"],
    ],
    claims: [
      "Claim 13: Black tourmaline (schorl) phase",
      "Claim 14: Quartz microcrystal phase",
      "Claim 15: Hierarchical microstructure",
    ],
    insight:
      "The proposed hierarchy assigns structural and conductive roles to the carbon fibers and functional roles to particles at interfaces and grain boundaries. Whether those distributions produce the intended multifunctional response remains a testable research question.",
  },
  {
    id: "harvest",
    num: "03",
    title: "Multi-Modal Harvesting",
    color: "#e8c44a",
    colorName: "gold",
    vol: "Three candidate pathways",
    claim: "Claim 6",
    short:
      "Piezoelectric, thermoelectric and spin-related mechanisms are proposed in a common material.",
    overview:
      "The proposal explores mechanical and thermal energy conversion alongside magnetite-related spin effects. No formulation-specific output, comparative improvement or integrated response is established.",
    specs: [
      ["Piezoelectric", "Mechanical-to-electrical response"],
      ["Thermoelectric", "Thermal-gradient conversion"],
      ["Spin-Seebeck", "Candidate magnetic–thermal response"],
      ["Combined Output", "Not measured"],
      ["Mechanical properties", "Qualification pending"],
    ],
    claims: [
      "Claim 6(a): Piezoelectric response",
      "Claim 6(b): Thermoelectric figure of merit",
      "Claim 6(c): Combined response",
    ],
    insight:
      "The research hypothesis is that mechanical stress and a thermal gradient could drive multiple conversion pathways in parallel. Demonstrating additive output, stable interfaces, and a useful net power budget is part of the validation program.",
    hasCharts: true,
  },
  {
    id: "quantum",
    num: "04",
    title: "Quantum Sensing",
    color: "#ff7eb6",
    colorName: "pink",
    vol: "Coherence hypothesis",
    claim: "Claim 7",
    short:
      "Rare-earth-doped crystalline sensing centers with proposed room-temperature coherence.",
    overview:
      "The proposal explores rare-earth-doped crystalline particles as addressable sensing centers. Room-temperature coherence and same-composite power remain unvalidated.",
    specs: [
      ["Dopants", "Eu³⁺, Nd³⁺, Er³⁺, Yb³⁺, Ce³⁺"],
      ["Host Matrix", "Quartz (SiO₂)"],
      ["Coherence Hypothesis", "Not established"],
      ["Sensing Targets", "Magnetic field, temperature, strain"],
      ["Self-Power Goal", "Unverified"],
    ],
    claims: [
      "Claim 7: Quantum spin coherence at room temperature",
      "Claim 5: Europium-doped quartz",
      "Claim 24: Device with quantum readout",
    ],
    insight:
      "Rare-earth ions in a crystal host are candidate addressable centers whose response may be sensitive to magnetic field, temperature, and strain. The proposed host, coherence window, readout method, and self-power budget all require experimental validation in the integrated material.",
  },
];

export const MFG_STEPS = [
  {
    n: "710",
    t: "Fiber Preparation",
    d: "Feedstock identity, quality and lifecycle accounting are research considerations.",
  },
  {
    n: "720",
    t: "Pyrolysis",
    d: "Conversion to carbon is the proposed material transformation; retained morphology and conductivity need evidence.",
  },
  {
    n: "730",
    t: "Crystal Synthesis",
    d: "Candidate crystal phases must be identified and characterized independently.",
  },
  {
    n: "740",
    t: "Dispersion",
    d: "The research question is whether the material phases remain distributed consistently.",
  },
  {
    n: "750",
    t: "Binder Addition",
    d: "The binder is a proposed structural integration phase; interface quality remains unverified.",
  },
  {
    n: "760",
    t: "Forming & Curing",
    d: "Proposed panels, tiles, films and flexible materials represent different application forms. Their material integrity is not established.",
  },
  {
    n: "770",
    t: "QC & Electrodes",
    d: "Electrical, mechanical and energy-conversion evidence would establish whether the proposed material serves the intended applications.",
  },
];

export const APPS = [
  {
    icon: "⬡",
    t: "Energy Harvesting Tiles",
    cl: "Claims 19, 20, 22",
    d: "Proposed floor-tile architecture with a composite layer, electrodes, protective layers, and energy management. Claims 19, 20, and 22 describe a proposed panel intended to convert foot traffic and thermal gradients; delivered power remains to be measured.",
  },
  {
    icon: "◎",
    t: "Wearable Devices",
    cl: "Claims 11b, 23",
    d: "Proposed integration into flexible bands or garments using an elastomeric binder. Harvesting body motion and heat to support a wearable load is an application goal, not a demonstrated device result.",
  },
  {
    icon: "△",
    t: "Structural Health Monitoring",
    cl: "Claim 25",
    d: "Claim 25 proposes bonding or embedding the composite in infrastructure for vibration and thermal harvesting alongside sensing. Cable-free and battery-free operation depends on a validated energy budget and field testing.",
  },
  {
    icon: "◇",
    t: "Proposed Self-Powered Quantum Sensors",
    cl: "Claim 24",
    d: "Claim 24 proposes rare-earth-doped sensing zones and a readout circuit for magnetic field, temperature, or strain. Room-temperature coherence and same-composite power remain unvalidated targets.",
  },
  {
    icon: "⊡",
    t: "Wireless IoT Nodes",
    cl: "Claim 21",
    d: "Claim 21 proposes a sensor, microcontroller, and wireless transmitter supported by the composite. Battery-free operation is contingent on measured harvesting output, storage losses, duty cycle, and load demand.",
  },
];

export const CLAIMS = {
  composition: [
    "1. Composite: hemp-derived carbon, quartz, tourmaline, magnetite, rare-earth crystalline phase and binder",
    "2. Conversion of hemp into carbonaceous matrix",
    "3. Carbon conversion conditions and conductivity",
    "4. Retained fibrous morphology",
    "5. Europium-doped quartz particles",
    "6. Candidate piezoelectric, thermoelectric and combined response",
    "7. Room-temperature quantum spin coherence hypothesis",
    "8. Proposed mechanical characteristics",
    "9. Lifecycle sequestration goal; validation pending",
    "10–11. Binder classes for rigid and flexible applications",
    "12. Candidate magnetite network and magnetic–thermal response",
    "13. Black tourmaline (schorl) constituent",
    "14. Quartz microcrystals",
    "15. Hierarchical microstructure",
  ],
  methods: [
    "16. Proposed material-manufacturing method",
    "17. Dispersion media and binder compatibility",
    "18. Electrode interfaces",
  ],
  devices: [
    "19. Energy harvesting device architecture",
    "20. Panel for ambient mechanical and thermal inputs",
    "21. Proposed wireless sensing node; battery independence unverified",
    "22. Floor tile application",
    "23. Flexible wearable article",
    "24. Quantum sensing device and readout; same-composite power unverified",
    "25. Structural monitoring application",
  ],
};

export const COMPOSITION = [
  {
    m: "q",
    n: "Hemp-Carbon Matrix",
    p: "Backbone",
    d: "Hemp-derived carbon is the proposed structural and electrical backbone. Integrated conductivity and lifecycle impact remain unverified.",
    c: "#f0e8d8",
  },
  {
    m: "t",
    n: "Quartz (SiO₂)",
    p: "Piezoelectric",
    d: "Quartz converts mechanical strain to electrical polarization. Published quartz measurement is constituent evidence; it is not a composite result.",
    c: "#45e8d8",
  },
  {
    m: "m",
    n: "Tourmaline (Schorl)",
    p: "Electrothermal",
    d: "Tourmaline exhibits piezoelectric and pyroelectric properties. Piezoelectric constants vary with mineral species and composition.",
    c: "#a485ff",
  },
  {
    m: "p",
    n: "Magnetite (Fe₃O₄)",
    p: "Magnetic",
    d: "Magnetite is ferrimagnetic at room temperature. Research on iron-oxide spin effects motivates this phase; the integrated contribution remains unknown.",
    c: "#e8c44a",
  },
  {
    m: "c",
    n: "Rare-Earth Crystals",
    p: "Sensing",
    d: "Rare-earth-doped crystals are proposed as sensing centers. Host behavior, coherence and integrated power remain unvalidated.",
    c: "#ff7eb6",
  },
];

export const ORBITAL_NODES = [
  { a: 0, r: 46, c: "#f0e8d8", m: "q" },
  { a: 72, r: 46, c: "#45e8d8", m: "t" },
  { a: 144, r: 46, c: "#a485ff", m: "m" },
  { a: 216, r: 46, c: "#e8c44a", m: "p" },
  { a: 288, r: 46, c: "#ff7eb6", m: "c" },
  { a: 36, r: 33, c: "#45e8d8", m: "t" },
  { a: 108, r: 33, c: "#f0e8d8", m: "q" },
  { a: 180, r: 33, c: "#a485ff", m: "m" },
  { a: 252, r: 33, c: "#e8c44a", m: "p" },
  { a: 324, r: 33, c: "#ff7eb6", m: "c" },
];

export const IMAGES = {
  hero: "/images/tamerian/hero-material-architecture.svg",
  crystal: "/images/tamerian/crystalline-phases.svg",
  energy: "/images/tamerian/energy-harvesting-concept.svg",
  quantum: "/images/tamerian/quantum-sensing-hypothesis.svg",
  hemp: "/images/tamerian/hemp-carbon-matrix.svg",
};

export const STATS = [
  { value: "5", suffix: "", label: "Constituent classes", countTo: 5 },
  { value: "3", suffix: "", label: "Proposed conversion paths", countTo: 3 },
  { value: "25", suffix: "", label: "Patent Claims", countTo: 25 },
  { value: "4", suffix: "", label: "Crystalline phase classes", countTo: 4 },
  { value: "Pending", suffix: "", label: "Lifecycle evidence", isStatic: true },
];
