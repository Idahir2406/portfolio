import { useState } from 'react';
import type { ProjectRecord } from '@lib/admin/records';
import { deleteRow, saveOrder, setProjectFlag } from '@lib/admin/repository';
import { removeMedia } from '@lib/admin/media';
import { SortableList } from '../ui/SortableList';
import { StatusMessage } from '../ui/SaveBar';
import { useSaveStatus } from '../hooks/useSaveStatus';

interface ProjectsManagerProps {
  initial: ProjectRecord[];
}

type Flag = 'published' | 'featured';

/** Contenedor: lista de proyectos con reorden, toggles y borrado */
export function ProjectsManager({ initial }: ProjectsManagerProps) {
  const [projects, setProjects] = useState(initial);
  const [pending, setPending] = useState<string | null>(null);
  const { status, run } = useSaveStatus();

  const reorder = async (next: ProjectRecord[]) => {
    const previous = projects;
    setProjects(next);
    const ok = await run(async () => {
      await saveOrder('projects', next.map((p) => p.id));
      return 'Order saved.';
    });
    if (!ok) setProjects(previous);
  };

  const toggle = async (project: ProjectRecord, flag: Flag) => {
    const value = !project[flag];
    setPending(`${project.id}:${flag}`);
    const ok = await run(async () => {
      await setProjectFlag(project.id, flag, value);
      return `“${project.title}” ${flag === 'published' ? (value ? 'published' : 'unpublished') : value ? 'featured' : 'no longer featured'}.`;
    });
    if (ok) setProjects((list) => list.map((p) => (p.id === project.id ? { ...p, [flag]: value } : p)));
    setPending(null);
  };

  const remove = async (project: ProjectRecord) => {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    setPending(`${project.id}:delete`);
    const ok = await run(async () => {
      await deleteRow('projects', project.id);
      if (project.image) await removeMedia([project.image.path]);
      return `“${project.title}” deleted.`;
    });
    if (ok) setProjects((list) => list.filter((p) => p.id !== project.id));
    setPending(null);
  };

  return (
    <div className="adm-stack">
      <StatusMessage status={status} />
      <SortableList
        items={projects}
        onReorder={reorder}
        disabled={status.kind === 'saving'}
        emptyLabel="No projects yet. Create the first one."
        renderMain={(project) => (
          <>
            <a className="adm-list__title" href={`/admin/projects/${project.id}`}>
              {project.title}
            </a>
            <span className="adm-list__meta">
              /{project.slug} · {project.category || 'No category'} · {project.period || '—'}
            </span>
          </>
        )}
        renderActions={(project) => (
          <>
            <button
              type="button"
              className="adm-pill"
              aria-pressed={project.published}
              disabled={pending === `${project.id}:published`}
              onClick={() => toggle(project, 'published')}
            >
              {project.published ? 'Published' : 'Draft'}
            </button>
            <button
              type="button"
              className="adm-pill"
              aria-pressed={project.featured}
              disabled={pending === `${project.id}:featured`}
              onClick={() => toggle(project, 'featured')}
            >
              Featured
            </button>
            <a className="adm-btn adm-btn--sm" href={`/admin/projects/${project.id}`}>
              Edit
            </a>
            <button
              type="button"
              className="adm-btn adm-btn--sm adm-btn--danger"
              disabled={pending === `${project.id}:delete`}
              onClick={() => remove(project)}
            >
              Delete
            </button>
          </>
        )}
      />
    </div>
  );
}
