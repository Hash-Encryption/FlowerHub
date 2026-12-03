import imageCompression from 'browser-image-compression';

/**
 * Compress an uploaded image in the browser to WebP (max 1200px, ~0.8 quality).
 */
export async function compressToWebP(file) {
  const compressed = await imageCompression(file, {
    maxWidthOrHeight: 1200,
    initialQuality: 0.8,
    useWebWorker: true,
    fileType: 'image/webp',
  });
  return compressed;
}
