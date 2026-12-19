// Public presentation hint only; never authorize anything from these parameters.
const sourceWorlds = new Set([
  "peoples",
  "trai",
  "bluegold",
  "califia",
  "mela",
  "melanina",
  "techbridge",
  "foundation",
]);
const protocolKeys = ["trai_v", "trai_from", "trai_to", "trai_tx"] as const;

export function isFreshMaterialsPortalArrival() {
  // The portal can clean its query before React mounts. Navigation Timing retains
  // the original document URL; back/forward and refresh are not new handoffs.
  const entry = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (!entry || entry.type !== "navigate") return false;
  const url = new URL(entry.name, window.location.origin);
  if (
    url.origin !== window.location.origin ||
    url.pathname !== "/" ||
    url.hash ||
    window.location.hash
  )
    return false;
  if (protocolKeys.some(key => url.searchParams.getAll(key).length !== 1))
    return false;
  const params = url.searchParams;
  if (
    params.get("trai_v") !== "5.2" ||
    params.get("trai_to") !== "tamerian" ||
    !sourceWorlds.has(params.get("trai_from") ?? "")
  )
    return false;
  const token = params.get("trai_tx") ?? "";
  if (!/^[a-z0-9]{7,12}$/.test(token)) return false;
  const ageAtNavigation = performance.timeOrigin - Number.parseInt(token, 36);
  return ageAtNavigation >= -5000 && ageAtNavigation <= 120000;
}
