import { useState, useRef, useEffect } from 'react';
import { streamChat } from '../api/client';
import { useHistory } from '../hooks/useHistory';

const CHIPS = [
  'Why is ELA unreliable on low-quality JPEGs?',
  'What does a high FFT grid score mean?',
  'How do diffusion models leave artifacts?',
  'Explain my last analysis results',
];

export default function Assistant() {
  const { latest } = useHistory();
  const [messages, setMessages] = useState([
    { role: 'system', text: 'ForensIQ Forensic Assistant online. Ask about methodology or your last analysis.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text) => {
    const msg = text || input;
    if (!msg.trim() || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setLoading(true);
    let assistant = '';
    setMessages((m) => [...m, { role: 'assistant', text: '' }]);

    const context = latest ? {
      overall_score: latest.overall_score,
      overall_verdict: latest.overall_verdict,
      module_scores: Object.fromEntries(
        Object.entries(latest.modules || {}).map(([k, v]) => [k, v.score])
      ),
      findings: latest.all_findings?.slice(0, 15),
    } : null;

    try {
      await streamChat(msg, context, (chunk) => {
        assistant += chunk;
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: 'assistant', text: assistant };
          return copy;
        });
      });
    } catch (e) {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: 'assistant', text: `Error: ${e.message}` };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)]">
      <h1 className="font-display text-2xl tracking-widest mb-4 text-[var(--cyan)]">🧠 AI FORENSIC ASSISTANT</h1>
      {latest && (
        <p className="font-mono text-xs mb-3 text-[var(--muted)]">
          Context: {latest.filename} — {latest.overall_verdict} ({latest.overall_score}%)
        </p>
      )}
      <div className="flex flex-wrap gap-2 mb-3">
        {CHIPS.map((c) => (
          <button key={c} type="button" className="btn-secondary text-xs" onClick={() => send(c)} disabled={loading}>
            {c}
          </button>
        ))}
      </div>
      <div className="terminal-box flex-1 overflow-y-auto mb-3">
        {messages.map((m, i) => (
          <div key={i} className="mb-3">
            <span className="prefix">[{m.role.toUpperCase()}]</span>{' '}
            <span style={{ color: m.role === 'user' ? 'var(--cyan)' : m.role === 'assistant' ? 'var(--green)' : 'var(--muted)' }}>
              {m.text}
              {loading && i === messages.length - 1 && m.role === 'assistant' && <span className="animate-pulse">▌</span>}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => { e.preventDefault(); send(); }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a forensic question…"
          className="flex-1 glass px-4 py-3 font-mono text-sm bg-transparent border border-white/10 rounded-lg text-white"
          disabled={loading}
        />
        <button type="submit" className="btn-primary w-auto px-6" disabled={loading}>SEND</button>
      </form>
    </div>
  );
}
