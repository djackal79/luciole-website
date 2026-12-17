import { useEffect, useRef } from 'react';

// Luciole means firefly. Slow, warm points of light drifting in the dark.
export default function Fireflies({ count = 26, className = '' }: { count?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const g = c.getContext('2d'); if (!g) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const flies = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.0004, vy: (Math.random() - 0.5) * 0.0003,
      p: Math.random() * Math.PI * 2, s: 0.6 + Math.random() * 1.4,
    }));
    const draw = (t: number) => {
      g.clearRect(0, 0, w, h);
      for (const f of flies) {
        if (!reduce) { f.x = (f.x + f.vx + 1) % 1; f.y = (f.y + f.vy + 1) % 1; }
        const a = 0.25 + 0.75 * Math.max(0, Math.sin(t / 900 * f.s + f.p));
        const x = f.x * w, y = f.y * h, r = 10 * f.s;
        const grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, `rgba(227,192,126,${0.9 * a})`);
        grd.addColorStop(0.25, `rgba(200,151,63,${0.35 * a})`);
        grd.addColorStop(1, 'rgba(200,151,63,0)');
        g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [count]);
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}
