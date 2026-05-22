export default function Footer({ lastResult }) {
  return (
    <footer className="mt-12 py-4 border-t border-white/5 font-mono text-[10px] flex flex-wrap justify-between gap-2" style={{ color: 'var(--muted)' }}>
      <span>
        {lastResult
          ? `LAST HASH: ${lastResult.sha256?.slice(0, 16)}… · ${new Date(lastResult.timestamp).toLocaleString()}`
          : 'NO ANALYSIS YET'}
      </span>
      <span>ForensIQ v2.0 · Cyber Forensics Command Center</span>
    </footer>
  );
}
