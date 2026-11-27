import { useId, type ReactNode } from 'react';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  /** Recibe el id para enlazar el control con su <label> */
  children: (id: string) => ReactNode;
}

/** Envoltorio presentacional: label + control + ayuda/error */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  return (
    <div className="adm-field">
      <label className="adm-field__label" htmlFor={id}>
        {label}
      </label>
      {children(id)}
      {error ? <span className="adm-field__error">{error}</span> : hint ? <span className="adm-field__hint">{hint}</span> : null}
    </div>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string | null;
  placeholder?: string;
  type?: 'text' | 'email' | 'url';
  required?: boolean;
}

export function TextField({ label, value, onChange, hint, error, placeholder, type = 'text', required }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => (
        <input
          id={id}
          className="adm-input"
          type={type}
          value={value}
          placeholder={placeholder}
          required={required}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  rows?: number;
}

export function TextAreaField({ label, value, onChange, hint, rows = 4 }: TextAreaFieldProps) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <textarea id={id} className="adm-textarea" rows={rows} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  );
}

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  return (
    <label className="adm-check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}

export function SelectField<T extends string>({ label, value, options, onChange }: SelectFieldProps<T>) {
  return (
    <Field label={label}>
      {(id) => (
        <select
          id={id}
          className="adm-select"
          value={value}
          onChange={(event) => {
            const next = options.find((option) => option === event.target.value);
            if (next) onChange(next);
          }}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

interface PanelProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function Panel({ title, description, children }: PanelProps) {
  return (
    <section className="adm-panel">
      <div className="adm-panel__head">
        <h2 className="adm-panel__title">{title}</h2>
        {description && <span className="adm-field__hint">{description}</span>}
      </div>
      {children}
    </section>
  );
}
