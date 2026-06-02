import { Link } from 'react-router-dom';

const UNITS = [
  {
    to: '/dip/fundamentals',
    co: 'CO1',
    title: 'Unit I — Image Fundamentals',
    icon: '🎨',
    topics: 'RGB/HSV channels · DFT · DCT · image properties',
  },
  {
    to: '/dip/enhancement',
    co: 'CO2',
    title: 'Unit II — Image Enhancement',
    icon: '✨',
    topics: 'Histogram · spatial filters · Ideal/Butterworth/Gaussian · homomorphic',
  },
  {
    to: '/dip/segmentation',
    co: 'CO3',
    title: 'Unit III — Segmentation',
    icon: '✂️',
    topics: 'Canny · Sobel · Hough lines · Otsu · watershed',
  },
  {
    to: '/dip/morphology',
    co: 'CO4',
    title: 'Unit IV — Morphology',
    icon: '🔬',
    topics: 'Erosion · dilation · opening · closing',
  },
  {
    to: '/dip/compression',
    co: 'CO5',
    title: 'Unit V — Compression',
    icon: '📦',
    topics: 'Huffman · RLE · JPEG quality sweep',
  },
];

export default function DipHub() {
  return (
    <div>
      <h1 className="font-display text-2xl tracking-widest mb-2 text-[var(--cyan)]">
        📚 DIP LAB — CS3406
      </h1>
      <p className="font-mono text-sm mb-8" style={{ color: 'var(--muted)' }}>
        Digital Image Processing Techniques — syllabus-aligned interactive labs integrated with
        ForensIQ forensic analysis. Each unit maps to course outcomes CO1–CO5.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {UNITS.map((u) => (
          <Link
            key={u.to}
            to={u.to}
            className="glass p-5 hover:glow-cyan transition-all border border-transparent hover:border-cyan-500/30"
          >
            <div className="flex items-start gap-3">
              <span className="text-3xl">{u.icon}</span>
              <div>
                <span className="text-xs font-mono text-[var(--cyan)]">{u.co}</span>
                <h2 className="font-display text-sm tracking-wide mt-1">{u.title}</h2>
                <p className="font-mono text-xs mt-2" style={{ color: 'var(--muted)' }}>
                  {u.topics}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="glass p-4 mt-8 font-mono text-xs" style={{ color: 'var(--muted)' }}>
        <p className="text-[var(--cyan)] mb-2">FORENSIC ↔ DIP CONNECTION</p>
        <p>
          Analyze page uses ELA (compression), FFT (DFT), noise filtering, morphology (opening/closing),
          and threshold segmentation — same theory as these labs, applied to tampering detection.
        </p>
      </div>
    </div>
  );
}
