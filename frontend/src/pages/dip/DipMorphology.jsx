import { useState } from 'react';
import UploadZone from '../../components/UploadZone';
import DipUnitHeader from '../../components/dip/DipUnitHeader';
import DipResultGrid from '../../components/dip/DipResultGrid';
import DipMetrics from '../../components/dip/DipMetrics';
import { dipMorphology } from '../../api/dip';

const OPS = [
  { value: 'all', label: 'All operations (compare)' },
  { value: 'erosion', label: 'Erosion' },
  { value: 'dilation', label: 'Dilation' },
  { value: 'opening', label: 'Opening' },
  { value: 'closing', label: 'Closing' },
];

export default function DipMorphology() {
  const [file, setFile] = useState(null);
  const [op, setOp] = useState('all');
  const [kernel, setKernel] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await dipMorphology(file, op, kernel));
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <DipUnitHeader title="Unit IV — Morphological Processing" co="CO4" />
      <UploadZone file={file} onFile={setFile} label="DROP IMAGE (OTSU BINARY AUTO)" />
      <div className="glass p-4 mt-4 space-y-4">
        <select
          value={op}
          onChange={(e) => setOp(e.target.value)}
          className="w-full glass px-3 py-2 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
        >
          {OPS.map((o) => (
            <option key={o.value} value={o.value} className="bg-[var(--panel)]">{o.label}</option>
          ))}
        </select>
        <div>
          <label className="evidence-label block mb-2">KERNEL SIZE: {kernel}</label>
          <input type="range" min={3} max={15} step={2} value={kernel} onChange={(e) => setKernel(Number(e.target.value))} className="w-full" />
        </div>
      </div>
      <button type="button" className="btn-primary mt-4" disabled={!file || loading} onClick={run}>
        {loading ? 'PROCESSING…' : 'RUN MORPHOLOGY'}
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
