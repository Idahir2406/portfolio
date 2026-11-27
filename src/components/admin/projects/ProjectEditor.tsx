import { useState, type SubmitEvent } from 'react';
import { PROJECT_VISUALS, SLUG_PATTERN, formatZodError, projectRowSchema, type ProjectRow } from '@lib/cms/schemas';
import { slugify } from '@lib/admin/slugify';
import { removeMedia, replacedPaths } from '@lib/admin/media';
import { createProject, updateProject } from '@lib/admin/repository';
import { Checkbox, Panel, SelectField, TextAreaField, TextField } from '../ui/Field';
import { StringList } from '../ui/StringList';
import { ChipsInput } from '../ui/ChipsInput';
import { LinkFields, StatList } from '../ui/fieldsets';
import { MediaField } from '../ui/MediaField';
import { SaveBar } from '../ui/SaveBar';
import { useSaveStatus } from '../hooks/useSaveStatus';

interface ProjectEditorProps {
  /** Sin id = proyecto nuevo */
  id?: string;
  initial: ProjectRow;
}

/** Contenedor del formulario de proyecto: estado, validación y guardado */
export function ProjectEditor({ id: initialId, initial }: ProjectEditorProps) {
  const [id, setId] = useState(initialId);
  const [project, setProject] = useState<ProjectRow>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialId));
  const [savedImagePath, setSavedImagePath] = useState(initial.image?.path ?? null);
  const { status, run, fail } = useSaveStatus();

  const set = <K extends keyof ProjectRow>(key: K, value: ProjectRow[K]) =>
    setProject((current) => ({ ...current, [key]: value }));

  const onTitle = (title: string) =>
    setProject((current) => ({ ...current, title, slug: slugTouched ? current.slug : slugify(title) }));

  const slugError = project.slug && !SLUG_PATTERN.test(project.slug) ? 'Lowercase letters, numbers and single dashes only.' : null;

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = projectRowSchema.safeParse({
      ...project,
      description: project.description?.trim() ? project.description : null,
      highlights: project.highlights.filter((h) => h.trim()),
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));

    const row = parsed.data;
    await run(async () => {
      if (id) {
        await updateProject(id, row);
      } else {
        const newId = await createProject(row);
        setId(newId);
        window.history.replaceState(null, '', `/admin/projects/${newId}`);
      }
      await removeMedia(replacedPaths([savedImagePath], [row.image?.path]));
      setSavedImagePath(row.image?.path ?? null);
      setProject(row);
      return id ? 'Project saved.' : 'Project created.';
    });
  };

  return (
    <form className="adm-stack" onSubmit={onSubmit} noValidate>
      <Panel title="Basics">
        <div className="adm-row">
          <TextField label="Title" value={project.title} onChange={onTitle} required />
          <TextField
            label="Slug"
            value={project.slug}
            error={slugError}
            hint={slugTouched ? 'Edited manually.' : 'Generated from the title.'}
            onChange={(slug) => {
              setSlugTouched(true);
              set('slug', slug);
            }}
          />
        </div>
        <div className="adm-row">
          <TextField label="Category" value={project.category} onChange={(v) => set('category', v)} />
          <TextField label="Period" value={project.period} placeholder="2025 — Now" onChange={(v) => set('period', v)} />
          <SelectField label="Visual (when there is no image)" value={project.visual} options={PROJECT_VISUALS} onChange={(v) => set('visual', v)} />
        </div>
        <TextAreaField label="Summary" value={project.summary} rows={3} onChange={(v) => set('summary', v)} />
        <TextAreaField label="Description (optional)" value={project.description ?? ''} rows={4} onChange={(v) => set('description', v)} />
        <div className="adm-row">
          <Checkbox label="Published" checked={project.published} onChange={(v) => set('published', v)} />
          <Checkbox label="Featured" checked={project.featured} onChange={(v) => set('featured', v)} />
        </div>
      </Panel>

      <Panel title="Details">
        <StringList label="Highlights" items={project.highlights} onChange={(v) => set('highlights', v)} addLabel="Add highlight" />
        <ChipsInput label="Tags" values={project.tags} onChange={(v) => set('tags', v)} />
        <StatList label="Metrics" items={project.metrics} onChange={(v) => set('metrics', v)} />
      </Panel>

      <Panel title="Media & link">
        <MediaField
          label="Screenshot"
          value={project.image}
          onChange={(v) => set('image', v)}
          folder={`projects/${project.slug}`}
          disabledReason={project.slug && !slugError ? undefined : 'Set a valid slug before uploading.'}
        />
        <Checkbox
          label="Has external link"
          checked={project.link !== null}
          onChange={(on) => set('link', on ? { label: 'Visit', href: '', external: true } : null)}
        />
        {project.link && <LinkFields value={project.link} onChange={(v) => set('link', v)} />}
      </Panel>

      <SaveBar status={status} label={id ? 'Save project' : 'Create project'} />
    </form>
  );
}
