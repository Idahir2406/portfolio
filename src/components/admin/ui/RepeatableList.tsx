import type { ReactNode } from 'react';

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return [...items];
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved as T);
  return next;
}

interface RepeatableListProps<T> {
  items: readonly T[];
  onChange: (items: T[]) => void;
  /** Crea un elemento vacío al pulsar "Add" */
  create: () => T;
  /** Render del editor de un elemento; `update` reemplaza ese elemento */
  renderItem: (item: T, update: (next: T) => void, index: number) => ReactNode;
  addLabel?: string;
  emptyLabel?: string;
  /** Sin caja alrededor de cada fila (listas de strings) */
  compact?: boolean;
}

/**
 * Lista editable genérica: añadir, quitar y reordenar (subir/bajar).
 * Es el bloque base de todos los campos repetibles del admin.
 */
export function RepeatableList<T>({
  items,
  onChange,
  create,
  renderItem,
  addLabel = 'Add item',
  emptyLabel = 'Nothing here yet.',
  compact = false,
}: RepeatableListProps<T>) {
  const replace = (index: number, next: T) => onChange(items.map((item, i) => (i === index ? next : item)));
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));

  return (
    <div className="adm-repeat">
      {items.length === 0 && <p className="adm-repeat__empty">{emptyLabel}</p>}
      {items.map((item, index) => (
        <div key={index} className={compact ? 'adm-repeat__item adm-repeat__item--compact' : 'adm-repeat__item'}>
          <div>{renderItem(item, (next) => replace(index, next), index)}</div>
          <div className="adm-repeat__controls">
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move up"
              disabled={index === 0}
              onClick={() => onChange(moveItem(items, index, index - 1))}
            >
              ↑
            </button>
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move down"
              disabled={index === items.length - 1}
              onClick={() => onChange(moveItem(items, index, index + 1))}
            >
              ↓
            </button>
            <button type="button" className="adm-icon-btn" aria-label="Remove" onClick={() => remove(index)}>
              ✕
            </button>
          </div>
        </div>
      ))}
      <div>
        <button type="button" className="adm-btn adm-btn--sm" onClick={() => onChange([...items, create()])}>
          + {addLabel}
        </button>
      </div>
    </div>
  );
}
