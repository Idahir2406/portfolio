/** Grupos de campos reutilizables para las formas jsonb comunes */
import type { LinkInput, SectionCopyInput, StatInput } from '@lib/cms/schemas';
import { RepeatableList } from './RepeatableList';
import { Checkbox, TextField } from './Field';

interface LinkFieldsProps {
  value: LinkInput;
  onChange: (value: LinkInput) => void;
  hrefHint?: string;
}

export function LinkFields({ value, onChange, hrefHint }: LinkFieldsProps) {
  return (
    <div className="adm-row">
      <TextField label="Label" value={value.label} onChange={(label) => onChange({ ...value, label })} />
      <TextField label="URL" value={value.href} hint={hrefHint} onChange={(href) => onChange({ ...value, href })} />
      <div className="adm-field" style={{ justifyContent: 'end' }}>
        <Checkbox
          label="Opens in new tab"
          checked={value.external ?? false}
          onChange={(external) => onChange({ ...value, external: external || undefined })}
        />
      </div>
    </div>
  );
}

const emptyLink = (): LinkInput => ({ label: '', href: '' });

interface LinkListProps {
  label: string;
  items: readonly LinkInput[];
  onChange: (items: LinkInput[]) => void;
}

export function LinkList({ label, items, onChange }: LinkListProps) {
  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <RepeatableList
        items={items}
        onChange={onChange}
        create={emptyLink}
        addLabel="Add link"
        renderItem={(link, update) => <LinkFields value={link} onChange={update} />}
      />
    </div>
  );
}

interface StatListProps {
  label: string;
  items: readonly StatInput[];
  onChange: (items: StatInput[]) => void;
}

export function StatList({ label, items, onChange }: StatListProps) {
  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <RepeatableList
        items={items}
        onChange={onChange}
        create={() => ({ value: '', label: '' })}
        addLabel="Add metric"
        renderItem={(stat, update) => (
          <div className="adm-row">
            <TextField label="Value" value={stat.value} placeholder="3M+" onChange={(value) => update({ ...stat, value })} />
            <TextField label="Label" value={stat.label} onChange={(label) => update({ ...stat, label })} />
          </div>
        )}
      />
    </div>
  );
}

interface SectionCopyFieldsProps {
  value: SectionCopyInput;
  onChange: (value: SectionCopyInput) => void;
  withLead?: boolean;
}

export function SectionCopyFields({ value, onChange, withLead = true }: SectionCopyFieldsProps) {
  return (
    <div className="adm-stack">
      <div className="adm-row">
        <TextField label="Index" value={value.index} placeholder="01" onChange={(index) => onChange({ ...value, index })} />
        <TextField label="Eyebrow" value={value.eyebrow} onChange={(eyebrow) => onChange({ ...value, eyebrow })} />
      </div>
      <TextField
        label="Title"
        value={value.title}
        hint="Wrap words in *asterisks* for the muted italic emphasis."
        onChange={(title) => onChange({ ...value, title })}
      />
      {withLead && <TextField label="Lead (optional)" value={value.lead ?? ''} onChange={(lead) => onChange({ ...value, lead })} />}
    </div>
  );
}
