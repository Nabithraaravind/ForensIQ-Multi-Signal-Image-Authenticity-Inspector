import { Component } from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { b64ToUrl } from '../utils/helpers';

class HeatmapErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <p className="text-sm font-mono text-[var(--muted)]">Heatmap viewer unavailable</p>;
    }
    return this.props.children;
  }
}

export default function HeatmapViewer({ b64, title }) {
  const src = b64ToUrl(b64);
  if (!src) return <p className="text-sm font-mono text-[var(--muted)]">No visualization</p>;

  return (
    <div className="glass p-2">
      {title && <p className="evidence-label mb-2">{title}</p>}
      <HeatmapErrorBoundary>
        <TransformWrapper initialScale={1} minScale={0.5} maxScale={4} centerOnInit doubleClick={{ mode: 'zoomIn' }}>
          <TransformComponent wrapperStyle={{ width: '100%' }} contentStyle={{ width: '100%' }}>
            <img src={src} alt={title || 'heatmap'} className="w-full rounded-lg" style={{ maxHeight: 400, objectFit: 'contain' }} loading="lazy" />
          </TransformComponent>
        </TransformWrapper>
      </HeatmapErrorBoundary>
      <p className="text-xs font-mono mt-2 text-center" style={{ color: 'var(--muted)' }}>
        Scroll to zoom · Drag to pan · Double-click to zoom
      </p>
    </div>
  );
}
