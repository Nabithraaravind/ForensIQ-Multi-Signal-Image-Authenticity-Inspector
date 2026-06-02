import { useState } from 'react';
import { Link } from 'react-router-dom';
import { demoAnalyze } from '../api/client';
import UploadZone from '../components/UploadZone';
import PlainVerdictCard from '../components/PlainVerdictCard';
import { b64ToUrl, scoreColor } from '../utils/helpers';

export default function Demo() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await demoAnalyze(file));
    } catch (e) {
      const d = e.response?.data?.detail;
      setError(typeof d === 'string' ? d : e.message || 'Demo failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass p-4 mb-6 border border-amber-500/30">
        <p className="font-mono text-xs" style={{ color: 'var(--amber)' }}>
          ⚡ GUEST DEMO — No sign-in required (10 checks/hour). Create a free account for batch, history, and PDF export.
        </p>
      </div>

      <h1 className="font-display text-2xl tracking-widest mb-2 text-[var(--cyan)]">TRY FORENSIQ FREE</h1>
      <p className="font-mono text-sm mb-6" style={{ color: 'var(--muted)' }}>
        See how multi-signal image analysis works in seconds.
      </p>

      <UploadZone file={file} onFile={setFile} label="DROP IMAGE FOR FREE DEMO" />
      <button type="button" className="btn-primary mt-4" disabled={!file || loading} onClick={run}>
        {loading ? 'ANALYZING…' : 'RUN FREE ANALYSIS'}
      </button>

      {error && <p className="text-[var(--red)] font-mono text-sm mt-4">{error}</p>}

      {result && (
        <div className="mt-8">
          <PlainVerdictCard plain={result.plain_verdict} />
          {result.thumbnail && (
            <img src={b64ToUrl(result.thumbnail)} alt="" className="w-full max-h-48 object-contain rounded-lg mt-4" />
          )}
          <p className="text-center mt-6 font-mono text-sm" style={{ color: 'var(--muted)' }}>
            Score: <span style={{ color: scoreColor(result.overall_score) }}>{result.overall_score?.toFixed(0)}%</span>
            {' · '}
            <Link to="/signup" className="text-[var(--cyan)] hover:underline">Sign up to save & export PDF</Link>
          </p>
        </div>
      )}

      <p className="text-center mt-8 font-mono text-xs">
        <Link to="/login" style={{ color: 'var(--muted)' }}>Already have an account? Sign in</Link>
      </p>
    </div>
  );
}
