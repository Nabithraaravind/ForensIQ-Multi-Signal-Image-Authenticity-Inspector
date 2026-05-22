import { scoreColor } from '../utils/helpers';

export default function ScoreBar({ score, label }) {
  const color = scoreColor(score);
  return (
    <div className="mb-2">
      {label && (
        <div className="flex justify-between text-xs font-mono mb-1" style={{ color: 'var(--muted)' }}>
          <span>{label}</span>
          <span style={{ color }}>{score?.toFixed(0)}%</span>
        </div>
      )}
      <div className="score-bar-track">
        <div
          className="score-bar-fill"
          style={{ width: `${Math.min(100, score)}%`, background: color, boxShadow: `0 0 8px ${color}` }}
        />
      </div>
    </div>
  );
}
