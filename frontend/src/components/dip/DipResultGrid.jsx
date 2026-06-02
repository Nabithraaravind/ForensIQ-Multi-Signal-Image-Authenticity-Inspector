import { b64ToUrl } from '../../utils/helpers';

export default function DipResultGrid({ images = {}, labels = {} }) {
  const entries = Object.entries(images).filter(([, b64]) => b64);
  if (!entries.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
      {entries.map(([key, b64]) => (
        <div key={key} className="glass p-3">
          <p className="evidence-label mb-2 text-xs">{labels[key] || key}</p>
          <img
            src={b64ToUrl(b64)}
            alt={labels[key] || key}
            className="w-full rounded-lg object-contain"
            style={{ maxHeight: 220 }}
          />
        </div>
      ))}
    </div>
  );
}
