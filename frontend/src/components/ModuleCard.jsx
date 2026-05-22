import { useState } from 'react';
import { MODULE_META } from '../utils/helpers';
import ScoreBar from './ScoreBar';
import StatusPill from './StatusPill';
import HeatmapViewer from './HeatmapViewer';

export default function ModuleCard({ id, data }) {
  const [open, setOpen] = useState(false);

  if (!data) {
    return (
      <div className="glass p-5">
        <p className="font-mono text-xs text-[var(--muted)]">Module data unavailable</p>
      </div>
    );
  }

  const meta = MODULE_META[id] || { name: id, icon: '◆', code: id.toUpperCase() };
  const score = typeof data.score === 'number' ? data.score : 0;

  return (
    <div className="glass p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="text-xl mr-2">{meta.icon}</span>
          <span className="font-display text-sm tracking-wide">{meta.name}</span>
          <span className="ml-2 font-mono text-xs text-[var(--cyan)]">[{meta.code}]</span>
        </div>
        <StatusPill status={data.status || 'UNCERTAIN'} />
      </div>
      <ScoreBar score={score} />
      <ul className="text-sm mt-3 space-y-1" style={{ color: 'var(--muted)' }}>
        {(data.findings || []).slice(0, 3).map((f, i) => (
          <li key={i} className="font-mono text-xs">▸ {f}</li>
        ))}
      </ul>
      {data.heatmap && (
        <button type="button" className="btn-secondary mt-3 text-xs w-full" onClick={() => setOpen(!open)}>
          {open ? 'HIDE HEATMAP' : 'VIEW HEATMAP'}
        </button>
      )}
      {open && data.heatmap && (
        <div className="mt-3 overflow-hidden">
          <HeatmapViewer b64={data.heatmap} title={`${meta.code} visualization`} />
        </div>
      )}
    </div>
  );
}
