/**
 * Compresses large raster images client-side using createImageBitmap + canvas
 * before upload while preserving aspect ratio and returning a standard File.
 */
export async function compressImageFile(
  file,
  { maxDimension = 1600, quality = 0.85, skipBelowBytes = 400 * 1024 } = {}
) {
  if (!file || typeof file !== 'object') return file;
  if (file.size <= skipBelowBytes) return file;
  if (file.type === 'image/gif') return file; // Preserve animated GIFs
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    // Skip re-encoding if dimensions didn't shrink and file is already moderate
    if (scale === 1 && file.size <= 1024 * 1024) {
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

    const outputType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, outputType, quality)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const ext = outputType === 'image/webp' ? '.webp' : '.jpg';
    const baseName = (file.name || 'outfit').replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}${ext}`, {
      type: outputType,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    bitmap?.close?.();
  }
}
