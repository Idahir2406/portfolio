import { useState, type SubmitEvent } from 'react';
import { formatZodError, siteSettingsRowSchema, type SiteSettingsRow } from '@lib/cms/schemas';
import { removeMedia, replacedPaths } from '@lib/admin/media';
import { saveSiteSettings } from '@lib/admin/repository';
import { isStoragePath } from '@lib/supabase/storage';
import { Panel, TextAreaField, TextField } from '../ui/Field';
import { StringList } from '../ui/StringList';
import { RepeatableList } from '../ui/RepeatableList';
import { LinkList } from '../ui/fieldsets';
import { MediaField } from '../ui/MediaField';
import { ResumeField } from '../ui/ResumeField';
import { SaveBar } from '../ui/SaveBar';
import { useSaveStatus } from '../hooks/useSaveStatus';

interface SiteSettingsEditorProps {
  initial: SiteSettingsRow;
}

/** Objetos de Storage referenciados por la config (para borrar los reemplazados) */
function storagePaths(row: SiteSettingsRow): (string | undefined)[] {
  return [row.portrait?.path, row.seo.ogImage?.path, row.resume && isStoragePath(row.resume.href) ? row.resume.href : undefined];
}

export function SiteSettingsEditor({ initial }: SiteSettingsEditorProps) {
  const [settings, setSettings] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const { status, run, fail } = useSaveStatus();

  const set = <K extends keyof SiteSettingsRow>(key: K, value: SiteSettingsRow[K]) =>
    setSettings((current) => ({ ...current, [key]: value }));

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = siteSettingsRowSchema.safeParse({ ...settings, focus: settings.focus.filter((f) => f.trim()) });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const row = parsed.data;
    await run(async () => {
      await saveSiteSettings(row);
      await removeMedia(replacedPaths(storagePaths(saved), storagePaths(row)));
      setSaved(row);
      setSettings(row);
      return 'Site settings saved.';
    });
  };

  return (
    <form className="adm-stack" onSubmit={onSubmit} noValidate>
      <Panel title="Identity">
        <div className="adm-row">
          <TextField label="First name" value={settings.first_name} onChange={(v) => set('first_name', v)} required />
          <TextField label="Last name" value={settings.last_name} onChange={(v) => set('last_name', v)} required />
          <TextField label="Monogram" value={settings.monogram} placeholder="IP" onChange={(v) => set('monogram', v)} />
        </div>
        <div className="adm-row">
          <TextField label="Role" value={settings.role} onChange={(v) => set('role', v)} />
          <TextField label="Availability" value={settings.availability} onChange={(v) => set('availability', v)} />
        </div>
        <TextAreaField label="Tagline" value={settings.tagline} rows={3} onChange={(v) => set('tagline', v)} />
        <div className="adm-row">
          <TextField label="Location" value={settings.location} onChange={(v) => set('location', v)} />
          <TextField label="Timezone" value={settings.timezone} placeholder="UTC−5" onChange={(v) => set('timezone', v)} />
          <TextField label="Email" type="email" value={settings.email} onChange={(v) => set('email', v)} />
        </div>
        <StringList label="Focus" items={settings.focus} onChange={(v) => set('focus', v)} addLabel="Add focus" hint="Shown in the hero joined with “ · ”." />
      </Panel>

      <Panel title="Spoken languages">
        <RepeatableList
          items={settings.spoken_languages}
          onChange={(v) => set('spoken_languages', v)}
          create={() => ({ code: '', level: '', label: '' })}
          addLabel="Add language"
          renderItem={(lang, update) => (
            <div className="adm-row">
              <TextField label="Code" value={lang.code} placeholder="en" onChange={(code) => update({ ...lang, code })} />
              <TextField label="Level" value={lang.level} placeholder="B1" onChange={(level) => update({ ...lang, level })} />
              <TextField label="Label" value={lang.label} placeholder="English" onChange={(label) => update({ ...lang, label })} />
            </div>
          )}
        />
      </Panel>

      <Panel title="Portrait & résumé">
        <MediaField label="Portrait" value={settings.portrait} onChange={(v) => set('portrait', v)} folder="site/portrait" />
        <ResumeField value={settings.resume} onChange={(v) => set('resume', v)} folder="site/resume" />
      </Panel>

      <Panel title="Links">
        <LinkList label="Social" items={settings.social} onChange={(v) => set('social', v)} />
        <LinkList label="Navigation" items={settings.nav} onChange={(v) => set('nav', v)} />
      </Panel>

      <Panel title="SEO">
        <TextField label="Title" value={settings.seo.title} onChange={(title) => set('seo', { ...settings.seo, title })} required />
        <TextAreaField
          label="Description"
          value={settings.seo.description}
          rows={3}
          onChange={(description) => set('seo', { ...settings.seo, description })}
        />
        <MediaField
          label="Open Graph image (1200 × 630 recommended)"
          value={settings.seo.ogImage ?? null}
          onChange={(ogImage) => set('seo', { ...settings.seo, ogImage })}
          folder="site/og"
        />
      </Panel>

      <SaveBar status={status} />
    </form>
  );
}
