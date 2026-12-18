import React, { useState, useEffect } from 'react';

export default function NammaWardLogo({ height = 48 }) {
  const [cleanSrc, setCleanSrc] = useState(null);

  useEffect(() => {
    const img = new Image();
    img.src = '/images/logo.png';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const { data, width, height: h } = imgData;

        // Sample top-left corner pixel as the background color to strip
        const bgR = data[0], bgG = data[1], bgB = data[2];

        let minX = width, minY = h, maxX = 0, maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;
            const r = data[idx], g = data[idx + 1], b = data[idx + 2];

            // Color distance from corner background
            const dist = Math.sqrt(
              (r - bgR) * (r - bgR) +
              (g - bgG) * (g - bgG) +
              (b - bgB) * (b - bgB)
            );

            if (dist < 48) {
              // Make matching background transparent
              data[idx + 3] = 0;
            } else {
              // Smooth edge anti-aliasing
              if (dist < 75) {
                data[idx + 3] = Math.round(((dist - 48) / 27) * 255);
              }
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (maxX > minX && maxY > minY) {
          const pad = 6;
          const sx = Math.max(0, minX - pad);
          const sy = Math.max(0, minY - pad);
          const sw = Math.min(width - sx, maxX - minX + pad * 2);
          const sh = Math.min(h - sy, maxY - minY + pad * 2);

          const out = document.createElement('canvas');
          out.width = sw;
          out.height = sh;
          out.getContext('2d').drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
          setCleanSrc(out.toDataURL('image/png'));
        } else {
          setCleanSrc(canvas.toDataURL('image/png'));
        }
      } catch {
        setCleanSrc('/images/logo.png');
      }
    };
  }, []);

  if (!cleanSrc) return <div style={{ height }} className="w-32 shrink-0" />;

  return (
    <img
      src={cleanSrc}
      alt="Namma Ward"
      style={{ height }}
      className="w-auto object-contain shrink-0 select-none"
    />
  );
}
