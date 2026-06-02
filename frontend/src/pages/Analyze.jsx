import { useRef, useState } from 'react';
import { analyzeImage, downloadReport } from '../api/client';
import { PROGRESS_STEPS } from '../utils/helpers';
import UploadZone from '../components/UploadZone';
import ProgressLog from '../components/ProgressLog';
import ModuleCard from '../components/ModuleCard';
import VerdictPanel from '../components/VerdictPanel';
import PlainVerdictCard from '../components/PlainVerdictCard';
import { useAuth } from '../hooks/useAuth';
import HeatmapViewer from '../components/HeatmapViewer';
import { useHistory } from '../hooks/useHistory';

export default function Analyze({ onResult }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showExplain, setShowExplain] = useState(false);
  const [typed, setTyped] = useState('');
  const [tab, setTab] = useState('ela');
  const uploadRef = useRef(null);
  const { add } = useHistory();
  const { user } = useAuth();
  const showPlainFirst = user?.role === 'journalist' || user?.role === 'citizen';

  const runAnalysis = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setShowExplain(false);
    try {
      const data = await analyzeImage(file);
      setResult(data);
      try {
        add(data);
      } catch (histErr) {
        console.warn('Could not save to history:', histErr);
      }
      onResult?.(data);
    } catch (e) {
      const detail = e.response?.data?.detail;
      const msg = Array.isArray(detail)
        ? detail.map((d) => d.msg || JSON.stringify(d)).join(', ')
        : typeof detail === 'string'
          ? detail
          : e.message || 'Analysis failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const typeExplanation = () => {
    if (!result?.explanation) return;
    setShowExplain(true);
    setTyped('');
    let i = 0;
    const text = result.explanation;
    const iv = setInterval(() => {
      i += 2;
      setTyped(text.slice(0, i));
      if (i >= text.length) clearInterval(iv);
    }, 15);
  };

  const heatmapTabs = result
    ? [
        { key: 'original', label: 'Original', b64: result.thumbnail },
        { key: 'ela', label: 'ELA', b64: result.modules?.ela?.heatmap },
        { key: 'fft', label: 'FFT', b64: result.modules?.fft?.heatmap },
        { key: 'noise', label: 'Noise', b64: result.modules?.noise?.heatmap },
        { key: 'loc', label: 'Localization', b64: result.localization?.overlay },
      ].filter((t) => t.b64)
    : [];

  const activeTab = heatmapTabs.find((t) => t.key === tab) || heatmapTabs[0];

  return (
    <div>
      <h1 className="font-display text-2xl tracking-widest mb-6 text-[var(--cyan)]">🔍 SINGLE IMAGE ANALYSIS</h1>

      <div ref={uploadRef}>
        <UploadZone file={file} onFile={setFile} />
      </div>

      <button type="button" className="btn-primary mt-4 mb-4" disabled={!file || loading} onClick={runAnalysis}>
        {loading ? 'ANALYZING…' : '⚡ INITIALIZE ANALYSIS'}
      </button>

      <ProgressLog active={loading} steps={PROGRESS_STEPS} />
      {error && <p className="text-[var(--red)] font-mono text-sm mb-4">{error}</p>}

      {result && (
        <div className="space-y-6">
          {showPlainFirst && <PlainVerdictCard plain={result.plain_verdict} />}
          <VerdictPanel result={result} />
          {!showPlainFirst && result.plain_verdict && (
            <PlainVerdictCard plain={result.plain_verdict} compact />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {['ela', 'exif', 'fft', 'noise'].map((id) => (
              <ModuleCard key={id} id={id} data={result.modules?.[id]} />
            ))}
          </div>

          {heatmapTabs.length > 0 && (
            <div className="glass p-4">
              <p className="evidence-label mb-3">HEATMAP INSPECTOR</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {heatmapTabs.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`btn-secondary text-xs ${(activeTab?.key === t.key) ? 'glow-cyan' : ''}`}
                    onClick={() => setTab(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {activeTab && <HeatmapViewer b64={activeTab.b64} />}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary flex-1 min-w-[200px]" onClick={typeExplanation}>
              WHY WAS THIS FLAGGED?
            </button>
            <button type="button" className="btn-secondary flex-1 min-w-[140px]" onClick={() => downloadReport(result.sha256)}>
              📄 EXPORT PDF
            </button>
            <a href="https://lens.google.com/" target="_blank" rel="noreferrer" className="btn-secondary flex-1 text-center">
              🔎 Google Lens
            </a>
            <a href="https://tineye.com/" target="_blank" rel="noreferrer" className="btn-secondary flex-1 text-center">
              🔍 TinEye
            </a>
          </div>

          {showExplain && (
            <div className="terminal-box whitespace-pre-wrap">
              {typed}
              <span className="animate-pulse">▌</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
