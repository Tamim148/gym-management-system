'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import { Eraser } from 'lucide-react';

// The pad is exported as a PNG, so its ink colours are fixed rather than themed.
const PAD = '#000000';
const INK = '#fafafa';

/** Finger/mouse signature canvas. Reports a PNG data URL after each stroke, or '' when cleared. */
export function SignaturePad({ signed, onChange }: { signed: boolean; onChange: (dataUrl: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);

  const ctx = () => canvasRef.current?.getContext('2d') ?? null;

  const wipe = () => {
    const c = canvasRef.current;
    const g = ctx();
    if (!c || !g) return;
    g.fillStyle = PAD;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = INK;
    g.lineWidth = 2.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
  };

  useEffect(wipe, []);

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height };
  };

  const start = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = ctx();
    if (!g) return;
    canvasRef.current!.setPointerCapture(e.pointerId);
    drawing.current = true;
    const { x, y } = point(e);
    g.beginPath();
    g.moveTo(x, y);
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = ctx();
    if (!drawing.current || !g) return;
    const { x, y } = point(e);
    g.lineTo(x, y);
    g.stroke();
  };

  const end = () => {
    if (!drawing.current || !canvasRef.current) return;
    drawing.current = false;
    onChange(canvasRef.current.toDataURL('image/png'));
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span id="sig-label" className="va-label mb-0">Waiver signature *</span>
        <button
          type="button"
          onClick={() => {
            wipe();
            onChange('');
          }}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-steel px-3 text-xs font-semibold text-chrome hover:text-chalk"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={620}
        height={180}
        aria-labelledby="sig-label"
        role="img"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="h-44 w-full cursor-crosshair touch-none rounded-xl border border-chrome/40"
      />
      <p className="mt-1.5 text-xs text-chrome">{signed ? 'Signature captured.' : 'Sign inside the box with your finger or mouse.'}</p>
    </div>
  );
}
