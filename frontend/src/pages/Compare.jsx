import { useState } from 'react';
import { analyzeImage } from '../api/client';
import UploadZone from '../components/UploadZone';
import RadarChartCard from '../components/RadarChartCard';
import HeatmapViewer from '../components/HeatmapViewer';
import { b64ToUrl } from '../utils/helpers';

function ImageCompareSlider({ beforeB64, afterB64 }) {
  const [pos, setPos] = useState(50);
  if (!beforeB64 || !afterB64) return null;
  return (
    <div className="relative w-full h-64 rounded-lg overflow-hidden glass">
      <img src={b64ToUrl(afterB64)} alt="heatmap" className="absolute inset-0 w-full h-full object-contain" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={b64ToUrl(beforeB64)} alt="original" className="w-full h-full object-contain" style={{ width: `${100 / (pos / 100)}%`, maxWidth: 'none' }} />
      </div>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))}
        className="absolute bottom-2 left-1/2 -translate-x-1/2 w-3/4 accent-cyan-400" />
    </div>
  );
}

export default function Compare() {
  const [refFile, setRefFile] = useState(null);
  const [susFile, setSusFile] = useState(null);
  const [refResult, setRefResult] = useState(null);
  const [susResult, setSusResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const compare = async () => {
    if (!refFile || !susFile) return;
    setLoading(true);
    try {
      const [a, b] = await Promise.all([
        analyzeImage(refFile),
        analyzeImage(susFile),
      ]);
      setRefResult(a);
      setSusResult(b);
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const elaRatio = refResult && susResult
    ? (susResult.modules?.ela?.score / Math.max(refResult.modules?.ela?.score, 1)).toFixed(1)
    : null;

  const metaDiff = () => {
    if (!refResult || !susResult) return [];
    const ra = refResult.modules?.exif?.metadata || {};
    const sa = susResult.modules?.exif?.metadata || {};
    const keys = new Set([...Object.keys(ra), ...Object.keys(sa)]);
    return [...keys].map((k) => ({
      key: k,
      ref: ra[k] ?? '—',
      sus: sa[k] ?? '—',
      diff: String(ra[k]) !== String(sa[k]),
    }));
  };

  return (
    <div>
      <h1 className="font-display text-2xl tracking-widest mb-6 text-[var(--cyan)]">⚖️ SIDE-BY-SIDE COMPARE</h1>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <p className="evidence-label mb-2">REFERENCE IMAGE</p>
          <UploadZone file={refFile} onFile={setRefFile} label="DROP REFERENCE" />
        </div>
        <div>
          <p className="evidence-label mb-2">SUSPECT IMAGE</p>
          <UploadZone file={susFile} onFile={setSusFile} label="DROP SUSPECT" />
        </div>
      </div>
      <button type="button" className="btn-primary mt-4" disabled={!refFile || !susFile || loading} onClick={compare}>
        {loading ? 'COMPARING…' : '⚡ COMPARE'}
      </button>

      {refResult && susResult && (
        <>
          {elaRatio && (
            <p className="glass p-4 mt-6 font-mono text-sm text-[var(--amber)]">
              Suspect image shows <strong>{elaRatio}×</strong> more ELA anomaly than reference.
              Overall: {refResult.overall_score}% → {susResult.overall_score}%
            </p>
          )}
          <div className="mt-6">
            <RadarChartCard refData={refResult} susData={susResult} />
          </div>
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <HeatmapViewer b64={refResult.modules?.ela?.heatmap} title="Reference ELA" />
            <HeatmapViewer b64={susResult.modules?.ela?.heatmap} title="Suspect ELA" />
          </div>
          <div className="mt-6 glass p-4">
            <p className="evidence-label mb-3">ELA SLIDER OVERLAY (Reference vs Suspect ELA)</p>
            <ImageCompareSlider beforeB64={refResult.thumbnail} afterB64={susResult.modules?.ela?.heatmap} />
          </div>
          <div className="glass p-4 mt-6 overflow-x-auto">
            <p className="evidence-label mb-3">METADATA DIFF</p>
            <table className="w-full font-mono text-xs">
              <thead>
                <tr style={{ color: 'var(--muted)' }}>
                  <th className="text-left p-2">Field</th>
                  <th className="text-left p-2">Reference</th>
                  <th className="text-left p-2">Suspect</th>
                </tr>
              </thead>
              <tbody>
                {metaDiff().slice(0, 20).map((row) => (
                  <tr key={row.key} style={{ background: row.diff ? 'rgba(255,45,85,0.15)' : 'transparent' }}>
                    <td className="p-2">{row.key}</td>
                    <td className="p-2">{String(row.ref).slice(0, 40)}</td>
                    <td className="p-2">{String(row.sus).slice(0, 40)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
