import { useState } from 'react';
import { Link } from 'react-router-dom';
import { analyzeImage } from '../api/client';
import UploadZone from '../components/UploadZone';
import PlainVerdictCard from '../components/PlainVerdictCard';
import { b64ToUrl, scoreColor } from '../utils/helpers';

export default function QuickCheck() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeImage(file);
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || e.message || 'Check failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-display text-2xl tracking-widest mb-2 text-[var(--green)]">🛡️ QUICK TRUST CHECK</h1>
      <p className="font-mono text-sm mb-6" style={{ color: 'var(--muted)' }}>
        Upload a photo. We run forensic checks and give a plain answer — no jargon.
      </p>

      <UploadZone file={file} onFile={setFile} label="DROP A PHOTO TO CHECK" />

      <button type="button" className="btn-primary mt-4" disabled={!file || loading} onClick={run}>
        {loading ? 'CHECKING…' : 'CHECK THIS IMAGE'}
      </button>

      {error && <p className="text-[var(--red)] font-mono text-sm mt-4">{error}</p>}

      {result && (
        <div className="mt-8">
          {result.thumbnail && (
            <img
              src={b64ToUrl(result.thumbnail)}
              alt="Checked"
              className="w-32 h-32 object-cover rounded-lg mx-auto mb-4"
              style={{ border: `2px solid ${scoreColor(result.overall_score)}` }}
            />
          )}
          <PlainVerdictCard plain={result.plain_verdict} />
          <div className="text-center font-display text-4xl font-bold" style={{ color: scoreColor(result.overall_score) }}>
            {result.overall_score?.toFixed(0)}% concern level
          </div>
          <p className="text-center mt-4 font-mono text-xs">
            <Link to="/analyze" className="text-[var(--cyan)] hover:underline">
              View full forensic breakdown →
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
