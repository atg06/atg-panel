// Global shortcuts of the overlay, kept in one place so they can be checked without Electron.
'use strict';
const SHORTCUTS = [
  { id: 'toggle', acc: 'Control+Alt+O', label: 'Show / hide the overlay' },
  { id: 'move', acc: 'Control+Alt+E', label: 'Move the overlay' },
  { id: 'panel', acc: 'Control+Alt+P', label: 'Back to the panel window' },
  { id: 'bench', acc: 'Control+Alt+B', label: 'Start / stop a benchmark recording' },
];
// Combinations Windows or common tools already use globally.
const RESERVED = ['Control+Alt+Delete', 'Control+Shift+Escape', 'Alt+Tab', 'Alt+F4', 'Control+Alt+Tab'];
function norm(a) { return String(a).split('+').map((s) => s.trim().toLowerCase().replace('ctrl', 'control')).sort().join('+'); }
function findConflicts(list = SHORTCUTS) {
  const seen = new Map(), out = [];
  for (const s of list) { const k = norm(s.acc); if (seen.has(k)) out.push([seen.get(k), s.id]); else seen.set(k, s.id); if (RESERVED.some((r) => norm(r) === k)) out.push(['reserved', s.id]); }
  return out;
}
module.exports = { SHORTCUTS, RESERVED, findConflicts, norm };
