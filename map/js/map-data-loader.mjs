// Both requests start immediately; rendering waits only for the map, not the other request.
export function createMapDataLoader({ loadStatic, loadCloud, getMapId, onData, onError }) {
  let generation = 0;
  return {
    invalidate() { generation += 1; },
    async load(mapId, { ready = Promise.resolve() } = {}) {
      const version = ++generation;
      const current = () => version === generation && mapId === getMapId();
      let cloudApplied = false, hasData = false;
      const readiness = Promise.resolve(ready).then(() => true, () => false);
      async function read(loader, source) {
        let result, error;
        try { result = await loader(mapId); } catch (caught) { error = caught; }
        if (!await readiness || !current()) return { error };
        if (result && (source === "cloud" || !cloudApplied)) {
          if (source === "cloud") cloudApplied = true;
          hasData = true;
          onData(result, source);
        }
        return { error };
      }
      const [fallback, cloud] = await Promise.all([read(loadStatic, "static"), read(loadCloud, "cloud")]);
      if (current() && await readiness && (cloud.error || !hasData)) {
        onError({ staticError: fallback.error, cloudError: cloud.error, hasData });
      }
    }
  };
}
