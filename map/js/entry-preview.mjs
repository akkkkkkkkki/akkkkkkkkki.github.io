export function createEntryPreview(entries, documentImpl = document) {
  const root = documentImpl.createElement("div");
  root.className = "entry-preview";
  const valid = entries.filter((entry) => typeof entry.text === "string" && entry.text.trim());
  for (const entry of valid.slice(0, 3)) {
    const row = documentImpl.createElement("p");
    row.className = "entry-preview-row";
    row.textContent = entry.text;
    root.append(row);
  }
  if (valid.length > 1) {
    const count = documentImpl.createElement("small");
    count.className = "entry-preview-count";
    count.textContent = valid.length > 3 ? `+${valid.length - 3} more · ${valid.length} entries` : `${valid.length} entries`;
    root.append(count);
  }
  return root;
}
