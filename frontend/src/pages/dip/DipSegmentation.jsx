import { useState } from 'react';
import UploadZone from '../../components/UploadZone';
import DipUnitHeader from '../../components/dip/DipUnitHeader';
import DipResultGrid from '../../components/dip/DipResultGrid';
import DipMetrics from '../../components/dip/DipMetrics';
import { dipSegmentation } from '../../api/dip';

const OPS = [
  { value: 'canny', label: 'Canny edge detection' },
  { value: 'sobel', label: 'Sobel edges' },
  { value: 'hough_lines', label: 'Hough line transform' },
  { value: 'threshold_otsu', label: 'Otsu & manual threshold' },
  { value: 'watershed', label: 'Morphological watershed' },
];

export default function DipSegmentation() {
  const [file, setFile] = useState(null);
  const [op, setOp] = useState('canny');
  const [threshold, setThreshold] = useState(127);
  const [cannyLow, setCannyLow] = useState(50);
  const [cannyHigh, setCannyHigh] = useState(150);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await dipSegmentation(file, op, {
        threshold,
        canny_low: cannyLow,
        canny_high: cannyHigh,
      }));
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <DipUnitHeader title="Unit III — Image Segmentation" co="CO3" />
      <UploadZone file={file} onFile={setFile} label="DROP IMAGE FOR SEGMENTATION LAB" />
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
        {op === 'threshold_otsu' && (
          <div>
            <label className="evidence-label block mb-2">MANUAL T: {threshold}</label>
            <input type="range" min={0} max={255} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full" />
          </div>
        )}
        {op === 'canny' && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="evidence-label block mb-1">LOW: {cannyLow}</label>
              <input type="range" min={0} max={200} value={cannyLow} onChange={(e) => setCannyLow(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="evidence-label block mb-1">HIGH: {cannyHigh}</label>
              <input type="range" min={50} max={300} value={cannyHigh} onChange={(e) => setCannyHigh(Number(e.target.value))} className="w-full" />
            </div>
          </div>
        )}
      </div>
      <button type="button" className="btn-primary mt-4" disabled={!file || loading} onClick={run}>
        {loading ? 'PROCESSING…' : 'RUN SEGMENTATION'}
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
