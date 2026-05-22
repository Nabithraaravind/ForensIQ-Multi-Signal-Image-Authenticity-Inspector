import { statusClass } from '../utils/helpers';

export default function StatusPill({ status }) {
  const cls = statusClass(status);
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold border ${cls}`}
      style={{ background: 'rgba(0,0,0,0.3)' }}>
      {status}
    </span>
  );
}
