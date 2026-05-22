import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useShortcuts({ onUpload, onAnalyze, onExport, onShowHelp }) {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (key === 'u' && onUpload) { e.preventDefault(); onUpload(); }
      if (key === 'a' && onAnalyze) { e.preventDefault(); onAnalyze(); }
      if (key === 'e' && onExport) { e.preventDefault(); onExport(); }
      if (key === 'h') { e.preventDefault(); navigate('/history'); }
      if (key === 'c') { e.preventDefault(); navigate('/compare'); }
      if (key === '?') { e.preventDefault(); onShowHelp?.(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate, onUpload, onAnalyze, onExport, onShowHelp]);
}
