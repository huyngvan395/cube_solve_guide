/** True when a page shortcut must not fire: typing in a field, an open dialog, or a browser combo. */
export function ignoresShortcut(e: KeyboardEvent): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  const target = e.target as HTMLElement | null;
  if (target?.closest?.('input, textarea, select, [contenteditable]')) return true;
  return document.querySelector('dialog[open]') !== null;
}
