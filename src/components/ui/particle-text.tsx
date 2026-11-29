import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  hx: number;
  hy: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
};

export function ParticleText({
  text,
  className = "",
  colors = ["#E8F1F6", "#D7E2EA", "#BBCCD7", "#9FB4C2"],
  density = 3,
  cursorRadius = 55,
  fitRatio = 0.94,
  letterSpacing = 0,
}: {
  text: string;
  className?: string;
  colors?: string[];
  density?: number;
  cursorRadius?: number;
  /** Fraction of the container width the text may use (default 0.94). */
  fitRatio?: number;
  /** Extra tracking between letters, in em (negative pulls letters together). */
  letterSpacing?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: Particle[] = [];
    let raf = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pointer = { x: -9999, y: -9999, active: false };

    const build = () => {
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      if (!width || !height) return;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const off = document.createElement("canvas");
      off.width = canvas.width;
      off.height = canvas.height;
      const octx = off.getContext("2d");
      if (!octx) return;

      // fit font size to width (letter-spacing counts toward the width)
      let fontSize = Math.min(height * 0.85, width * 0.22);
      const textWidth = (size: number) => {
        octx.font = `900 ${size * dpr}px Kanit, system-ui, sans-serif`;
        if (!letterSpacing) return octx.measureText(text).width;
        let w = 0;
        for (const ch of text) w += octx.measureText(ch).width;
        return w + letterSpacing * size * dpr * (text.length - 1);
      };
      while (fontSize > 8 && textWidth(fontSize) > width * dpr * fitRatio) fontSize -= 2;

      octx.clearRect(0, 0, off.width, off.height);
      octx.fillStyle = "#fff";
      octx.textBaseline = "middle";
      octx.font = `900 ${fontSize * dpr}px Kanit, system-ui, sans-serif`;
      if (!letterSpacing) {
        octx.textAlign = "center";
        octx.fillText(text, off.width / 2, off.height / 2);
      } else {
        // draw char by char so the negative tracking applies (canvas has no
        // reliable letterSpacing here)
        octx.textAlign = "left";
        const w = textWidth(fontSize);
        let x = (off.width - w) / 2;
        const ls = letterSpacing * fontSize * dpr;
        for (const ch of text) {
          octx.fillText(ch, x, off.height / 2);
          x += octx.measureText(ch).width + ls;
        }
      }

      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(2, Math.round(density * dpr));
      const next: Particle[] = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const alpha = data[(y * off.width + x) * 4 + 3];
          if (alpha > 128) {
            const hx = x / dpr;
            const hy = y / dpr;
            next.push({
              x: hx,
              y: hy,
              hx,
              hy,
              vx: 0,
              vy: 0,
              size: Math.random() < 0.2 ? 2.2 : 1.4,
              color: colors[(Math.random() * colors.length) | 0],
            });
          }
        }
      }
      particles = next;
    };

    const tick = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);

      const R = cursorRadius;
      for (const p of particles) {
        // repel from pointer
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            const d = Math.max(Math.sqrt(d2), 0.001);
            const f = (1 - d / R) * 16;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
        }
        // spring home
        p.vx += (p.hx - p.x) * 0.055;
        p.vy += (p.hy - p.y) * 0.055;
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    build();
    raf = requestAnimationFrame(tick);
    const ro = new ResizeObserver(build);
    ro.observe(wrap);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [text, density, colors, cursorRadius, fitRatio, letterSpacing]);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default ParticleText;
