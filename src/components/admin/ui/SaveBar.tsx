import type { SaveStatus } from '../hooks/useSaveStatus';

interface StatusMessageProps {
  status: SaveStatus;
}

export function StatusMessage({ status }: StatusMessageProps) {
  if (status.kind === 'idle' || status.kind === 'saving') return null;
  return (
    <p className={`adm-alert adm-alert--${status.kind}`} role={status.kind === 'error' ? 'alert' : 'status'}>
      {status.message}
    </p>
  );
}

interface SaveBarProps {
  status: SaveStatus;
  label?: string;
  disabled?: boolean;
}

/** Barra inferior fija con el botón de guardar y el feedback */
export function SaveBar({ status, label = 'Save changes', disabled }: SaveBarProps) {
  const saving = status.kind === 'saving';
  return (
    <div className="adm-savebar">
      <div className="adm-savebar__status" aria-live="polite">
        <StatusMessage status={status} />
      </div>
      <button type="submit" className="adm-btn adm-btn--solid" disabled={saving || disabled}>
        {saving ? 'Saving…' : label}
      </button>
    </div>
  );
}
