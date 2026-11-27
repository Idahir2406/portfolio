import { useId, useState, type ChangeEvent } from 'react';
import type { LinkInput } from '@lib/cms/schemas';
import { PDF_ACCEPT, previewUrl, uploadMedia } from '@lib/admin/media';
import { isStoragePath } from '@lib/supabase/storage';
import { Checkbox, TextField } from './Field';

interface ResumeFieldProps {
  value: LinkInput | null;
  onChange: (value: LinkInput | null) => void;
  folder: string;
}

/** CV: o se sube un PDF al bucket (se guarda la ruta) o se pega una URL */
export function ResumeField({ value, onChange, folder }: ResumeFieldProps) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf') return setError('Upload a PDF file.');
    setBusy(true);
    setError(null);
    try {
      const path = await uploadMedia(file, folder);
      onChange({ label: value?.label || 'Résumé', href: path, external: true });
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  if (!value) {
    return (
      <Checkbox label="Show a résumé link" checked={false} onChange={() => onChange({ label: 'Résumé', href: '', external: true })} />
    );
  }

  const stored = isStoragePath(value.href);

  return (
    <div className="adm-stack">
      <Checkbox label="Show a résumé link" checked onChange={() => onChange(null)} />
      <div className="adm-row">
        <TextField label="Label" value={value.label} onChange={(label) => onChange({ ...value, label })} />
        <TextField
          label="URL or uploaded file"
          value={value.href}
          hint={stored ? 'Stored in Supabase Storage.' : 'Absolute URL or site path, or upload a PDF.'}
          onChange={(href) => onChange({ ...value, href })}
        />
      </div>
      <div className="adm-media__actions">
        <label htmlFor={inputId} className="adm-btn adm-btn--sm" style={busy ? { opacity: 0.45, pointerEvents: 'none' } : undefined}>
          {busy ? 'Uploading…' : 'Upload PDF'}
        </label>
        <input id={inputId} className="sr-only" type="file" accept={PDF_ACCEPT} disabled={busy} onChange={onFile} />
        {stored && (
          <a className="adm-btn adm-btn--sm adm-btn--ghost" href={previewUrl(value.href)} target="_blank" rel="noopener noreferrer">
            Open PDF ↗
          </a>
        )}
      </div>
      {error && <span className="adm-field__error">{error}</span>}
    </div>
  );
}
