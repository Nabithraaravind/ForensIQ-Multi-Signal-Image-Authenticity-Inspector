import { useState } from 'react';
import UploadZone from '../../components/UploadZone';
import DipUnitHeader from '../../components/dip/DipUnitHeader';
import DipResultGrid from '../../components/dip/DipResultGrid';
import DipMetrics from '../../components/dip/DipMetrics';
import { dipFundamentals } from '../../api/dip';

export default function DipFundamentals() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const data = await dipFundamentals(file);
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || e.message || 'Processing failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <DipUnitHeader
        title="Unit I — Image Fundamentals"
        co="CO1"
        courseUnit="RGB · HSV (HSI) · 2D DFT · 2D DCT"
        theory="Upload an image to visualize color channels, frequency spectra, and basic image properties per Gonzalez Unit I."
      />
      <UploadZone file={file} onFile={setFile} label="DROP IMAGE FOR UNIT I LAB" />
      <button type="button" className="btn-primary mt-4" disabled={!file || loading} onClick={run}>
        {loading ? 'PROCESSING…' : 'RUN FUNDAMENTALS LAB'}
      </button>
      {error && <p className="text-[var(--red)] font-mono text-sm mt-4">{error}</p>}
      {result && (
        <>
          <DipMetrics metrics={result.info} />
          <p className="font-mono text-sm mt-4 glass p-3" style={{ color: 'var(--muted)' }}>{result.theory}</p>
          <DipResultGrid images={result.images} labels={result.labels} />
        </>
      )}
    </div>
  );
}
