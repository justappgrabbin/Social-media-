export async function compressImageFileToBase64(
  file: File,
  maxDimensionPx = 640,
  maxChars = 240_000
): Promise<string> {
  const bitmap = await loadFileAsImage(file);
  const srcW = bitmap.naturalWidth || bitmap.width || 1;
  const srcH = bitmap.naturalHeight || bitmap.height || 1;
  const maxDim = Math.max(srcW, srcH);
  const scale = maxDim > maxDimensionPx ? maxDimensionPx / maxDim : 1;
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);

  const qualities = [0.85, 0.74, 0.62, 0.5, 0.38];
  for (const q of qualities) {
    const dataUrl = canvas.toDataURL("image/jpeg", q);
    const commaIdx = dataUrl.indexOf(",");
    const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    if (base64.length <= maxChars) {
      return base64;
    }
  }

  // Final pass shrinking dimensions by 65%
  const smallerCanvas = document.createElement("canvas");
  smallerCanvas.width = Math.max(1, Math.round(targetW * 0.65));
  smallerCanvas.height = Math.max(1, Math.round(targetH * 0.65));
  const sCtx = smallerCanvas.getContext("2d");
  if (!sCtx) throw new Error("Canvas 2D context unavailable.");
  sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
  const dataUrl = smallerCanvas.toDataURL("image/jpeg", 0.5);
  const commaIdx = dataUrl.indexOf(",");
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  if (base64.length > maxChars) {
    throw new Error("Image too large after compression. Choose a smaller image.");
  }
  return base64;
}

function loadFileAsImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image file."));
    };
    img.src = url;
  });
}

export function decodeMediaSrc(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  return `data:image/jpeg;base64,${trimmed}`;
}
