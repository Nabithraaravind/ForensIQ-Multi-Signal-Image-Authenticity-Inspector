import { getPersona } from '../config/personas';

export default function PersonaBadge({ role }) {
  const p = getPersona(role);
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-mono border border-white/10"
      style={{ color: p.accent }}
      title={p.tagline}
    >
      <span>{p.icon}</span>
      {p.label}
    </span>
  );
}
