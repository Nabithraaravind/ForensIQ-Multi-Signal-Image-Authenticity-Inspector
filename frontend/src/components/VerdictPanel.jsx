import { motion } from 'framer-motion';
import { scoreColor } from '../utils/helpers';
import StatusPill from './StatusPill';

export default function VerdictPanel({ result }) {
  if (!result) return null;
  const score = Number(result.overall_score);
  const safeScore = Number.isFinite(score) ? score : 0;
  const color = scoreColor(safeScore);

  return (
    <motion.div
      className="glass p-8 text-center glow-cyan"
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <p className="evidence-label mb-4">OVERALL VERDICT</p>
      <div className="font-display text-4xl md:text-5xl font-bold mb-2 tracking-wider" style={{ color }}>
        {result.overall_verdict}
      </div>
      <div className="text-6xl font-display font-bold mb-4" style={{ color, textShadow: `0 0 30px ${color}66` }}>
        {safeScore.toFixed(1)}%
      </div>
      <StatusPill status={result.overall_status} />
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-left font-mono text-xs" style={{ color: 'var(--muted)' }}>
        <div><span className="text-[var(--cyan)]">SHA-256:</span> {result.sha256?.slice(0, 24)}…</div>
        <div><span className="text-[var(--cyan)]">EVIDENCE ID:</span> {result.evidence_id}</div>
        <div><span className="text-[var(--cyan)]">pHash:</span> {result.phash}</div>
        <div><span className="text-[var(--cyan)]">TIMESTAMP:</span> {new Date(result.timestamp).toLocaleString()}</div>
      </div>
    </motion.div>
  );
}
