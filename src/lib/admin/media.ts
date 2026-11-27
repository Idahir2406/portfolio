/**
 * Subidas al bucket `media` desde el navegador. RLS en storage.objects
 * solo permite insert/delete a admins, así que no hay endpoint intermedio
 * (y se evita el límite de ~4.5 MB de body de las funciones de Vercel).
 */
import { getBrowserSupabase } from '@lib/supabase/browser';
import { MEDIA_BUCKET } from '@lib/supabase/config';
import { isStoragePath, mediaPublicUrl } from '@lib/supabase/storage';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml';
export const PDF_ACCEPT = 'application/pdf';

/** Tamaño por defecto si la imagen no declara dimensiones (p. ej. SVG sin width/height) */
const FALLBACK_SIZE = { width: 1600, height: 1000 } as const;

export interface ImageSize {
  width: number;
  height: number;
}

function extensionOf(file: File): string {
  const fromName = file.name.split('.').pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  return file.type.split('/').pop()?.replace('svg+xml', 'svg') ?? 'bin';
}

export function readImageSize(file: File): Promise<ImageSize> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size =
        img.naturalWidth > 0 && img.naturalHeight > 0
          ? { width: img.naturalWidth, height: img.naturalHeight }
          : { ...FALLBACK_SIZE };
      URL.revokeObjectURL(url);
      resolve(size);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read the image. Is it a valid image file?'));
    };
    img.src = url;
  });
}

/** Sube un archivo a `<folder>/<uuid>.<ext>` y devuelve la ruta del objeto */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('File is larger than 10 MB.');
  const path = `${folder.replace(/\/+$/, '')}/${crypto.randomUUID()}.${extensionOf(file)}`;
  const { error } = await getBrowserSupabase()
    .storage.from(MEDIA_BUCKET)
    .upload(path, file, { contentType: file.type || undefined, cacheControl: '31536000', upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

/** Borra objetos del bucket. Nunca lanza: un huérfano no debe romper un guardado ya hecho. */
export async function removeMedia(paths: readonly string[]): Promise<void> {
  const targets = paths.filter(isStoragePath);
  if (targets.length === 0) return;
  const { error } = await getBrowserSupabase().storage.from(MEDIA_BUCKET).remove(targets);
  if (error) console.warn('[media] Could not delete old objects', targets, error.message);
}

/** Rutas que estaban guardadas y ya no se referencian → se borran tras guardar */
export function replacedPaths(before: readonly (string | null | undefined)[], after: readonly (string | null | undefined)[]): string[] {
  const keep = new Set(after.filter((p): p is string => Boolean(p)));
  return before.filter((p): p is string => Boolean(p) && !keep.has(p as string));
}

export function previewUrl(path: string): string {
  return mediaPublicUrl(getBrowserSupabase(), path);
}
