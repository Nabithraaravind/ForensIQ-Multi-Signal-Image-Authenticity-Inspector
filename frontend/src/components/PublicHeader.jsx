import { Link } from 'react-router-dom';

export default function PublicHeader() {
  return (
    <header className="glass flex items-center justify-between px-4 py-3 mb-6">
      <Link to="/demo" className="font-display text-lg text-[var(--cyan)] tracking-widest">
        ⬡ FORENSIQ
      </Link>
      <div className="flex gap-2">
        <Link to="/demo" className="btn-secondary text-xs w-auto px-3 py-2">Demo</Link>
        <Link to="/login" className="btn-secondary text-xs w-auto px-3 py-2">Sign in</Link>
        <Link to="/signup" className="btn-primary text-xs w-auto px-3 py-2">Sign up</Link>
      </div>
    </header>
  );
}
