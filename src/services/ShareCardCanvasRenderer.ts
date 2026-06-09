// Kích thước cố định của ảnh output (không phụ thuộc thiết bị)
const CARD_W = 500;
const CARD_H = 760;
// Bảng màu khớp chính xác với designSystem.ts
const C = {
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

// Tham số đầu vào để vẽ ShareCard
export interface ShareCardCanvasData {
  userName: string;
  userAvatar: string;
  examName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  date: string;
  timeString?: string;
  qrCodeUrl?: string;
  varsLogoUrl: string;
  watermarkUrl: string;
  passedLabel: string;
  failedLabel: string;
  achievementLabel: string;
  issueDateLabel: string;
  correctLabel: string;
  timeLabel: string;
  resultLabel: string;
  qrTitleLine1: string;
  qrTitleLine2: string;
}

// Tải ảnh từ URL thành HTMLImageElement (không bị chặn CORS)
const loadImageSafe = (src: string): Promise<HTMLImageElement | null> =>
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
const roundRect = (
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
const drawRosette = (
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
const measureWrappedLines = (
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

// Cắt ngắn text nếu quá rộng trên canvas
const truncateText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string => {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && ctx.measureText(truncated + "...").width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated + "...";
};

// Vẽ chữ wrapped căn giữa
const drawWrappedText = (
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
const drawCircleAvatar = (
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

// Hàm chính render ảnh giống hệt ShareCard.tsx
export const renderShareCard = async (data: ShareCardCanvasData): Promise<string> => {
  const {
    userName,
    userAvatar,
    examName,
    score,
    totalQuestions,
    percentage,
    date,
    timeString = "00:00",
    qrCodeUrl,
    varsLogoUrl,
    watermarkUrl,
    passedLabel,
    failedLabel,
    achievementLabel,
    issueDateLabel,
    correctLabel,
    timeLabel,
    resultLabel,
    qrTitleLine1,
    qrTitleLine2,
  } = data;

  const isPassed = percentage >= 70;
  const BG = isPassed ? C.passedBg : C.failedBg;
  const SCORE_COLOR = isPassed ? C.mint : C.failedPrimary;
  const ACCENT_DECOR_1 = isPassed ? C.secondary : C.failedPrimary;
  const ACCENT_DECOR_2 = isPassed ? C.mint : C.failedSecondary;
  const BADGE_BG = isPassed ? C.mintLight : C.failedLight;

  // Tải tất cả ảnh trước khi bắt đầu vẽ
  const [avatarImg, logoImg, watermarkImg, qrImg] = await Promise.all([
    loadImageSafe(userAvatar),
    loadImageSafe(varsLogoUrl),
    loadImageSafe(watermarkUrl),
    qrCodeUrl ? loadImageSafe(qrCodeUrl) : Promise.resolve(null),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;

  const FONT = "-apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif";

  // ── 1. Nền chính ───────────────────────────────────────────────────
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // ── 2. Hào quang trang trí top-right & bottom-left ────────────────
  const grad1 = ctx.createRadialGradient(420, 80, 0, 420, 80, 240);
  grad1.addColorStop(0, `${ACCENT_DECOR_1}45`);
  grad1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad1;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const grad2 = ctx.createRadialGradient(80, 680, 0, 80, 680, 240);
  grad2.addColorStop(0, `${ACCENT_DECOR_2}45`);
  grad2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // ── 3. Logo VARS Header ───────────────────────────────────────────
  if (logoImg) {
    const logoH = 56; // h-14
    const logoW = (logoImg.width / logoImg.height) * logoH;
    ctx.drawImage(logoImg, (CARD_W - logoW) / 2, 16, logoW, logoH);
  }

  // ── 4. Tọa độ của White Content Card ──────────────────────────────
  const CARD_X = 24; // px-6
  const CARD_Y = 88; // 16 (pt-4) + 56 (h-14) + 16 (mb-4)
  const CARD_INNER_W = CARD_W - 48; // 500 - 24*2 = 452px
  const CARD_INNER_H = 536; // Cân chỉnh chiều cao Glassmorphism card

  ctx.save();
  roundRect(ctx, CARD_X, CARD_Y, CARD_INNER_W, CARD_INNER_H, 32); // rounded-[32px]
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)"; // bg-white/80
  ctx.shadowColor = "rgba(32, 34, 68, 0.12)"; // shadow-[0_32px_64px_-16px_rgba(32,34,68,0.12)]
  ctx.shadowBlur = 64;
  ctx.shadowOffsetY = 32;
  ctx.fill();
  ctx.restore();

  // ── 5. Tính toán các Flex items bên trong White Card (flex flex-col items-center justify-between) ──
  const CONTENT_START_Y = CARD_Y + 8; // py-2 -> 8px padding top
  const CONTENT_END_Y = CARD_Y + CARD_INNER_H - 8; // 8px padding bottom
  const CONTENT_LIMIT_H = CONTENT_END_Y - CONTENT_START_Y;

  // Tính chiều cao cụ thể của từng flex item
  const AV_OUTER_R = 52; // width: 104px -> R = 52
  const AV_INNER_R = 48; // border 5px -> R = 48
  const AV_DIAM = 104;

  ctx.font = `900 22px ${FONT}`;
  const nameLines = measureWrappedLines(ctx, userName, 380);
  const NAME_LINE_H = 28;
  const NAME_H = nameLines.length * NAME_LINE_H;

  const ITEM1_H = 8 + AV_DIAM + 4 + NAME_H + 22; // mt-2 + avatar + spacing + name + level gap
  const ITEM2_H = 110; // Watermark w-[110px] h-[110px]
  ctx.font = `900 20px ${FONT}`;
  const examLines = measureWrappedLines(ctx, examName, 340);
  const EXAM_LINE_H = 26;
  const EXAM_H = examLines.length * EXAM_LINE_H;
  const ITEM3_H = 12 + 4 + EXAM_H + 16; // achievement + spacing + exam name + mb-4

  const ITEM4_H = 60 + 4; // score bar + mb-1

  // Tính khoảng cách Gap theo flex justify-between (3 gaps giữa 4 items)
  const remainingSpace = CONTENT_LIMIT_H - (ITEM1_H + ITEM2_H + ITEM3_H + ITEM4_H);
  const gap = Math.max(10, remainingSpace / 3);

  // ── 6. Vẽ các Flex items theo tọa độ Y động ────────────────────────
  let curY = CONTENT_START_Y;

  // ITEM 1: Avatar + Tên + Level
  const AV_CY = curY + 8 + AV_OUTER_R;
  drawCircleAvatar(ctx, avatarImg, CARD_W / 2, AV_CY, AV_OUTER_R, AV_INNER_R, 5);

  // Tên + Verified badge
  ctx.font = `900 22px ${FONT}`;
  ctx.fillStyle = C.primary;
  ctx.textBaseline = "middle";
  
  const startNameY = AV_CY + AV_OUTER_R + 18;
  const BADGE_D = 20;

  nameLines.forEach((line, i) => {
    const lineY = startNameY + i * NAME_LINE_H + NAME_LINE_H / 2;
    ctx.textAlign = "center";
    ctx.fillText(line, CARD_W / 2, lineY);

    // Chỉ vẽ verified badge ở cuối dòng cuối cùng
    if (i === nameLines.length - 1) {
      const lastLineW = ctx.measureText(line).width;
      const badgeCX = CARD_W / 2 + lastLineW / 2 + 10 + BADGE_D / 2;
      const badgeCY = lineY;

      drawRosette(ctx, badgeCX, badgeCY, 10);
    }
  });

  // Level (đặt Y tương đối theo chiều cao khối tên để không đè nhau)
  ctx.font = `600 11px ${FONT}`;
  ctx.fillStyle = C.secondary;
  ctx.globalAlpha = 0.8;
  ctx.textAlign = "center";
  ctx.fillText("LEVEL: BRONZE", CARD_W / 2, startNameY + NAME_H + 10);
  ctx.globalAlpha = 1;

  curY += ITEM1_H + gap;

  // ITEM 2: Watermark (nền chim Q-Broker)
  if (watermarkImg) {
    const wmX = (CARD_W - 110) / 2;
    ctx.save();
    ctx.globalAlpha = 0.08; // opacity-[0.08]
    ctx.drawImage(watermarkImg, wmX, curY + (ITEM2_H - 110) / 2, 110, 110);
    ctx.restore();
  }

  curY += ITEM2_H + gap;

  // ITEM 3: Thành tích + Tên bài thi
  ctx.font = `800 10px ${FONT}`;
  ctx.fillStyle = C.secondary;
  ctx.globalAlpha = 0.4; // opacity-40
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(achievementLabel.toUpperCase(), CARD_W / 2, curY + 12);
  ctx.globalAlpha = 1;

  ctx.font = `900 20px ${FONT}`; // text-[20px] font-black
  ctx.fillStyle = C.primary;
  drawWrappedText(ctx, examLines, CARD_W / 2, curY + 12 + 4 + EXAM_LINE_H, EXAM_LINE_H);

  curY += ITEM3_H + gap;

  // ITEM 4: Score Bar (bg-white/40 mb-1 py-3 rounded-2xl z-10)
  const BAR_X = CARD_X + 24; // px-6 từ lề Glassmorphism card
  const BAR_W = CARD_INNER_W - 48; // 452 - 48 = 404px
  const BAR_Y = curY;
  const BAR_H = 60;

  // Hộp nền Score Bar
  ctx.save();
  roundRect(ctx, BAR_X, BAR_Y, BAR_W, BAR_H, 16); // rounded-2xl
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)"; // bg-white/40
  ctx.fill();
  ctx.restore();

  const COL_W = BAR_W / 3;

  // Helper vẽ 1 cột stat khớp hệt HTML
  const drawStat = (label: string, value: string, colCX: number, isLast = false) => {
    ctx.font = `900 10px ${FONT}`; // text-[10px] font-black
    ctx.fillStyle = C.muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(label.toUpperCase(), colCX, BAR_Y + 20); // py-3 padding top

    if (!isLast) {
      ctx.font = `900 20px ${FONT}`; // text-xl font-black
      ctx.fillStyle = SCORE_COLOR;
      ctx.textAlign = "center";
      ctx.fillText(value, colCX, BAR_Y + 46);
    } else {
      // Badge trạng thái
      const BADGE_W = 85; // min-w-[85px]
      const BADGE_H = 28; // h-[28px]
      const bx = colCX - BADGE_W / 2;
      const by = BAR_Y + 24;
      ctx.save();
      roundRect(ctx, bx, by, BADGE_W, BADGE_H, 8); // rounded-lg
      ctx.fillStyle = BADGE_BG;
      ctx.shadowColor = "rgba(0, 0, 0, 0.04)";
      ctx.shadowBlur = 4;
      ctx.fill();
      ctx.restore();

      ctx.font = `900 11px ${FONT}`; // text-[11px] font-black
      ctx.fillStyle = isPassed ? "#34C759" : C.textError;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        isPassed ? passedLabel.toUpperCase() : failedLabel.toUpperCase(),
        colCX,
        by + BADGE_H / 2,
      );
      ctx.textBaseline = "alphabetic";
    }
  };

  const scoreStr = `${score.toString().padStart(2, "0")}/${totalQuestions.toString().padStart(2, "0")}`;
  drawStat(correctLabel, scoreStr, BAR_X + COL_W * 0.5);
  drawStat(timeLabel, timeString, BAR_X + COL_W * 1.5);
  drawStat(resultLabel, "", BAR_X + COL_W * 2.5, true);

  // ── 7. Footer ─────────────────────────────────────────────────────
  const FOOTER_Y = CARD_Y + CARD_INNER_H + 8; // mt-2
  const BOX_H = 96; // Py-2.5 (20px) + 76px QR height = 96px

  // Hộp ngày cấp (Date box)
  const DATE_BOX_W = 120; // min-w-[100px] + border
  const dateBoxY = FOOTER_Y + (BOX_H - 52) / 2;
  ctx.save();
  roundRect(ctx, CARD_X, dateBoxY, DATE_BOX_W, 52, 12); // rounded-xl
  ctx.fillStyle = C.white;
  ctx.shadowColor = "rgba(0, 0, 0, 0.04)";
  ctx.shadowBlur = 8;
  ctx.fill();
  ctx.restore();

  ctx.font = `700 10px ${FONT}`; // font-bold text-[10px]
  ctx.fillStyle = C.muted;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(issueDateLabel.toUpperCase(), CARD_X + DATE_BOX_W / 2, dateBoxY + 20);

  ctx.font = `900 14px ${FONT}`; // font-black text-[14px]
  ctx.fillStyle = C.primary;
  ctx.fillText(date, CARD_X + DATE_BOX_W / 2, dateBoxY + 40);

  // Hộp QR code (Foot QR Info)
  const QR_BOX_GAP = 12;
  const QR_BOX_X = CARD_X + DATE_BOX_W + QR_BOX_GAP;
  const QR_BOX_W = CARD_INNER_W - DATE_BOX_W - QR_BOX_GAP;

  ctx.save();
  roundRect(ctx, QR_BOX_X, FOOTER_Y, QR_BOX_W, BOX_H, 16); // rounded-2xl
  ctx.fillStyle = C.white;
  ctx.shadowColor = "rgba(0, 0, 0, 0.04)";
  ctx.shadowBlur = 8;
  ctx.fill();
  ctx.restore();

  const QR_SIZE = 76; // w-[76px] h-[76px]
  const QR_IMG_X = QR_BOX_X + QR_BOX_W - QR_SIZE - 16; // px-4 padding
  const QR_IMG_Y = FOOTER_Y + 10; // py-2.5

  if (qrImg) {
    ctx.save();
    // Khung viền trắng bọc QR
    roundRect(ctx, QR_IMG_X - 6, QR_IMG_Y - 6, QR_SIZE + 12, QR_SIZE + 12, 6);
    ctx.fillStyle = C.white;
    ctx.shadowColor = "rgba(0,0,0,0.05)";
    ctx.shadowBlur = 4;
    ctx.fill();
    ctx.drawImage(qrImg, QR_IMG_X, QR_IMG_Y, QR_SIZE, QR_SIZE);
    ctx.restore();
  }

  // Text bên trái QR
  const TEXT_RIGHT = QR_IMG_X - 16; // mr-4
  const TEXT_CX = (QR_BOX_X + TEXT_RIGHT) / 2;

  ctx.font = `900 15px ${FONT}`; // font-black text-[15px]
  ctx.fillStyle = C.blue; // #185bc5
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Q-Broker", TEXT_CX, FOOTER_Y + 34);

  ctx.font = `700 11px ${FONT}`; // font-bold text-[11px]
  ctx.fillStyle = "#111111";
  ctx.globalAlpha = 0.9;
  ctx.fillText(qrTitleLine1, TEXT_CX, FOOTER_Y + 54);
  ctx.fillText(qrTitleLine2, TEXT_CX, FOOTER_Y + 70);
  ctx.globalAlpha = 1;

  return canvas.toDataURL("image/png");
};
