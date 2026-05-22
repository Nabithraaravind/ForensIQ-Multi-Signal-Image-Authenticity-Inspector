export default function ShortcutsModal({ open, onClose }) {
  if (!open) return null;
  const shortcuts = [
    ['U', 'Open upload'],
    ['A', 'Run analysis'],
    ['E', 'Export PDF'],
    ['H', 'History'],
    ['C', 'Compare'],
    ['?', 'This help'],
  ];
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70" onClick={onClose}>
      <div className="glass p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-lg mb-4 text-[var(--cyan)]">KEYBOARD SHORTCUTS</h3>
        <ul className="space-y-2 font-mono text-sm">
          {shortcuts.map(([k, d]) => (
            <li key={k} className="flex justify-between">
              <kbd className="px-2 py-1 rounded bg-white/10 text-[var(--cyan)]">{k}</kbd>
              <span style={{ color: 'var(--muted)' }}>{d}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn-secondary mt-4 w-full" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
