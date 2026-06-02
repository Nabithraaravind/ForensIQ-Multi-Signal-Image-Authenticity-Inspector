import { scoreColor } from '../utils/helpers';

export default function PlainVerdictCard({ plain, compact = false }) {
  if (!plain) return null;
  const color = scoreColor(plain.score ?? 50);

  return (
    <div className={`glass p-6 ${compact ? '' : 'glow-cyan'} mb-6`} style={{ borderLeft: `4px solid ${color}` }}>
      <div className="flex items-start gap-3">
        <span className="text-3xl">{plain.emoji}</span>
        <div className="flex-1">
          <h2 className="font-display text-lg tracking-wide" style={{ color }}>{plain.headline}</h2>
          <p className="font-mono text-sm mt-2" style={{ color: 'var(--text)' }}>{plain.summary}</p>
          {plain.tips?.length > 0 && (
            <ul className="mt-4 space-y-1 font-mono text-xs" style={{ color: 'var(--muted)' }}>
              {plain.tips.map((t, i) => (
                <li key={i}>▸ {t}</li>
              ))}
            </ul>
          )}
          <p className="font-mono text-[10px] mt-4 opacity-70" style={{ color: 'var(--muted)' }}>
            {plain.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
