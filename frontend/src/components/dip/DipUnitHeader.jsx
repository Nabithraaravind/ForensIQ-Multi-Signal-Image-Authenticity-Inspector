import { Link } from 'react-router-dom';

export default function DipUnitHeader({ title, co, courseUnit, theory }) {
  return (
    <div className="mb-6">
      <Link to="/dip" className="font-mono text-xs text-[var(--cyan)] hover:underline">
        ← DIP LAB / CS3406
      </Link>
      <h1 className="font-display text-2xl tracking-widest mt-2 text-[var(--cyan)]">{title}</h1>
      <div className="flex flex-wrap gap-2 mt-2">
        <span className="text-xs font-mono px-2 py-1 rounded border border-cyan-500/40 text-[var(--cyan)]">
          {co}
        </span>
        {courseUnit && (
          <span className="text-xs font-mono px-2 py-1 rounded" style={{ color: 'var(--muted)' }}>
            {courseUnit}
          </span>
        )}
      </div>
      {theory && (
        <p className="font-mono text-sm mt-4 p-4 glass" style={{ color: 'var(--muted)' }}>
          {theory}
        </p>
      )}
    </div>
  );
}
