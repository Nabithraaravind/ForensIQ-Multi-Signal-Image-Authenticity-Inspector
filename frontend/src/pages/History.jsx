import { useState } from 'react';
import { motion } from 'framer-motion';
import { useHistory } from '../hooks/useHistory';
import { downloadReport } from '../api/client';
import StatusPill from '../components/StatusPill';
import { b64ToUrl, scoreColor } from '../utils/helpers';

function Counter({ value, label, color }) {
  return (
    <motion.div className="glass p-4 text-center" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
      <div className="font-display text-3xl font-bold" style={{ color }}>{value}</div>
      <div className="font-mono text-xs mt-1" style={{ color: 'var(--muted)' }}>{label}</div>
    </motion.div>
  );
}

export default function History() {
  const { entries, remove, clear, stats } = useHistory();
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = entries.filter((e) => {
    const q = search.toLowerCase();
    return !q || e.filename?.toLowerCase().includes(q) || e.overall_verdict?.toLowerCase().includes(q);
  });

  return (
    <div>
      <h1 className="font-display text-2xl tracking-widest mb-6 text-[var(--cyan)]">🕓 INVESTIGATION HISTORY</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Counter value={stats.total} label="TOTAL" color="var(--cyan)" />
        <Counter value={stats.suspicious} label="SUSPICIOUS" color="var(--red)" />
        <Counter value={stats.uncertain} label="UNCERTAIN" color="var(--amber)" />
        <Counter value={stats.authentic} label="AUTHENTIC" color="var(--green)" />
      </div>

      <input
        type="search"
        placeholder="Search filename or verdict…"
        className="w-full glass px-4 py-2 font-mono text-sm mb-4 bg-transparent border border-white/10 rounded-lg text-white"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.length === 0 ? (
        <p className="font-mono text-sm text-center py-12" style={{ color: 'var(--muted)' }}>No investigations yet.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((e) => (
            <div key={e.sha256} className="glass p-4 flex flex-wrap gap-4 items-center">
              {e.thumbnail && (
                <img src={b64ToUrl(e.thumbnail)} alt="" className="w-14 h-14 rounded object-cover"
                  style={{ border: `1px solid ${scoreColor(e.overall_score)}` }} />
              )}
              <div className="flex-1 min-w-[180px]">
                <div className="font-mono text-sm">{e.filename}</div>
                <div className="font-mono text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  {new Date(e.savedAt || e.timestamp).toLocaleString()}
                </div>
              </div>
              <div className="font-display text-xl" style={{ color: scoreColor(e.overall_score) }}>
                {e.overall_score?.toFixed(0)}%
              </div>
              <StatusPill status={e.overall_status} />
              <div className="flex gap-2">
                <button type="button" className="btn-secondary text-xs" onClick={() => downloadReport(e.sha256)}>PDF</button>
                <button type="button" className="btn-secondary text-xs" onClick={() => remove(e.sha256)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {entries.length > 0 && (
        <button type="button" className="btn-secondary mt-6" style={{ color: 'var(--red)' }} onClick={() => setConfirmClear(true)}>
          Clear History
        </button>
      )}

      {confirmClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="glass p-6 max-w-sm">
            <p className="mb-4">Delete all {entries.length} investigation records?</p>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary flex-1" onClick={() => setConfirmClear(false)}>Cancel</button>
              <button type="button" className="btn-primary flex-1" onClick={() => { clear(); setConfirmClear(false); }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
