// Employee photo framed exactly as on the ID card, using the position saved there.
import React, { useState } from 'react';
import { NO_CROP, type Crop } from './documents';

const RATIO = 640 / 550; // height / width of the photo frame on the card

export default function Photo({ src, crop, width }: { src: string; crop?: Crop | null; width: number }) {
  const [size, setSize] = useState<{ src: string; w: number; h: number } | null>(null);
  const { zoom, x, y } = crop || NO_CROP;
  const height = width * RATIO;
  const ready = size?.src === src ? size : null;
  const scale = ready ? Math.max(width / ready.w, height / ready.h) * zoom : 0;
  return (
    <span style={{ width, height }} className="relative block shrink-0 overflow-hidden rounded-lg bg-cream border border-maroon/40">
      <img src={src} alt="" onLoad={e => setSize({ src, w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
        style={ready ? { width: ready.w * scale, height: ready.h * scale, left: -(ready.w * scale - width) * x / 100, top: -(ready.h * scale - height) * y / 100 } : { opacity: 0 }}
        className="absolute max-w-none" />
    </span>
  );
}
