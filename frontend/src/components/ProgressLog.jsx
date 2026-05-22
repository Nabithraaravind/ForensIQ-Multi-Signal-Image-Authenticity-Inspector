import { useEffect, useState } from 'react';

export default function ProgressLog({ active, steps }) {
  const [lines, setLines] = useState([]);

  useEffect(() => {
    if (!active) return undefined;
    let i = 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- progress animation bootstrap
    setLines([steps[0]]);
    const iv = setInterval(() => {
      i += 1;
      if (i < steps.length) {
        setLines((prev) => [...prev, steps[i]]);
      }
    }, 400);
    return () => {
      clearInterval(iv);
      setLines([]);
    };
  }, [active, steps]);

  if (!active) return null;

  return (
    <div className="terminal-box mb-4">
      {lines.map((line, idx) => (
        <div key={idx}>
          <span className="prefix">&gt;</span> {line}
          {idx === lines.length - 1 && active && <span className="animate-pulse"> ▌</span>}
        </div>
      ))}
    </div>
  );
}
