import { useState } from 'react';
import type { ExperienceRecord } from '@lib/admin/records';
import { createExperience, deleteRow, saveOrder, updateExperience } from '@lib/admin/repository';
import { SortableList } from '../ui/SortableList';
import { StatusMessage } from '../ui/SaveBar';
import { useSaveStatus } from '../hooks/useSaveStatus';
import { ExperienceForm, type ExperienceDraft } from './ExperienceForm';

interface ExperiencesManagerProps {
  initial: ExperienceRecord[];
}

/** Contenedor: lista + reorden + alta/edición inline + borrado */
export function ExperiencesManager({ initial }: ExperiencesManagerProps) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<ExperienceDraft | null>(null);
  const { status, run } = useSaveStatus();

  const startNew = () =>
    setDraft({ row: { company: '', role: '', period: '', location: '', sort_order: items.length + 1, published: true } });

  const startEdit = (item: ExperienceRecord) => {
    const { id, ...row } = item;
    setDraft({ id, row });
  };

  const reorder = async (next: ExperienceRecord[]) => {
    const previous = items;
    setItems(next);
    const ok = await run(async () => {
      await saveOrder('experiences', next.map((item) => item.id));
      return 'Order saved.';
    });
    if (!ok) setItems(previous);
  };

  const save = async (value: ExperienceDraft) => {
    await run(async () => {
      if (value.id) {
        const id = value.id;
        await updateExperience(id, value.row);
        setItems((list) => list.map((item) => (item.id === id ? { id, ...value.row } : item)));
      } else {
        const id = await createExperience(value.row);
        setItems((list) => [...list, { id, ...value.row }]);
      }
      setDraft(null);
      return `“${value.row.company}” saved.`;
    });
  };

  const remove = async (item: ExperienceRecord) => {
    if (!window.confirm(`Delete “${item.company}”? This cannot be undone.`)) return;
    await run(async () => {
      await deleteRow('experiences', item.id);
      setItems((list) => list.filter((i) => i.id !== item.id));
      if (draft?.id === item.id) setDraft(null);
      return `“${item.company}” deleted.`;
    });
  };

  return (
    <div className="adm-stack">
      <StatusMessage status={status} />

      {draft ? (
        <ExperienceForm key={draft.id ?? 'new'} draft={draft} saving={status.kind === 'saving'} onSave={save} onCancel={() => setDraft(null)} />
      ) : (
        <div>
          <button type="button" className="adm-btn adm-btn--solid" onClick={startNew}>
            + New experience
          </button>
        </div>
      )}

      <SortableList
        items={items}
        onReorder={reorder}
        disabled={status.kind === 'saving'}
        emptyLabel="No experience entries yet."
        renderMain={(item) => (
          <>
            <span className="adm-list__title">{item.company}</span>
            <span className="adm-list__meta">
              {item.role || '—'} · {item.period || '—'} · {item.location || '—'}
              {item.published ? '' : ' · hidden'}
            </span>
          </>
        )}
        renderActions={(item) => (
          <>
            <button type="button" className="adm-btn adm-btn--sm" onClick={() => startEdit(item)}>
              Edit
            </button>
            <button type="button" className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => remove(item)}>
              Delete
            </button>
          </>
        )}
      />
    </div>
  );
}
