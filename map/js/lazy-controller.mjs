// Keep initialization shared, but only execute the latest still-relevant user action.
export function createLazyController({ load, getContext, onBusy = () => {}, onError }) {
  let instance, pending, generation = 0;
  function ensure() {
    if (instance) return Promise.resolve(instance);
    if (!pending) {
      pending = Promise.resolve().then(load).then((value) => { instance = value; return value; })
        .finally(() => { pending = null; });
    }
    return pending;
  }
  return {
    cancel() { generation += 1; onBusy(false); },
    async run(method, ...args) {
      const version = ++generation, context = getContext();
      const current = () => version === generation && context === getContext();
      if (!instance) onBusy(true);
      try {
        const controller = await ensure();
        if (current()) await controller[method](...args);
      } catch (error) { if (current()) onError(error); }
      finally { if (current()) onBusy(false); }
    }
  };
}
