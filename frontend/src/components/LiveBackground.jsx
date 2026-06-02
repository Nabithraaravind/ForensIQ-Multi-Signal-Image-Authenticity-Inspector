import { useEffect, useRef, useState } from 'react';

const PARTICLE_COUNT = 110;
const CONNECT_DIST = 175;
const SPEED = 0.55;

export default function LiveBackground() {
  const canvasRef = useRef(null);
  const [reducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return undefined;

    const ctx = canvas.getContext('2d');
    let frame = 0;
    let w = 0;
    let h = 0;

    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * SPEED,
      vy: (Math.random() - 0.5) * SPEED,
      r: 1.5 + Math.random() * 2.5,
      pulse: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx / w;
        p.y += p.vy / h;
        p.pulse += 0.035;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
        p.x = Math.max(0, Math.min(1, p.x));
        p.y = Math.max(0, Math.min(1, p.y));
      }

      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        const ax = a.x * w;
        const ay = a.y * h;
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const bx = b.x * w;
          const by = b.y * h;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < CONNECT_DIST) {
            const alpha = (1 - dist / CONNECT_DIST) * 0.32;
            ctx.strokeStyle = `rgba(0, 245, 255, ${alpha})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        const x = p.x * w;
        const y = p.y * h;
        const glow = 0.55 + 0.45 * Math.sin(p.pulse);
        const radius = p.r * glow;
        ctx.shadowBlur = 14;
        ctx.shadowColor = 'rgba(0, 245, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 245, 255, ${0.45 + glow * 0.5})`;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 245, 255, ${0.06 + glow * 0.08})`;
        ctx.fill();
      }

      frame = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <div className="live-bg" aria-hidden="true">
      <div className="live-bg__base" />
      <div className="live-bg__aurora live-bg__aurora--1" />
      <div className="live-bg__aurora live-bg__aurora--2" />
      <div className="live-bg__aurora live-bg__aurora--3" />
      <div className="live-bg__grid" />
      {!reducedMotion && <canvas ref={canvasRef} className="live-bg__canvas" />}
      <div className="live-bg__noise" />
      <div className="live-bg__vignette" />
      <div className="live-bg__scanline" />
    </div>
  );
}
