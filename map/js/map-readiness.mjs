// Browser-local marks only: no analytics service or network requests.
export function createMapReadiness(map, performanceImpl = globalThis.performance) {
  const recorded = new Set();
  let source = null;
  const mark = (name) => {
    if (recorded.has(name)) return;
    recorded.add(name);
    performanceImpl?.mark(`walking-map:${name}`);
  };
  map.on("idle", () => {
    if (!map.loaded() || !map.areTilesLoaded() || !map.isSourceLoaded("protomaps")) return;
    mark("basemap-ready");
    if (source && map.getSource("places") && map.isSourceLoaded("places")) mark(`${source}-records-ready`);
  });
  return { dataUpdated(nextSource) { source = nextSource; } };
}
