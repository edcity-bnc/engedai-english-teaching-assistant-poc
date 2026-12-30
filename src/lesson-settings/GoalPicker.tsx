import { useEffect, useRef, useState } from 'react'
import { Button, Checkbox, Field, FieldError, FieldLabel, Input } from '@edcity-bnc/design-system'
import { goalSources, sourceGoals } from './catalogue'
import { ConfirmationDialog } from './ConfirmationDialog'
import { SelectionDialog } from './SelectionDialog'
import { ReferenceInfo } from './ReferenceInfo'
import { setSkillSelected, setSourceGoalSelected, skillLabels, skills, type LessonSettingsState, type Skill } from './model'

export function SourceGoalDetails({ id }: { id: string; }) {
  const goal = sourceGoals.find((item) => item.id === id)
  if (!goal) throw new Error(`Unknown source goal: ${id}`)
  const source = goalSources[goal.skill]
  return (
    <ReferenceInfo label={goal.text} reference={`${source.title} · ${source.publisher} ${source.year} · ATM ${goal.atm}${goal.dimension ? ` · ${goal.dimension}` : ''} · PDF page ${goal.pdfPage}`} />
  )
}

interface GoalPickerProps {
  settings: LessonSettingsState
  initialSkill?: Skill
  returnFocus: HTMLElement
  onApply: (draft: LessonSettingsState) => string | undefined
  onCancel: () => void
}

export function GoalPicker({ settings, initialSkill, returnFocus, onApply, onCancel }: GoalPickerProps) {
  const [draft, setDraft] = useState(settings)
  const [activeSkill, setActiveSkill] = useState(initialSkill)
  const [query, setQuery] = useState('')
  const [dimension, setDimension] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState<{ skill: Skill; trigger: HTMLElement | null; open: boolean } | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const firstSkillRef = useRef<HTMLButtonElement>(null)
  const selected = sourceGoals.filter((goal) => draft.goals[goal.skill].some((item) => item.kind === 'source' && item.id === goal.id))
  const dimensions = [...new Set(sourceGoals.filter((goal) => goal.skill === activeSkill && goal.dimension).map((goal) => goal.dimension))]
  const available = sourceGoals.filter((goal) => goal.skill === activeSkill && (!dimension || goal.dimension === dimension) && goal.text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))

  useEffect(() => { if (activeSkill) searchRef.current?.focus() }, [activeSkill])

  function updateDraft(result: ReturnType<typeof setSourceGoalSelected>) {
    if (!result.ok) setError(result.message)
    else { setDraft(result.settings); setError('') }
  }

  function includeSkill(skill: Skill, selected: boolean) {
    if (!selected && draft.goals[skill].length) {
      setConfirmation({ skill, trigger: document.activeElement instanceof HTMLElement ? document.activeElement : null, open: true })
    } else {
      setDraft(setSkillSelected(draft, skill, selected))
    }
  }

  return (
    <SelectionDialog
      title={'Choose curriculum learning goals'}
      description="Choose curriculum learning goals for your lesson. Apply selections to save, or Cancel to keep the current goals."
      returnFocus={returnFocus}
      onInitialFocus={() => (searchRef.current ?? firstSkillRef.current)?.focus()}
      onCancel={onCancel}
      onApply={() => { const message = onApply(draft); if (message) setError(message) }}
    >
      {error && <FieldError role="alert">{error}</FieldError>}
      <div className="lesson-picker-layout">
        <div className="lesson-picker-browse">
          <nav className="lesson-picker-skill-nav" aria-label={'Browse goals by skill'}>
            {skills.map((skill, index) => (
              <Button
                key={skill}
                ref={index === 0 ? firstSkillRef : undefined}
                variant={activeSkill === skill ? 'default' : 'outline'}
                aria-pressed={activeSkill === skill}
                onClick={() => { setActiveSkill(skill); setQuery(''); setDimension('') }}
              >{skillLabels[skill]}</Button>
            ))}
          </nav>
          {!activeSkill ? <p>{'Choose a skill to browse its curriculum learning goals. Include it explicitly before selecting goals.'}</p> : (
            <>
              <label className="lesson-picker-option" htmlFor="lesson-picker-include-skill">
                <Checkbox id="lesson-picker-include-skill" checked={draft.skills.includes(activeSkill)} disabled={settings.skills.includes(activeSkill)} onCheckedChange={(checked) => includeSkill(activeSkill, checked === true)} />
                <span>{'Include this skill in the lesson'}: {skillLabels[activeSkill]}</span>
              </label>
              <p className="lesson-picker-help">{'Applied skills are removed from settings, not this picker. Browsing another skill does not select it.'}</p>
              <Field>
                <FieldLabel htmlFor="lesson-goal-search">{'Search curriculum learning goals'}</FieldLabel>
                <Input ref={searchRef} id="lesson-goal-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
              </Field>
              {dimensions.length > 1 && (
                <Field>
                  <FieldLabel htmlFor="lesson-source-dimension">{'Learning dimension'}</FieldLabel>
                  <select id="lesson-source-dimension" value={dimension} onChange={(event) => setDimension(event.target.value)}>
                    <option value="">{'All learning dimensions'}</option>
                    {dimensions.map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                </Field>
              )}
              <fieldset className="lesson-picker-options">
                <legend>{skillLabels[activeSkill]} {'curriculum learning goals'}</legend>
                {!draft.skills.includes(activeSkill) && <p>{'Include this skill above to enable its curriculum learning goals.'}</p>}
                {available.length === 0 && <p role="status">{'No matching curriculum learning goals. Change or clear the search; selected goals remain in the summary.'}</p>}
                {available.map((goal) => (
                  <div key={goal.id} className="lesson-picker-source-row">
                    <label className="lesson-picker-option" htmlFor={`lesson-pointer-${goal.id}`}>
                      <Checkbox id={`lesson-pointer-${goal.id}`} disabled={!draft.skills.includes(goal.skill)} checked={selected.some((item) => item.id === goal.id)} onCheckedChange={(checked) => updateDraft(setSourceGoalSelected(draft, goal.skill, goal.id, checked === true))} />
                      <span>{goal.text}</span>
                    </label>
                    <SourceGoalDetails id={goal.id} />
                  </div>
                ))}
              </fieldset>
            </>
          )}
        </div>
        <section className="lesson-picker-summary" aria-labelledby="lesson-goal-selection-title">
          <div className="lesson-picker-summary-heading">
            <h3 id="lesson-goal-selection-title">{'Provisional selections'}</h3>
            <p role="status">{'Curriculum learning goals selected'}: {selected.length}</p>
          </div>
          <div className="lesson-picker-summary-content">
            {selected.length === 0 && <p>{'No curriculum learning goals selected. You can add custom goals in settings.'}</p>}
            {skills.map((skill) => {
              const goals = selected.filter((goal) => goal.skill === skill)
              return goals.length > 0 && (
                <div key={skill}>
                  <h4>{skillLabels[skill]}</h4>
                  <ul className="lesson-picker-selected-list">
                    {goals.map((goal) => <li key={goal.id}><p>{goal.text}</p><span className="lesson-item-kind">ATM {goal.atm}</span><Button variant="ghost" size="sm" aria-label={`${'Deselect goal'}: ${goal.text}`} onClick={() => updateDraft(setSourceGoalSelected(draft, goal.skill, goal.id, false))}>{'Deselect'}</Button></li>)}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>
      </div>
      <ConfirmationDialog
        open={confirmation?.open ?? false}
        title={'Remove provisional skill and goals?'}
        description={`${confirmation ? skillLabels[confirmation.skill] : ''}: ${'This clears this newly included skill and its provisional pointers. Applied lesson settings remain unchanged until Apply.'}`}
        confirmLabel={'Remove skill and goals'}
        cancelLabel={'Cancel'}
        closeLabel={'Close'}
        returnFocus={confirmation?.trigger ?? null}
        onCancel={() => setConfirmation((current) => current ? { ...current, open: false } : null)}
        onConfirm={() => {
          if (!confirmation) throw new Error('No provisional skill selected for removal.')
          setDraft(setSkillSelected(draft, confirmation.skill, false))
          setConfirmation({ ...confirmation, open: false })
        }}
      />
    </SelectionDialog>
  )
}
