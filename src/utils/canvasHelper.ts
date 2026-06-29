

// Bảng màu khớp chính xác với designSystem.ts
export const C = {
  primary: "#202244", // Deep Navy (Title, Primary Text)
  secondary: "#4A708B", // Steel Blue (Caption, Secondary)
  accent: "#C8D9E6", // Sky Blue (Icon BG, Border)
  mint: "#00D68F", // Mint green for success indicators
  mintLight: "#E2F9F0", // Light mint bg for "passed" badge
  failedPrimary: "#EF4444",
  failedSecondary: "#F87171",
  failedLight: "#FFF1F0",
  passedBg: "#EEF5FA",
  failedBg: "#FFF1F0",
  muted: "#94A3B8",
  white: "#FFFFFF",
  blue: "#185bc5",
  textError: "#EF4444",
  qrText: "#111111",
};

// Tải ảnh từ URL thành HTMLImageElement (không bị chặn CORS)
export const loadImageSafe = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      // Fallback: tải dưới dạng blob để tránh CORS
      fetch(src)
        .then((r) => r.blob())
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          const img2 = new Image();
          img2.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img2);
          };
          img2.onerror = () => resolve(null);
          img2.src = url;
        })
        .catch(() => resolve(null));
    };
    img.src = src;
  });

// Vẽ hình chữ nhật bo góc tương thích mọi WebView
export const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
};

// Vẽ hình sao lượn sóng (rosette) đặc trưng của Verified Badge
export const drawRosette = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  points = 12,
  depth = 1.8,
) => {
  ctx.beginPath();
  const angleStep = (Math.PI * 2) / (points * 2);
  for (let i = 0; i < points * 2; i++) {
    const angle = i * angleStep;
    const currR = r + (i % 2 === 0 ? depth : -depth);
    const x = cx + Math.cos(angle) * currR;
    const y = cy + Math.sin(angle) * currR;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
  ctx.strokeStyle = C.mint;
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();

  // Vẽ vector checkmark màu mint sắc nét chính xác ở giữa badge
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, cy - 0.5);
  ctx.lineTo(cx - 1.5, cy + 2.5);
  ctx.lineTo(cx + 4.5, cy - 4.0);
  ctx.strokeStyle = C.mint;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
};

// Đo dòng chữ wrap text theo chiều rộng tối đa
export const measureWrappedLines = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] => {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
};

// Vẽ chữ wrapped căn giữa
export const drawWrappedText = (
  ctx: CanvasRenderingContext2D,
  lines: string[],
  cx: number,
  startY: number,
  lineHeight: number,
): number => {
  ctx.textAlign = "center";
  lines.forEach((line, i) => {
    ctx.fillText(line, cx, startY + i * lineHeight);
  });
  return startY + lines.length * lineHeight;
};

// Vẽ avatar tròn viền mint giống ShareCard.tsx
export const drawCircleAvatar = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  borderW: number,
) => {
  // Nền viền mint ngoài cùng
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = C.mint;
  ctx.fill();

  // Viền trắng ở giữa
  ctx.beginPath();
  ctx.arc(cx, cy, innerR + borderW, 0, Math.PI * 2);
  ctx.fillStyle = C.white;
  ctx.fill();

  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, cx - innerR, cy - innerR, innerR * 2, innerR * 2);
    ctx.restore();
  } else {
    // Silhouette fallback
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = C.accent;
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = C.secondary;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy + 22, 20, 14, 0, Math.PI, 0);
    ctx.fill();
  }
};
