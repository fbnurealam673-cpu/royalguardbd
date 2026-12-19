import path from 'path';
// old uploads (VPS disk) are still served from here as a fallback
export const uploadDir = () => path.resolve(process.env.UPLOAD_DIR || './uploads');
export const MIME = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm',
};
