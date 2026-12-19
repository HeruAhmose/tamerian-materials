const MAX_BACKING_WIDTH = 4096;
const MAX_BACKING_HEIGHT = 2160;
const MAX_BACKING_PIXELS = 8_294_400;

/** Keep the drawing space in CSS pixels, regardless of backing resolution. */
export function sizeViewportCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D
) {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);
  const scale = Math.min(
    window.devicePixelRatio || 1,
    MAX_BACKING_WIDTH / width,
    MAX_BACKING_HEIGHT / height,
    Math.sqrt(MAX_BACKING_PIXELS / (width * height))
  );
  const pixelWidth = Math.max(1, Math.floor(width * scale));
  const pixelHeight = Math.max(1, Math.floor(height * scale));
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  return { width, height };
}
