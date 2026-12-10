import { listOwnEntries, deleteOwnEntry } from "./api-client.mjs?v=20261210-1";

export function createEntryManagement({ onChange, onDeleted, showToast }) {
  let key = null, ids = new Set(), generation = 0;
  async function verify(nextKey) {
    const version = ++generation;
    key = null; ids.clear(); onChange();
    if (!nextKey) return;
    try {
      const result = await listOwnEntries(nextKey);
      if (version !== generation) return;
      key = nextKey; ids = new Set(result.entryIds); onChange();
    } catch (error) { if (version === generation) showToast(`无法加载自己的评价：${error.message}`); }
  }
  function buttonFor(entry) {
    if (!key || !ids.has(entry.id)) return null;
    const button = document.createElement("button");
    button.className = "soft-button icon-action entry-delete";
    button.type = "button"; button.title = "Delete"; button.setAttribute("aria-label", "删除自己的这条评价");
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7"/></svg>';
    const activeKey = key, version = generation;
    button.addEventListener("click", async () => {
      if (button.disabled || version !== generation || key !== activeKey) return;
      if (!confirm("删除这条评价及其图片？若这是最后一条评价，该地点也会从地图隐藏。")) return;
      button.disabled = true;
      try {
        await deleteOwnEntry(activeKey, entry.id);
        if (version === generation) ids.delete(entry.id);
        onDeleted(entry.id);
        showToast("评价已删除");
      } catch (error) { showToast(error.message); button.disabled = false; }
    });
    return button;
  }
  return { verify, buttonFor };
}
