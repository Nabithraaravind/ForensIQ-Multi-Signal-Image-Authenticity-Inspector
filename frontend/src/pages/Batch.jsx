import { useState } from 'react';
import { analyzeBatch, downloadBatchReport, downloadReport } from '../api/client';
import UploadZone from '../components/UploadZone';
import StatusPill from '../components/StatusPill';
import ScoreBar from '../components/ScoreBar';
import { b64ToUrl } from '../utils/helpers';
import { useHistory } from '../hooks/useHistory';

export default function Batch() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [progress, setProgress] = useState('');
  const { add } = useHistory();

  const run = async () => {
    if (!files.length) return;
    setLoading(true);
    setProgress(`Analyzing image 1 of ${files.length}…`);
    try {
      const { results: data } = await analyzeBatch(files);
      setResults(data);
      data.forEach((r) => { if (r.sha256) add(r); });
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
      setProgress('');
    }
  };

  const filtered = results.filter((r) => {
    if (filter === 'ALL') return true;
    if (filter === 'SUSPICIOUS') return r.overall_score > 65;
    if (filter === 'UNCERTAIN') return r.overall_score >= 35 && r.overall_score <= 65;
    return r.overall_score < 35;
  });

  const ids = filtered.filter((r) => r.sha256).map((r) => r.sha256);

  return (
    <div>
      <h1 className="font-display text-2xl tracking-widest mb-6 text-[var(--cyan)]">📂 BATCH ANALYSIS</h1>
      <UploadZone multiple label="DROP MULTIPLE IMAGES (MAX 20)" onFile={setFiles} />
      <button type="button" className="btn-primary mt-4 mb-4" disabled={!files.length || loading} onClick={run}>
        {loading ? progress || 'ANALYZING…' : '⚡ RUN BATCH'}
      </button>

      {results.length > 0 && (
        <>
          <div className="flex gap-2 mb-4 flex-wrap">
            {['ALL', 'SUSPICIOUS', 'UNCERTAIN', 'AUTHENTIC'].map((f) => (
              <button key={f} type="button" className={`btn-secondary text-xs ${filter === f ? 'glow-cyan' : ''}`} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
            {ids.length > 0 && (
              <button type="button" className="btn-secondary text-xs ml-auto" onClick={() => downloadBatchReport(ids)}>
                📦 EXPORT ALL PDFs (ZIP)
              </button>
            )}
          </div>
          <div className="space-y-3">
            {filtered.map((r, i) => (
              <div key={r.sha256 || i} className="glass p-4 flex flex-wrap gap-4 items-center">
                {r.thumbnail && <img src={b64ToUrl(r.thumbnail)} alt="" className="w-16 h-16 object-cover rounded" />}
                <div className="flex-1 min-w-[200px]">
                  <div className="font-mono text-sm">{r.filename}</div>
                  <ScoreBar score={r.overall_score} />
                </div>
                <StatusPill status={r.overall_status} />
                <div className="font-mono text-xs grid grid-cols-4 gap-2">
                  <span>ELA {r.modules?.ela?.score?.toFixed(0)}</span>
                  <span>EXIF {r.modules?.exif?.score?.toFixed(0)}</span>
                  <span>FFT {r.modules?.fft?.score?.toFixed(0)}</span>
                  <span>NOISE {r.modules?.noise?.score?.toFixed(0)}</span>
                </div>
                {r.sha256 && (
                  <button type="button" className="btn-secondary text-xs" onClick={() => downloadReport(r.sha256)}>PDF</button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
