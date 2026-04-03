// ── GameCanvas — full-screen canvas element ──

import { useEffect, useRef } from 'react';

interface GameCanvasProps {
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

export function GameCanvas({ onCanvasReady }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      onCanvasReady(canvasRef.current);
    }
  }, [onCanvasReady]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ display: 'block' }}
    />
  );
}
