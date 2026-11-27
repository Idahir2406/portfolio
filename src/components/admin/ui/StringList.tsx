import { RepeatableList } from './RepeatableList';

interface StringListProps {
  label: string;
  items: readonly string[];
  onChange: (items: string[]) => void;
  addLabel?: string;
  multiline?: boolean;
  hint?: string;
}

/** Lista ordenable de textos (highlights, párrafos, focus...) */
export function StringList({ label, items, onChange, addLabel = 'Add', multiline = false, hint }: StringListProps) {
  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <RepeatableList
        compact
        items={items}
        onChange={onChange}
        create={() => ''}
        addLabel={addLabel}
        renderItem={(value, update, index) =>
          multiline ? (
            <textarea
              className="adm-textarea"
              aria-label={`${label} ${index + 1}`}
              rows={3}
              value={value}
              onChange={(event) => update(event.target.value)}
            />
          ) : (
            <input
              className="adm-input"
              aria-label={`${label} ${index + 1}`}
              value={value}
              onChange={(event) => update(event.target.value)}
            />
          )
        }
      />
      {hint && <span className="adm-field__hint">{hint}</span>}
    </div>
  );
}
