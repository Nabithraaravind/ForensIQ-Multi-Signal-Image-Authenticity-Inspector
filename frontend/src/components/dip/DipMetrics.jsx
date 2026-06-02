export default function DipMetrics({ metrics = {} }) {
  const entries = Object.entries(metrics).filter(([, v]) => v != null && typeof v !== 'object');
  if (!entries.length) return null;

  return (
    <div className="glass p-4 mt-4 font-mono text-xs grid grid-cols-2 md:grid-cols-4 gap-3">
      {entries.map(([k, v]) => (
        <div key={k}>
          <span className="text-[var(--cyan)] uppercase">{k.replace(/_/g, ' ')}:</span>{' '}
          <span style={{ color: 'var(--text)' }}>{String(v)}</span>
        </div>
      ))}
    </div>
  );
}
