const ALLOWED_RASTER_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Validates an image file selected by the user.
 * Rejects SVG (potential XSS vector) and files exceeding the size limit.
 */
export function validateImageFile(file, maxBytes = MAX_IMAGE_BYTES) {
  if (!file || typeof file !== 'object') {
    return { valid: false, error: 'Please select a valid image file.' };
  }

  const mime = (file.type || '').toLowerCase();
  if (!ALLOWED_RASTER_MIME_TYPES.has(mime)) {
    return {
      valid: false,
      error: 'Unsupported format. Please upload PNG, JPG, WEBP, GIF, or AVIF.',
    };
  }

  if (typeof file.size !== 'number' || file.size <= 0) {
    return { valid: false, error: 'The selected file is empty.' };
  }

  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return { valid: false, error: `Image exceeds the ${limitMb} MB size limit.` };
  }

  return { valid: true, error: null };
}

/**
 * Sanitizes an image URL before rendering in <img src>.
 * Allows http(s), blob:, safe raster data:image/* URIs, and relative / paths.
 */
export function sanitizeImageUrl(url, fallback = '') {
  if (typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('/')) {
    // Disallow protocol-relative URLs like //evil.com
    return trimmed.startsWith('//') ? fallback : trimmed;
  }

  if (trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (trimmed.startsWith('data:')) {
    const isSafeRasterDataUri = /^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(
      trimmed
    );
    return isSafeRasterDataUri ? trimmed : fallback;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

/**
 * Validates numeric route identifiers from URL params.
 */
export function isValidRouteId(value) {
  if (value === null || value === undefined) return false;
  const str = String(value).trim();
  if (!/^\d+$/.test(str)) return false;
  const num = Number(str);
  return Number.isSafeInteger(num) && num > 0;
}

/**
 * Returns the appropriate local avatar path for a user's gender code.
 */
export function getAvatarForGender(gender) {
  switch (gender) {
    case 'F':
      return '/images/female-avatar.jpg';
    case 'O':
      return '/images/other-avatar.png';
    case 'M':
    default:
      return '/images/male-avatar.jpg';
  }
}
