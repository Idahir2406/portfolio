import { useState, type DragEvent, type ReactNode } from 'react';
import { moveItem } from './RepeatableList';

interface SortableListProps<T extends { id: string }> {
  items: readonly T[];
  onReorder: (items: T[]) => void;
  renderMain: (item: T) => ReactNode;
  renderActions: (item: T) => ReactNode;
  disabled?: boolean;
  emptyLabel?: string;
}

/**
 * Lista ordenable con drag & drop nativo (HTML5) y, como alternativa
 * accesible por teclado, botones subir/bajar.
 */
export function SortableList<T extends { id: string }>({
  items,
  onReorder,
  renderMain,
  renderActions,
  disabled = false,
  emptyLabel = 'Nothing here yet.',
}: SortableListProps<T>) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const endDrag = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  const onDrop = (event: DragEvent, index: number) => {
    event.preventDefault();
    if (dragIndex !== null && dragIndex !== index) onReorder(moveItem(items, dragIndex, index));
    endDrag();
  };

  if (items.length === 0) return <p className="adm-repeat__empty">{emptyLabel}</p>;

  return (
    <ol className="adm-list">
      {items.map((item, index) => (
        <li
          key={item.id}
          className="adm-list__item"
          draggable={!disabled}
          data-dragging={dragIndex === index ? 'true' : undefined}
          data-drop-target={overIndex === index && dragIndex !== index ? 'true' : undefined}
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = 'move';
            setDragIndex(index);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            if (overIndex !== index) setOverIndex(index);
          }}
          onDragLeave={() => setOverIndex((current) => (current === index ? null : current))}
          onDrop={(event) => onDrop(event, index)}
          onDragEnd={endDrag}
        >
          <span className="adm-list__handle" aria-hidden="true" title="Drag to reorder">
            ⋮⋮
          </span>
          <div className="adm-list__main">{renderMain(item)}</div>
          <div className="adm-list__actions">
            {renderActions(item)}
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move up"
              disabled={disabled || index === 0}
              onClick={() => onReorder(moveItem(items, index, index - 1))}
            >
              ↑
            </button>
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move down"
              disabled={disabled || index === items.length - 1}
              onClick={() => onReorder(moveItem(items, index, index + 1))}
            >
              ↓
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}
