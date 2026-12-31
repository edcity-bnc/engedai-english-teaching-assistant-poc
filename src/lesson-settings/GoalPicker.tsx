import { useRef, useState } from 'react'
import { Button, Checkbox, Field, FieldError, FieldLabel, Input } from '@edcity-bnc/design-system'
import { formatSourceGoalText, goalSources, sourceGoals } from './catalogue'
import { ConfirmationDialog } from './ConfirmationDialog'
import { SelectionDialog } from './SelectionDialog'
import { ReferenceInfo } from './ReferenceInfo'
import { setSkillSelected, setSourceGoalSelected, skillLabels, skills, type LessonSettingsState, type Skill } from './model'

export function SourceGoalDetails({ id }: { id: string; }) {
  const goal = sourceGoals.find((item) => item.id === id)
  if (!goal) throw new Error(`Unknown source goal: ${id}`)
  const source = goalSources[goal.skill]
  return (
    <ReferenceInfo label={formatSourceGoalText(goal.text)} reference={`${source.title} · ${source.publisher} ${source.year} · ATM ${goal.atm}${goal.dimension ? ` · ${goal.dimension}` : ''} · PDF page ${goal.pdfPage}`} />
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
      title="Choose LPF learning examples"
      description="Browse sample pointers from the EDB Learning Progression Framework (LPF). Save selections to update the lesson, or cancel to discard changes."
      returnFocus={returnFocus}
      onInitialFocus={() => (searchRef.current ?? firstSkillRef.current)?.focus()}
      onCancel={onCancel}
      applyLabel="Save selections"
      onApply={() => { const message = onApply(draft); if (message) setError(message) }}
    >
      {error && <FieldError role="alert">{error}</FieldError>}
      <div className="lesson-picker-layout">
        <div className="lesson-picker-browse">
          <nav className="lesson-picker-skill-nav" aria-label="Browse examples by skill">
            {skills.map((skill, index) => (
              <Button
                key={skill}
                ref={index === 0 ? firstSkillRef : undefined}
                variant={activeSkill === skill ? 'default' : 'outline'}
                aria-pressed={activeSkill === skill}
                onClick={() => { setActiveSkill(skill); setQuery(''); setDimension('') }}
              >{skillLabels[skill]}{draft.skills.includes(skill) && <span className="lesson-picker-skill-status">{settings.skills.includes(skill) ? 'In lesson' : 'Added'}</span>}</Button>
            ))}
          </nav>
          {!activeSkill ? <p>Choose a skill to browse its LPF examples.</p> : (
            <>
              <div className="lesson-picker-skill-state">
                <span>{draft.skills.includes(activeSkill) ? `${skillLabels[activeSkill]} ${settings.skills.includes(activeSkill) ? 'is in this lesson.' : 'will be added when you save.'}` : `${skillLabels[activeSkill]} is not in this lesson.`}</span>
                {!settings.skills.includes(activeSkill) && <Button variant="outline" onClick={() => includeSkill(activeSkill, !draft.skills.includes(activeSkill))}>{draft.skills.includes(activeSkill) ? `Remove ${skillLabels[activeSkill]}` : `Add ${skillLabels[activeSkill]} to lesson`}</Button>}
              </div>
              {!draft.skills.includes(activeSkill) && <p className="lesson-picker-help">Add this skill to select its examples. You can still browse them below.</p>}
              <Field>
                <FieldLabel htmlFor="lesson-goal-search">Search examples</FieldLabel>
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
                <legend>{skillLabels[activeSkill]} examples</legend>
                {available.length === 0 && <p role="status">No matching examples. Change or clear the search; your selections remain in the summary.</p>}
                {available.map((goal) => (
                  <div key={goal.id} className="lesson-picker-source-row lesson-picker-goal-row">
                    {draft.skills.includes(goal.skill) ? <label className="lesson-picker-option" htmlFor={`lesson-pointer-${goal.id}`}>
                      <Checkbox id={`lesson-pointer-${goal.id}`} checked={selected.some((item) => item.id === goal.id)} onCheckedChange={(checked) => updateDraft(setSourceGoalSelected(draft, goal.skill, goal.id, checked === true))} />
                      <span>{formatSourceGoalText(goal.text)}</span>
                    </label> : <p className="lesson-picker-goal-preview">{formatSourceGoalText(goal.text)}</p>}
                    <SourceGoalDetails id={goal.id} />
                  </div>
                ))}
              </fieldset>
            </>
          )}
        </div>
        <section className="lesson-picker-summary" aria-labelledby="lesson-goal-selection-title">
          <div className="lesson-picker-summary-heading">
            <h3 id="lesson-goal-selection-title">Selected examples</h3>
            <p role="status">{selected.length} selected</p>
          </div>
          <div className="lesson-picker-summary-content">
            {selected.length === 0 && <p>No examples selected yet.</p>}
            {skills.map((skill) => {
              const goals = selected.filter((goal) => goal.skill === skill)
              return goals.length > 0 && (
                <div key={skill}>
                  <h4>{skillLabels[skill]}</h4>
                  <ul className="lesson-picker-selected-list">
                    {goals.map((goal) => <li key={goal.id}><p>{formatSourceGoalText(goal.text)}</p><span className="lesson-item-kind">ATM {goal.atm}</span><Button variant="outline" size="sm" aria-label={`Remove example: ${formatSourceGoalText(goal.text)}`} onClick={() => updateDraft(setSourceGoalSelected(draft, goal.skill, goal.id, false))}>Remove</Button></li>)}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>
      </div>
      <ConfirmationDialog
        open={confirmation?.open ?? false}
        title="Remove added skill and examples?"
        description={`${confirmation ? skillLabels[confirmation.skill] : ''}: This removes the skill and its selected examples from this picker. Your lesson stays unchanged until you save.`}
        confirmLabel="Remove skill and examples"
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
