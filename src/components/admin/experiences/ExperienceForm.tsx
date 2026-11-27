import { useState, type SubmitEvent } from 'react';
import { experienceRowSchema, formatZodError, type ExperienceRow } from '@lib/cms/schemas';
import { Checkbox, Panel, TextField } from '../ui/Field';

export interface ExperienceDraft {
  id?: string;
  row: ExperienceRow;
}

interface ExperienceFormProps {
  draft: ExperienceDraft;
  saving: boolean;
  onSave: (draft: ExperienceDraft) => void;
  onCancel: () => void;
}

/** Formulario de una experiencia; valida y entrega la fila limpia al contenedor */
export function ExperienceForm({ draft, saving, onSave, onCancel }: ExperienceFormProps) {
  const [row, setRow] = useState(draft.row);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof ExperienceRow>(key: K, value: ExperienceRow[K]) => setRow((current) => ({ ...current, [key]: value }));

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = experienceRowSchema.safeParse(row);
    if (!parsed.success) return setError(formatZodError(parsed.error));
    setError(null);
    onSave({ id: draft.id, row: parsed.data });
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <Panel title={draft.id ? 'Edit experience' : 'New experience'}>
        <div className="adm-row">
          <TextField label="Company" value={row.company} onChange={(v) => set('company', v)} required />
          <TextField label="Role" value={row.role} onChange={(v) => set('role', v)} />
        </div>
        <div className="adm-row">
          <TextField label="Period" value={row.period} placeholder="Jan 2025 — Present" onChange={(v) => set('period', v)} />
          <TextField label="Location" value={row.location} onChange={(v) => set('location', v)} />
        </div>
        <Checkbox label="Visible on the site" checked={row.published} onChange={(v) => set('published', v)} />
        {error && (
          <p className="adm-alert adm-alert--error" role="alert">
            {error}
          </p>
        )}
        <div className="adm-media__actions">
          <button type="submit" className="adm-btn adm-btn--solid" disabled={saving}>
            {saving ? 'Saving…' : draft.id ? 'Save' : 'Create'}
          </button>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        </div>
      </Panel>
    </form>
  );
}
