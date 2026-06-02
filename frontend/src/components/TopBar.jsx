import { useEffect, useState } from 'react';
import { getHealth } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import PersonaBadge from './PersonaBadge';

export default function TopBar() {
  const [provider, setProvider] = useState('…');
  const { user } = useAuth();

  useEffect(() => {
    getHealth().then((h) => setProvider(h.provider)).catch(() => setProvider('offline'));
  }, []);

  return (
    <header className="glass flex items-center justify-between px-6 py-3 mb-6 border-b border-white/5">
      <div className="flex items-center gap-3 flex-wrap">
        <span className="pulse-dot" />
        <span className="font-mono text-xs tracking-widest text-[var(--green)]">SYSTEM ONLINE</span>
        {user?.role && <PersonaBadge role={user.role} />}
        <span className="font-mono text-[10px] text-[var(--muted)] hidden sm:inline">· LLM: {provider}</span>
      </div>
      <div className="font-mono text-[10px] tracking-wider text-[var(--muted)] hidden md:block">
        EXPLAINABLE MULTI-SIGNAL DIGITAL FORENSICS
      </div>
    </header>
  );
}
