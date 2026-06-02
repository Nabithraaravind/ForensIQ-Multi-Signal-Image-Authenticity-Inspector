import { useState } from 'react';
import UploadZone from '../../components/UploadZone';
import DipUnitHeader from '../../components/dip/DipUnitHeader';
import DipResultGrid from '../../components/dip/DipResultGrid';
import DipMetrics from '../../components/dip/DipMetrics';
import { dipCompression } from '../../api/dip';

const OPS = [
  { value: 'huffman', label: 'Huffman coding (lossless)' },
  { value: 'rle', label: 'Run-length encoding (lossless)' },
  { value: 'jpeg_sweep', label: 'JPEG quality sweep (Q=10–90)' },
  { value: 'jpeg_single', label: 'Single JPEG + artifact map' },
];

export default function DipCompression() {
  const [file, setFile] = useState(null);
  const [op, setOp] = useState('jpeg_sweep');
  const [quality, setQuality] = useState(75);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await dipCompression(file, op, quality));
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <DipUnitHeader title="Unit V — Image Compression" co="CO5" />
      <UploadZone file={file} onFile={setFile} label="DROP IMAGE FOR COMPRESSION LAB" />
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
        {op === 'jpeg_single' && (
          <div>
            <label className="evidence-label block mb-2">JPEG QUALITY: {quality}</label>
            <input type="range" min={5} max={95} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full" />
          </div>
        )}
      </div>
      <button type="button" className="btn-primary mt-4" disabled={!file || loading} onClick={run}>
        {loading ? 'PROCESSING…' : 'RUN COMPRESSION LAB'}
      </button>
      {error && <p className="text-[var(--red)] font-mono text-sm mt-4">{error}</p>}
      {result && (
        <>
          <p className="font-mono text-sm mt-4 glass p-3" style={{ color: 'var(--muted)' }}>{result.theory}</p>
          <DipMetrics metrics={result.metrics} />
          {result.metrics?.jpeg_sweep && (
            <div className="glass p-4 mt-4 overflow-x-auto">
              <table className="font-mono text-xs w-full">
                <thead>
                  <tr style={{ color: 'var(--cyan)' }}>
                    <th className="text-left p-2">Q</th>
                    <th className="text-left p-2">Size (KB)</th>
                    <th className="text-left p-2">MAE</th>
                  </tr>
                </thead>
                <tbody>
                  {result.metrics.jpeg_sweep.map((row) => (
                    <tr key={row.quality}>
                      <td className="p-2">{row.quality}</td>
                      <td className="p-2">{Math.round(row.size_bytes / 1024)}</td>
                      <td className="p-2">{row.mean_abs_error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <DipResultGrid images={result.images} labels={result.labels} />
        </>
      )}
    </div>
  );
}
