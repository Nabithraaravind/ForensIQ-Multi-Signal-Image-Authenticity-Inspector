import { useState } from 'react';
import UploadZone from '../../components/UploadZone';
import DipUnitHeader from '../../components/dip/DipUnitHeader';
import DipResultGrid from '../../components/dip/DipResultGrid';
import DipMetrics from '../../components/dip/DipMetrics';
import { dipEnhancement } from '../../api/dip';

const OPS = [
  { value: 'histogram', label: 'Histogram equalization' },
  { value: 'blur_gaussian', label: 'Gaussian blur (spatial LP)' },
  { value: 'sharpen_laplacian', label: 'Laplacian sharpen (spatial HP)' },
  { value: 'freq_ideal_low', label: 'Ideal low-pass (DFT)' },
  { value: 'freq_ideal_high', label: 'Ideal high-pass (DFT)' },
  { value: 'freq_butterworth_low', label: 'Butterworth low-pass' },
  { value: 'freq_gaussian_low', label: 'Gaussian low-pass' },
  { value: 'homomorphic', label: 'Homomorphic filter' },
];

export default function DipEnhancement() {
  const [file, setFile] = useState(null);
  const [op, setOp] = useState('histogram');
  const [d0, setD0] = useState(40);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await dipEnhancement(file, op, d0));
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  const showD0 = op.startsWith('freq_') || op === 'homomorphic';

  return (
    <div>
      <DipUnitHeader title="Unit II — Image Enhancement" co="CO2" />
      <UploadZone file={file} onFile={setFile} label="DROP IMAGE FOR ENHANCEMENT LAB" />
      <div className="glass p-4 mt-4 space-y-4">
        <label className="evidence-label block">OPERATION</label>
        <select
          value={op}
          onChange={(e) => setOp(e.target.value)}
          className="w-full glass px-3 py-2 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
        >
          {OPS.map((o) => (
            <option key={o.value} value={o.value} className="bg-[var(--panel)]">
              {o.label}
            </option>
          ))}
        </select>
        {showD0 && (
          <div>
            <label className="evidence-label block mb-2">CUTOFF D0: {d0}</label>
            <input type="range" min={5} max={120} value={d0} onChange={(e) => setD0(Number(e.target.value))} className="w-full" />
          </div>
        )}
      </div>
      <button type="button" className="btn-primary mt-4" disabled={!file || loading} onClick={run}>
        {loading ? 'PROCESSING…' : 'RUN ENHANCEMENT'}
      </button>
      {error && <p className="text-[var(--red)] font-mono text-sm mt-4">{error}</p>}
      {result && (
        <>
          <p className="font-mono text-sm mt-4 glass p-3" style={{ color: 'var(--muted)' }}>{result.theory}</p>
          <DipMetrics metrics={result.metrics} />
          <DipResultGrid images={result.images} labels={result.labels} />
        </>
      )}
    </div>
  );
}
