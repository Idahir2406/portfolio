import { useId, useState, type ChangeEvent } from 'react';
import type { MediaRef } from '@lib/cms/schemas';
import { IMAGE_ACCEPT, previewUrl, readImageSize, uploadMedia } from '@lib/admin/media';
import { TextField } from './Field';

interface MediaFieldProps {
  label: string;
  value: MediaRef | null;
  onChange: (value: MediaRef | null) => void;
  /** Carpeta del bucket, p. ej. `projects/wiauto` */
  folder: string;
  /** Bloquea la subida hasta que haya carpeta válida (p. ej. sin slug aún) */
  disabledReason?: string;
}

/**
 * Subida de imagen con preview, dimensiones leídas en el cliente y alt obligatorio.
 * El objeto antiguo NO se borra aquí: lo borra el editor tras guardar con éxito
 * (si se borrara ya y luego no se guarda, la fila apuntaría a un archivo inexistente).
 */
export function MediaField({ label, value, onChange, folder, disabledReason }: MediaFieldProps) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const size = await readImageSize(file);
      const path = await uploadMedia(file, folder);
      onChange({ path, alt: value?.alt ?? '', ...size });
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <div className="adm-media">
        <div className="adm-media__preview">
          {value ? <img src={previewUrl(value.path)} alt="" /> : <span>No image</span>}
        </div>
        <div className="adm-media__body">
          <div className="adm-media__actions">
            <label
              htmlFor={inputId}
              className="adm-btn adm-btn--sm"
              aria-disabled={busy || Boolean(disabledReason)}
              style={busy || disabledReason ? { opacity: 0.45, pointerEvents: 'none' } : undefined}
            >
              {busy ? 'Uploading…' : value ? 'Replace' : 'Upload'}
            </label>
            <input
              id={inputId}
              className="sr-only"
              type="file"
              accept={IMAGE_ACCEPT}
              disabled={busy || Boolean(disabledReason)}
              onChange={onFile}
            />
            {value && (
              <button type="button" className="adm-btn adm-btn--sm adm-btn--ghost" onClick={() => onChange(null)} disabled={busy}>
                Remove
              </button>
            )}
          </div>
          {value && (
            <>
              <TextField
                label="Alt text (required)"
                value={value.alt}
                error={value.alt.trim() ? null : 'Describe the image for screen readers.'}
                onChange={(alt) => onChange({ ...value, alt })}
              />
              <span className="adm-field__hint">
                {value.width} × {value.height}px · {value.path}
              </span>
            </>
          )}
          {disabledReason && <span className="adm-field__hint">{disabledReason}</span>}
          {error && <span className="adm-field__error">{error}</span>}
        </div>
      </div>
    </div>
  );
}
