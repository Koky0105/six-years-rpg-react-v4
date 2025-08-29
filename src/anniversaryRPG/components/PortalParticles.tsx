import { useEffect, useRef } from "react";

export default function PortalParticles({
  x,
  y,
  tile,
  visible,
}: {
  x: number;
  y: number;
  tile: number;
  visible: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    const particles = Array.from({ length: 40 }).map((_, i) => ({
      angle: Math.random() * Math.PI * 2,
      radius: 4 + Math.random() * 14,
      speed: 0.02 + Math.random() * 0.03,
      size: 1 + Math.random() * 2,
    }));
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const g = ctx.createRadialGradient(
        tile / 2,
        tile / 2,
        4,
        tile / 2,
        tile / 2,
        tile / 2
      );
      g.addColorStop(0, "rgba(147,51,234,0.45)");
      g.addColorStop(1, "rgba(17,24,39,0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.angle += p.speed;
        const px = tile / 2 + Math.cos(p.angle) * p.radius;
        const py = tile / 2 + Math.sin(p.angle) * p.radius;
        ctx.fillStyle = "rgba(59,130,246,0.9)";
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      raf = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(raf);
  }, [visible, tile]);

  return (
    <canvas
      ref={canvasRef}
      width={tile}
      height={tile}
      className="absolute pointer-events-none mix-blend-screen"
      style={{ left: x * tile, top: y * tile }}
    />
  );
}
