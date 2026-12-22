import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const raster = JSON.parse(
  readFileSync("docs/public-visual-provenance.json", "utf8")
);
const photos = JSON.parse(
  readFileSync("client/public/photography/sources.json", "utf8")
);
const photoNames = ["charlotte", "milling", "optic", "quartz"];
const photoCredits = readFileSync(
  "client/public/photography/credits.html",
  "utf8"
);
const kindCount = {
  "concept-source-raster": 3,
  "concept-uhd-unverified-source": 2,
  "render-delivery-derivative": 2,
};
const pending = { ...kindCount };

function pixels(bytes) {
  if (
    bytes.length < 30 ||
    bytes.toString("ascii", 0, 4) !== "RIFF" ||
    bytes.toString("ascii", 8, 12) !== "WEBP"
  )
    throw new Error("Expected a WebP RIFF container");
  const id = bytes.toString("ascii", 12, 16);
  if (id === "VP8X")
    return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (id === "VP8L" && bytes[20] === 0x2f) {
    const dims = bytes.readUInt32LE(21);
    return [1 + (dims & 0x3fff), 1 + ((dims >>> 14) & 0x3fff)];
  }
  if (id === "VP8 " && bytes.readUIntBE(23, 3) === 0x9d012a)
    return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  throw new Error("Unrecognized WebP dimensions");
}

function verify(path, width, height, digest, size) {
  const bytes = readFileSync(join("client/public", path));
  const [w, h] = pixels(bytes);
  if (
    w !== width ||
    h !== height ||
    (size !== undefined && bytes.length !== size) ||
    createHash("sha256").update(bytes).digest("hex") !== digest
  )
    throw new Error(`Public media fingerprint or dimensions changed: ${path}`);
  if (
    process.argv.includes("--dist") &&
    !readFileSync(join("dist/public", path)).equals(bytes)
  )
    throw new Error(`Served media differs from the registered bytes: ${path}`);
}

const seen = new Set();
for (const {
  path,
  kind,
  pixels: [w, h],
  sha256,
} of raster) {
  if (!Object.hasOwn(pending, kind) || seen.has(path))
    throw new Error(`Unexpected or repeated editorial asset: ${path}`);
  pending[kind]--;
  seen.add(path);
  verify(path, w, h, sha256);
}
if (Object.values(pending).some(count => count !== 0))
  throw new Error("Editorial media provenance coverage changed");

for (const name of photoNames) {
  if (photoCredits.split(`href="${name}-3840.webp"`).length !== 2)
    throw new Error(
      `Missing or repeated full-resolution photograph link: ${name}`
    );
  const { sourcePixels, source, credit, license, delivery } = photos[name];
  if (
    sourcePixels[0] < 3840 ||
    sourcePixels[1] < 2160 ||
    !source ||
    !credit ||
    !license
  )
    throw new Error(`Incomplete credited camera-source record: ${name}`);
  for (const width of [960, 1920, 3840]) {
    const { height, sha256, bytes } = delivery[width];
    if (height !== (width * 9) / 16)
      throw new Error(`Unexpected photo aspect ratio: ${name}-${width}`);
    verify(`photography/${name}-${width}.webp`, width, height, sha256, bytes);
  }
}
console.log(
  "MATERIALS_MEDIA_PROVENANCE=PASS (7 editorial rasters; 12 credited photo derivatives; no native-raster overclaim)"
);
