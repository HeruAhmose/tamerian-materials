import "./check-media-provenance.mjs";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const root = process.cwd();
const withDist = process.argv.includes("--dist");

const sourceFiles = [
  "client/index.html",
  "client/src/components/CinematicIntro.tsx",
  "client/src/components/ResearchProgress.tsx",
  "client/src/components/TechModal.tsx",
  "client/src/lib/data.ts",
  "client/src/pages/Home.tsx",
  "client/src/components/MatterFilm.tsx",
  "client/public/trai-organism-v5.json",
  "README.md",
];

const assets = [
  "hero-material-architecture.svg",
  "hemp-carbon-matrix.svg",
  "crystalline-phases.svg",
  "energy-harvesting-concept.svg",
  "quantum-sensing-hypothesis.svg",
];

const required = [
  "Bio-derived multifunctional composites for self-powered sensing",
  "Integrated performance remains to be experimentally validated.",
  "Illustrative · Not measured data",
  "Room-Temperature Coherence Hypothesis",
  "they do not validate the integrated Tamerian composite",
  "Skip intro",
  "Public thematic summaries, not complete filing text",
  "Documented provisional filing",
  "No. 63/934,269",
  "Dec 11, 2025",
  "No active patent status is represented.",
  "Public thematic architecture and evidence status",
  "Published constituent science",
  "d₁₁ = 2.315(25) pC/N",
  "https://doi.org/10.1016/j.measurement.2022.112274",
  "https://doi.org/10.1002/9781119263722.ch10",
  "https://doi.org/10.1073/pnas.1510231112",
  "https://doi.org/10.1021/acsami.1c23284",
  "Next scene →",
  "Pause playback",
  "Resume playback",
  "Operating under §508(c)(1)(A) · no IRS determination represented",
  "https://heruahmose.github.io/QueenCalifia-CyberAI/",
];

const forbidden = [
  "d2xsxph8kpxj0f.cloudfront.net",
  "validated across 51 peer-reviewed papers",
  "Every Tamerian composite starts carbon-negative",
  "entirely self-powered",
  "MATERIAL ATLAS /// LIVE PHASE MAP",
  "Hover chart data points for exact values.",
  "5–10× Bi₂Te₃",
  "12% magnetite optimized vs Bi₂Te₃ reference",
  "https://queencalifia-cyberai.web.app/",
  "EIN obtained · exemption pending",
  "Illustrative Piezoelectric Envelope",
  "Illustrative Thermoelectric Envelope",
  "Claimed Range",
  "Application Ranges & Inputs",
];

function read(relativePath) {
  const path = join(root, relativePath);
  if (!existsSync(path))
    throw new Error(`Missing governed file: ${relativePath}`);
  return readFileSync(path, "utf8");
}

function collectText(directory) {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return collectText(path);
    return /\.(?:css|html|js|json|svg)$/.test(name)
      ? [readFileSync(path, "utf8")]
      : [];
  });
}

const protectedPublicCopy =
  /\d+(?:\.\d+)?\s*[–−-]\s*\d+(?:\.\d+)?\s*(?:vol%|atomic percent|atomic %|% by weight|°C|μm|μs|microseconds|nm|MPa|GPa|μW\/cm²|cm²|kHz|hours)\b/giu;
function guardPublicCopy(text) {
  protectedPublicCopy.lastIndex = 0;
  if (protectedPublicCopy.test(text))
    throw new Error(
      "Public copy contains a precise design range; review before release."
    );
}
guardPublicCopy(read("client/src/lib/data.ts"));
guardPublicCopy(read("client/src/pages/Home.tsx"));

const source = sourceFiles.map(read).join("\n");
const normalize = value => value.replace(/\s+/g, " ");
const normalizedSource = normalize(source);
const stalePatentStatus = /patent[ -]pending/i;
if (stalePatentStatus.test(normalizedSource)) {
  throw new Error(
    "Current patent status is not independently verified; use the documented filing record."
  );
}

for (const phrase of required) {
  if (!normalizedSource.includes(normalize(phrase)))
    throw new Error(`Required public truth missing: ${phrase}`);
}

for (const phrase of forbidden) {
  if (normalizedSource.includes(normalize(phrase)))
    throw new Error(`Retired or overbounded public claim remains: ${phrase}`);
}

for (const asset of assets) {
  const relativePath = `client/public/images/tamerian/${asset}`;
  const path = join(root, relativePath);
  if (!existsSync(path) || statSync(path).size < 1_000) {
    throw new Error(
      `First-party visual missing or unexpectedly small: ${relativePath}`
    );
  }
}

const filmAssets = [
  "01-origin.svg",
  "02-transformation.svg",
  "03-function.svg",
  "04-application.svg",
];
let filmBytes = 0;
for (const name of filmAssets) {
  const relativePath = `images/tamerian/cinematic/${name}`;
  const art = read(`client/public/${relativePath}`);
  filmBytes += Buffer.byteLength(art, "utf8");
  if (
    !art.includes('width="3840" height="2160" viewBox="0 0 1920 1080"') ||
    !art.includes("Original conceptual illustration, not measured data.") ||
    /<script\b|<foreignObject\b|\bhref\s*=/i.test(art)
  ) {
    throw new Error(`Cinematic artwork contract failed: ${name}`);
  }
  if (withDist && read(`dist/public/${relativePath}`) !== art) {
    throw new Error(`Built cinematic artwork differs: ${name}`);
  }
}
if (filmBytes > 256 * 1024) {
  throw new Error(`Cinematic artwork budget exceeded: ${filmBytes}`);
}
console.log(`TAMERIAN_CINEMATIC_ASSETS=PASS (${filmBytes} bytes)`);

const originPath = "images/tamerian/cinematic/01-origin-concept-r19.webp";
const originAsset = readFileSync(join(root, "client/public", originPath));
const originHash =
  "beb9514057bc840a40fa2028ea27ee7977d9e06666f482a2c8e77116adbf08bd";
if (
  originAsset.length !== 441622 ||
  originAsset.toString("ascii", 0, 4) !== "RIFF" ||
  originAsset.toString("ascii", 8, 12) !== "WEBP" ||
  createHash("sha256").update(originAsset).digest("hex") !== originHash ||
  !normalizedSource.includes("01-origin-concept-r19.webp") ||
  !normalizedSource.includes("AI-generated, not microscopy or measured data.")
) {
  throw new Error("Tamerian Origin raster provenance contract failed.");
}
if (
  withDist &&
  !readFileSync(join(root, "dist/public", originPath)).equals(originAsset)
) {
  throw new Error("Built Origin artwork differs from its source bytes.");
}
console.log("TAMERIAN_ORIGIN_RASTER=PASS");

const organism = JSON.parse(read("client/public/trai-organism-v5.json"));
const califia = organism.worlds.find(world => world.id === "califia");
const foundation = organism.worlds.find(world => world.id === "foundation");
if (califia?.url !== "https://heruahmose.github.io/QueenCalifia-CyberAI/") {
  throw new Error("Queen Califia registry URL is not canonical.");
}
if (!foundation?.status?.includes("no IRS determination represented")) {
  throw new Error(
    "Foundation registry status overstates its public operating position."
  );
}

if (withDist) {
  const distRoot = join(root, "dist/public");
  if (!existsSync(distRoot))
    throw new Error("dist/public is missing; build before --dist validation.");
  const built = collectText(distRoot).join("\n");
  const normalizedBuilt = normalize(built);
  if (stalePatentStatus.test(normalizedBuilt)) {
    throw new Error(
      "Built artifact contains an unverified current patent status assertion."
    );
  }

  for (const phrase of required) {
    if (!normalizedBuilt.includes(normalize(phrase)))
      throw new Error(`Built public truth missing: ${phrase}`);
  }
  for (const phrase of forbidden) {
    if (normalizedBuilt.includes(normalize(phrase)))
      throw new Error(`Built artifact contains retired claim: ${phrase}`);
  }
  if (built.includes("data-loc")) {
    throw new Error(
      "Development JSX source-location metadata leaked into production."
    );
  }
  for (const asset of assets) {
    const path = join(distRoot, "images/tamerian", asset);
    if (!existsSync(path) || statSync(path).size < 1_000) {
      throw new Error(
        `Built first-party visual missing or unexpectedly small: ${asset}`
      );
    }
  }
}

console.log(
  `public truth gate: ${sourceFiles.length} governed files and ${assets.length} first-party visuals clean${withDist ? "; built artifact clean" : ""}.`
);
