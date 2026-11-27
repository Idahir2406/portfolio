import { useState, type SubmitEvent } from 'react';
import { STACK_VARIANTS, formatZodError, homeContentRowSchema, type HomeContentRow, type StackRowInput } from '@lib/cms/schemas';
import { saveHomeContent } from '@lib/admin/repository';
import { Checkbox, Panel, SelectField, TextAreaField, TextField } from '../ui/Field';
import { StringList } from '../ui/StringList';
import { ChipsInput } from '../ui/ChipsInput';
import { RepeatableList } from '../ui/RepeatableList';
import { LinkList, SectionCopyFields, StatList } from '../ui/fieldsets';
import { SaveBar } from '../ui/SaveBar';
import { useSaveStatus } from '../hooks/useSaveStatus';

interface HomeContentEditorProps {
  initial: HomeContentRow;
}

export function HomeContentEditor({ initial }: HomeContentEditorProps) {
  const [home, setHome] = useState(initial);
  const { status, run, fail } = useSaveStatus();

  const set = <K extends keyof HomeContentRow>(key: K, value: HomeContentRow[K]) => setHome((current) => ({ ...current, [key]: value }));

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = homeContentRowSchema.safeParse({
      ...home,
      about: { ...home.about, paragraphs: home.about.paragraphs.filter((p) => p.trim()) },
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const row = parsed.data;
    await run(async () => {
      await saveHomeContent(row);
      setHome(row);
      return 'Home content saved.';
    });
  };

  const { about } = home;

  return (
    <form className="adm-stack" onSubmit={onSubmit} noValidate>
      <Panel title="Stats" description="Numbers row under the hero">
        <StatList label="Stats" items={home.stats} onChange={(v) => set('stats', v)} />
      </Panel>

      <Panel title="About">
        <SectionCopyFields value={about} withLead={false} onChange={(copy) => set('about', { ...about, ...copy })} />
        <StringList
          label="Paragraphs"
          multiline
          items={about.paragraphs}
          onChange={(paragraphs) => set('about', { ...about, paragraphs })}
          addLabel="Add paragraph"
        />
        <div className="adm-row">
          <TextField label="Code window file name" value={about.codeFileName} onChange={(codeFileName) => set('about', { ...about, codeFileName })} />
          <TextField label="Code comment" value={about.codeComment} onChange={(codeComment) => set('about', { ...about, codeComment })} />
        </div>
      </Panel>

      <Panel title="Code stack" description="Keys and items shown in the code window">
        <RepeatableList
          items={home.code_stack}
          onChange={(v) => set('code_stack', v)}
          create={() => ({ key: '', items: [] })}
          addLabel="Add group"
          renderItem={(group, update) => (
            <div className="adm-row">
              <TextField label="Key" value={group.key} placeholder="web" onChange={(key) => update({ ...group, key })} />
              <ChipsInput label="Items" values={group.items} onChange={(items) => update({ ...group, items })} />
            </div>
          )}
        />
      </Panel>

      <Panel title="Work section">
        <SectionCopyFields value={home.work} onChange={(v) => set('work', v)} />
      </Panel>

      <Panel title="Experience section">
        <SectionCopyFields value={home.experience_section} onChange={(v) => set('experience_section', v)} />
      </Panel>

      <Panel title="Stack section">
        <SectionCopyFields value={home.stack_section} onChange={(v) => set('stack_section', v)} />
        <div className="adm-field">
          <span className="adm-field__label">Marquee rows</span>
          <RepeatableList
            items={home.stack_rows}
            onChange={(v) => set('stack_rows', v)}
            create={(): StackRowInput => ({ items: [], variant: 'sans' })}
            addLabel="Add row"
            renderItem={(row, update) => (
              <div className="adm-stack">
                <ChipsInput label="Items" values={row.items} onChange={(items) => update({ ...row, items })} />
                <div className="adm-row">
                  <SelectField label="Variant" value={row.variant} options={STACK_VARIANTS} onChange={(variant) => update({ ...row, variant })} />
                  <div className="adm-field" style={{ justifyContent: 'end' }}>
                    <Checkbox
                      label="Scroll in reverse"
                      checked={row.reverse ?? false}
                      onChange={(reverse) => update({ ...row, reverse: reverse || undefined })}
                    />
                  </div>
                </div>
              </div>
            )}
          />
        </div>
        <div className="adm-field">
          <span className="adm-field__label">Capabilities</span>
          <RepeatableList
            items={home.capabilities}
            onChange={(v) => set('capabilities', v)}
            create={() => ({ index: '', title: '', description: '' })}
            addLabel="Add capability"
            renderItem={(cap, update) => (
              <div className="adm-stack">
                <div className="adm-row">
                  <TextField label="Index" value={cap.index} placeholder="A." onChange={(index) => update({ ...cap, index })} />
                  <TextField label="Title" value={cap.title} onChange={(title) => update({ ...cap, title })} />
                </div>
                <TextAreaField label="Description" value={cap.description} rows={2} onChange={(description) => update({ ...cap, description })} />
              </div>
            )}
          />
        </div>
      </Panel>

      <Panel title="Contact section">
        <SectionCopyFields value={home.contact} onChange={(v) => set('contact', v)} />
        <LinkList label="Calls to action" items={home.contact_ctas} onChange={(v) => set('contact_ctas', v)} />
      </Panel>

      <SaveBar status={status} />
    </form>
  );
}
