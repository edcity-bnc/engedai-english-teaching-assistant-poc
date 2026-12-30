import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Plus, Target } from 'lucide-react'
import { Button, Checkbox, Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Textarea } from '@edcity-bnc/design-system'
import { sourceGoals, sourceModules } from './catalogue'
import { ConfirmationDialog } from './ConfirmationDialog'
import { ContextPicker, SourceModuleDetails } from './ContextPicker'
import { GoalPicker, SourceGoalDetails } from './GoalPicker'
import { MaterialsFields } from './MaterialsFields'
import { ParticipationFields } from './ParticipationFields'
import { ReviewView } from './ReviewView'
import {
  applySourceContexts, applySourceGoalDraft, removeCustomSubtopic, removeGoal, removeTopic, saveCustomGoal, saveCustomSubtopic, saveCustomTopic, setSkillSelected, setSourceUnitSelected, skillLabels, skills, validateLessonSettings,
  type LessonGoal, type LessonSettingsState, type LessonTopic, type Skill,
} from './model'
import './LessonSettings.css'
type Editor =
  | { kind: 'goal'; skill: Skill; id: string; text: string; editing: boolean }
  | { kind: 'topic'; id: string; text: string; editing: boolean }
  | { kind: 'subtopic'; parentId: string; id: string; text: string; editing: boolean }

type Removal = ({ kind: 'skill'; skill: Skill } | { kind: 'topic'; id: string }) & {
  label: string; trigger: HTMLElement | null; open: boolean
}

interface WorkspaceProps {
  settings: LessonSettingsState
  onChange: (settings: LessonSettingsState) => void
  onBack: () => void
}

function RequiredMark() {
  return <span className="lesson-required"><span aria-hidden="true">*</span><span className="lesson-required-label">Required</span></span>
}

function goalText(goal: LessonGoal): string {
  if (goal.kind === 'custom') return goal.text
  const source = sourceGoals.find((item) => item.id === goal.id)
  if (!source) throw new Error(`Unknown source goal: ${goal.id}`)
  return source.text
}

function topicText(topic: LessonTopic): string {
  if (topic.kind === 'custom') return topic.text
  const source = sourceModules.find((item) => item.id === topic.moduleId)
  if (!source) throw new Error(`Unknown source module: ${topic.moduleId}`)
  return source.name
}

function topicLabel(topic: LessonTopic): string {
  if (topic.kind === 'custom') return topic.text
  const source = sourceModules.find((item) => item.id === topic.moduleId)
  if (!source) throw new Error(`Unknown source module: ${topic.moduleId}`)
  return `${source.name} - Key Stage ${source.stage}`
}

function TopicDescription({ topic }: { topic: LessonTopic }) {
  const module = topic.kind === 'source' ? sourceModules.find((item) => item.id === topic.moduleId) : undefined
  return (
    <div>
      <span className="lesson-item-kind">{(topic.kind === 'custom' ? 'Custom topic' : 'Curriculum module')}</span>
      <p>{topicText(topic)}</p>
      {module && <><span className="lesson-item-kind">{'Key Stage'} {module.stage}</span><SourceModuleDetails id={module.id} /></>}
    </div>
  )
}

function TextEntry({ editor, onSave, onCancel }: {
  editor: Editor
  onSave: (text: string) => string | undefined
  onCancel: () => void
}) {
  const [text, setText] = useState(editor.text)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { inputRef.current?.focus() }, [])

  return (
    <form className="lesson-text-entry" onSubmit={(event) => {
      event.preventDefault()
      const message = onSave(text)
      if (message) setError(message)
    }}>
      <FieldGroup>
        <Field data-invalid={Boolean(error)}>
          <FieldLabel htmlFor="lesson-custom-text">{(editor.kind === 'goal' ? 'Learning goal' : editor.kind === 'topic' ? 'Theme or topic' : 'Custom subtopic')} <RequiredMark /></FieldLabel>
          <Textarea
            ref={inputRef}
            id="lesson-custom-text"
            value={text}
            rows={3}
            aria-required="true"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'lesson-custom-error' : 'lesson-custom-description'}
            onChange={(event) => { setText(event.target.value); setError('') }}
          />
          <FieldDescription id="lesson-custom-description">Use your own wording.</FieldDescription>
          {error && <FieldError id="lesson-custom-error" role="alert">{error}</FieldError>}
        </Field>
      </FieldGroup>
      <div className="lesson-actions">
        <Button type="submit">{(editor.editing ? 'Save changes' : 'Add')}</Button>
        <Button type="button" variant="outline" onClick={onCancel}>{'Cancel'}</Button>
      </div>
    </form>
  )
}

export function LessonSettingsWorkspace({ settings, onChange, onBack }: WorkspaceProps) {
  const [view, setView] = useState<'settings' | 'review'>('settings')
  const [editor, setEditor] = useState<Editor | null>(null)
  const [goalPicker, setGoalPicker] = useState<{ skill?: Skill; trigger: HTMLElement } | null>(null)
  const [contextPicker, setContextPicker] = useState<{ trigger: HTMLElement } | null>(null)
  const [contextError, setContextError] = useState('')
  const [confirmation, setConfirmation] = useState<Removal | null>(null)
  const [showErrors, setShowErrors] = useState(false)
  const [focusTarget, setFocusTarget] = useState<{ id: string } | null>(null)
  const editorTrigger = useRef<HTMLElement | null>(null)
  const issues = showErrors ? validateLessonSettings(settings) : []

  useEffect(() => {
    if (focusTarget) {
      document.getElementById(focusTarget.id)?.focus()
    }
  }, [focusTarget])

  function focusOn(id: string) {
    setFocusTarget({ id })
  }

  function startEditor(next: Editor, trigger: HTMLElement) {
    editorTrigger.current = trigger
    setEditor(next)
  }

  function closeEditor() {
    setEditor(null)
    if (editorTrigger.current) focusOn(editorTrigger.current.id)
  }

  function saveText(text: string): string | undefined {
    if (!editor) throw new Error('Cannot save without an active lesson settings editor.')
    const result = editor.kind === 'goal'
      ? saveCustomGoal(settings, editor.skill, { id: editor.id, text })
      : editor.kind === 'topic'
        ? saveCustomTopic(settings, { id: editor.id, text })
        : saveCustomSubtopic(settings, editor.parentId, { id: editor.id, text })
    if (!result.ok) return result.message
    onChange(result.settings)
    closeEditor()
  }

  function removeSkill(skill: Skill) {
    onChange(setSkillSelected(settings, skill, false))
    if (editor?.kind === 'goal' && editor.skill === skill) setEditor(null)
  }

  function selectSkill(skill: Skill, selected: boolean) {
    if (!selected && settings.goals[skill].length) {
      setConfirmation({ kind: 'skill', skill, label: skillLabels[skill], trigger: document.activeElement instanceof HTMLElement ? document.activeElement : null, open: true })
    } else if (selected) {
      onChange(setSkillSelected(settings, skill, true))
    } else {
      removeSkill(skill)
    }
  }

  function requestTopicRemoval(topic: LessonTopic, trigger: HTMLElement) {
    if (topic.subtopics.length || (topic.kind === 'source' && topic.unitIds.length)) {
      setConfirmation({ kind: 'topic', id: topic.id, label: topicLabel(topic), trigger, open: true })
    } else {
      onChange(removeTopic(settings, topic.id))
      focusOn('lesson-topics')
    }
  }

  function removeUnit(moduleId: string, unit: string) {
    const result = setSourceUnitSelected(settings, moduleId, unit, false)
    if (!result.ok) setContextError(result.message)
    else { onChange(result.settings); setContextError(''); focusOn(`lesson-topic-${moduleId}`) }
  }

  function review() {
    if (editor) {
      focusOn('lesson-custom-text')
      return
    }
    setShowErrors(true)
    if (validateLessonSettings(settings).length) {
      focusOn('lesson-errors')
    } else {
      setView('review')
      focusOn('lesson-settings-title')
    }
  }

  function editSection(section: string) {
    setView('settings')
    focusOn(section)
  }

  const textEntry = editor && <TextEntry key={editor.id} editor={editor} onSave={saveText} onCancel={closeEditor} />

  const pageHeader = (
    <>
      <header className="lesson-settings-header">
        <span className="eyebrow">{'Lesson Plan'}</span>
        <h1 id="lesson-settings-title" tabIndex={-1}>{(view === 'review' ? 'Review lesson settings' : 'Lesson settings')}</h1>
        <p>{view === 'review' ? 'Check your settings, and return to any section to make changes.' : 'Start with learning goals or a theme, then add details for your lesson.'}</p>
      </header>
    </>
  )

  return (
    <div className="lesson-settings">
      <Button variant="ghost" onClick={onBack}><ArrowLeft size={18} />{'Back to tools'}</Button>
      {view === 'review' ? <>{pageHeader}<ReviewView settings={settings} onEdit={editSection} goalText={goalText} renderTopic={(topic) => <TopicDescription topic={topic} />} /></> : (
        <div className="lesson-settings-layout">
          {pageHeader}
          <aside className="lesson-section-nav" aria-labelledby="lesson-guide-title">
            <div className="lesson-guide-header">
              <h2 id="lesson-guide-title">Make the lesson fit your classroom</h2>
              <p>Work in three areas, in any order, to prepare settings for your lesson.</p>
            </div>
            <nav aria-label="Lesson settings sections">
              <ol>
                <li>
                  <a href="#lesson-learning-intent" onClick={(event) => { event.preventDefault(); focusOn('lesson-learning-intent') }}>
                    <span className="lesson-guide-number" aria-hidden="true">01</span>
                    <span><strong>Define learning intent</strong><span className="lesson-guide-description">Choose skills and goals, and add modules, themes or topics. Start with whichever is clearest.</span></span>
                  </a>
                </li>
                <li>
                  <a href="#lesson-participation" onClick={(event) => { event.preventDefault(); focusOn('lesson-participation') }}>
                    <span className="lesson-guide-number" aria-hidden="true">02</span>
                    <span><strong>Plan participation and evidence</strong><span className="lesson-guide-description">Choose shared activities and assessment types, then plan support or challenge for the whole class or learner groups.</span></span>
                  </a>
                </li>
                <li>
                  <a href="#lesson-context" onClick={(event) => { event.preventDefault(); focusOn('lesson-context') }}>
                    <span className="lesson-guide-number" aria-hidden="true">03</span>
                    <span><strong>Add materials and context</strong><span className="lesson-guide-description">Add a passage or select teaching materials, and set the year or form and lesson duration if needed.</span></span>
                  </a>
                </li>
              </ol>
            </nav>
          </aside>
          <div className="lesson-sections">
            <section className="lesson-start-section" aria-labelledby="lesson-start-title">
              <h2 id="lesson-start-title">Choose your starting point</h2>
              <p>Use a starting point below, or enter your settings directly.</p>
              <div className="lesson-start-actions">
                <Button id="lesson-start-goals" variant="default" size="lg" className="lesson-start-button" aria-labelledby="lesson-start-goals-label" aria-describedby="lesson-start-goals-description" aria-haspopup="dialog" disabled={Boolean(editor)} onClick={(event) => setGoalPicker({ trigger: event.currentTarget })}>
                  <Target size={24} aria-hidden="true" />
                  <span className="lesson-start-copy"><strong id="lesson-start-goals-label">Start with learning goals</strong><small id="lesson-start-goals-description">Browse curriculum learning goals.</small></span>
                  <ArrowRight size={20} aria-hidden="true" />
                </Button>
                <Button id="lesson-start-topic" variant="default" size="lg" className="lesson-start-button" aria-labelledby="lesson-start-topic-label" aria-describedby="lesson-start-topic-description" aria-haspopup="dialog" disabled={Boolean(editor)} onClick={(event) => setContextPicker({ trigger: event.currentTarget })}>
                  <BookOpen size={24} aria-hidden="true" />
                  <span className="lesson-start-copy"><strong id="lesson-start-topic-label">Start with a theme or topic</strong><small id="lesson-start-topic-description">Browse suggested modules and units.</small></span>
                  <ArrowRight size={20} aria-hidden="true" />
                </Button>
              </div>
            </section>
            {issues.length > 0 && (
              <section id="lesson-errors" className="lesson-error-summary" tabIndex={-1} aria-labelledby="lesson-errors-title">
                <h2 id="lesson-errors-title">{'Complete the required settings'}</h2>
                <ul>{issues.map((issue) => <li key={issue.field}><a href={`#lesson-${issue.field}`} onClick={(event) => { event.preventDefault(); focusOn(`lesson-${issue.field}`) }}>{issue.message}</a></li>)}</ul>
              </section>
            )}
            <section id="lesson-learning-intent" className="lesson-section" tabIndex={-1} aria-labelledby="lesson-intent-title">
              <header className="lesson-section-header">
                <h2 id="lesson-intent-title" className="lesson-numbered-heading"><span className="lesson-section-number" aria-hidden="true">01</span>Define learning intent</h2>
                <p>Set what students will learn and the topics they will explore.</p>
              </header>
              <section className="lesson-skill-goals" aria-labelledby="lesson-skill-goals-title">
                <h3 id="lesson-skill-goals-title">Skills and learning goals</h3>
                <p id="lesson-skill-goals-description">Select the skills for your lesson, then add at least one goal for each.</p>
              <fieldset id="lesson-skills" className="lesson-skill-selection" tabIndex={-1} aria-describedby="lesson-skill-goals-description">
                <legend>Skills <RequiredMark /></legend>
                <div className="lesson-skill-options">
                  {skills.map((skill) => <label key={skill} className="lesson-choice-card" data-selected={settings.skills.includes(skill)} htmlFor={`lesson-skill-${skill}`}><Checkbox id={`lesson-skill-${skill}`} checked={settings.skills.includes(skill)} onCheckedChange={(checked) => selectSkill(skill, checked === true)} />{skillLabels[skill]}</label>)}
                </div>
                {issues.filter((issue) => issue.field === 'skills').map((issue) => <FieldError key={issue.field}>{issue.message}</FieldError>)}
              </fieldset>
              {settings.skills.length === 0 && <p className="lesson-field-help">Learning goals will appear below for each selected skill.</p>}
              {settings.skills.map((skill) => (
                <section key={skill} id={`lesson-goals-${skill}`} className="lesson-goal-group" tabIndex={-1} aria-labelledby={`lesson-${skill}-title`}>
                  <h4 id={`lesson-${skill}-title`}>{skillLabels[skill]} learning goals <RequiredMark /></h4>
                  {settings.goals[skill].length === 0 && <p>{'No goals yet. Add a goal for this skill before reviewing.'}</p>}
                  <ul className="lesson-saved-list">
                    {settings.goals[skill].map((goal) => (
                      <li key={goal.id}>
                        <div><span className="lesson-item-kind">{(goal.kind === 'custom' ? 'Custom goal' : 'Curriculum learning goal')}</span><p>{goalText(goal)}</p>{goal.kind === 'source' && <SourceGoalDetails id={goal.id} />}</div>
                        <div className="lesson-item-actions">
                          {goal.kind === 'custom' && <Button id={`lesson-edit-goal-${goal.id}`} variant="ghost" size="sm" disabled={Boolean(editor)} aria-label={`${'Edit goal'}: ${goal.text}`} onClick={(event) => startEditor({ kind: 'goal', skill, id: goal.id, text: goal.text, editing: true }, event.currentTarget)}>{'Edit'}</Button>}
                          <Button variant="ghost" size="sm" disabled={Boolean(editor)} aria-label={`${'Remove goal'}: ${goalText(goal)}`} onClick={() => { onChange(removeGoal(settings, skill, goal.id)); focusOn(`lesson-goals-${skill}`) }}>{'Remove'}</Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="lesson-actions lesson-entry-actions">
                    <Button id={`lesson-browse-goals-${skill}`} className="lesson-entry-button" variant="outline" disabled={Boolean(editor)} onClick={(event) => setGoalPicker({ skill, trigger: event.currentTarget })}>{'Browse curriculum learning goals'}</Button>
                    {editor?.kind === 'goal' && editor.skill === skill ? null : <Button id={`lesson-add-goal-${skill}`} className="lesson-entry-button" variant="outline" disabled={Boolean(editor)} onClick={(event) => startEditor({ kind: 'goal', skill, id: crypto.randomUUID(), text: '', editing: false }, event.currentTarget)}><Plus size={16} />{'Add custom goal'}</Button>}
                  </div>
                  {editor?.kind === 'goal' && editor.skill === skill && textEntry}
                </section>
              ))}
              </section>
              <section id="lesson-topics" className="lesson-topic-group" tabIndex={-1} aria-labelledby="lesson-topics-title">
                <h3 id="lesson-topics-title">Modules, themes and topics <RequiredMark /></h3>
                {settings.topics.length === 0 && <p>{'No contexts yet. Browse suggested modules or add a teacher-written theme or topic.'}</p>}
                <ul className="lesson-saved-list lesson-topic-list">
                  {settings.topics.map((topic) => (
                    <li key={topic.id} id={`lesson-topic-${topic.id}`} tabIndex={-1}>
                      <div className="lesson-topic-heading">
                        <TopicDescription topic={topic} />
                        <div className="lesson-item-actions">
                          {topic.kind === 'custom' && <Button id={`lesson-edit-topic-${topic.id}`} variant="ghost" size="sm" disabled={Boolean(editor)} aria-label={`${'Edit topic'}: ${topic.text}`} onClick={(event) => startEditor({ kind: 'topic', id: topic.id, text: topic.text, editing: true }, event.currentTarget)}>{'Edit'}</Button>}
                          <Button variant="ghost" size="sm" disabled={Boolean(editor)} aria-label={`${'Remove context'}: ${topicLabel(topic)}`} onClick={(event) => requestTopicRemoval(topic, event.currentTarget)}>{'Remove context'}</Button>
                        </div>
                      </div>
                      <ul className="lesson-topic-children">
                        {topic.kind === 'source' && topic.unitIds.map((unit) => (
                          <li key={unit}><div><span className="lesson-item-kind">{'Curriculum unit'}</span><p>{unit}</p></div><Button variant="ghost" size="sm" disabled={Boolean(editor)} aria-label={`${'Remove unit'}: ${unit} - ${topicLabel(topic)}`} onClick={() => removeUnit(topic.moduleId, unit)}>{'Remove unit'}</Button></li>
                        ))}
                        {topic.subtopics.map((item) => (
                          <li key={item.id}>
                            <div><span className="lesson-item-kind">{'Custom subtopic'}</span><p>{item.text}</p></div>
                            <div className="lesson-item-actions">
                              <Button id={`lesson-edit-subtopic-${item.id}`} variant="ghost" size="sm" disabled={Boolean(editor)} aria-label={`${'Edit subtopic'}: ${item.text} - ${topicLabel(topic)}`} onClick={(event) => startEditor({ kind: 'subtopic', parentId: topic.id, id: item.id, text: item.text, editing: true }, event.currentTarget)}>{'Edit'}</Button>
                              <Button variant="ghost" size="sm" disabled={Boolean(editor)} aria-label={`${'Remove subtopic'}: ${item.text} - ${topicLabel(topic)}`} onClick={() => { onChange(removeCustomSubtopic(settings, topic.id, item.id)); focusOn(`lesson-topic-${topic.id}`) }}>{'Remove'}</Button>
                            </div>
                          </li>
                        ))}
                      </ul>
                      {editor?.kind === 'subtopic' && editor.parentId === topic.id ? textEntry : <Button id={`lesson-add-subtopic-${topic.id}`} variant="outline" disabled={Boolean(editor)} aria-label={`${'Add custom subtopic'}: ${topicLabel(topic)}`} onClick={(event) => startEditor({ kind: 'subtopic', parentId: topic.id, id: crypto.randomUUID(), text: '', editing: false }, event.currentTarget)}><Plus size={16} />{'Add custom subtopic'}</Button>}
                    </li>
                  ))}
                </ul>
                <div className="lesson-actions lesson-entry-actions">
                  <Button id="lesson-browse-contexts" className="lesson-entry-button" variant="outline" disabled={Boolean(editor)} onClick={(event) => setContextPicker({ trigger: event.currentTarget })}>{'Browse suggested modules'}</Button>
                  {editor?.kind !== 'topic' && <Button id="lesson-add-topic" className="lesson-entry-button" variant="outline" disabled={Boolean(editor)} onClick={(event) => startEditor({ kind: 'topic', id: crypto.randomUUID(), text: '', editing: false }, event.currentTarget)}><Plus size={16} />{'Add custom topic'}</Button>}
                </div>
                {editor?.kind === 'topic' && textEntry}
                {contextError && <FieldError role="alert">{contextError}</FieldError>}
                {issues.filter((issue) => issue.field === 'topics').map((issue) => <FieldError key={issue.field}>{issue.message}</FieldError>)}
              </section>
            </section>
            <section id="lesson-participation" className="lesson-section" tabIndex={-1}>
              <header className="lesson-section-header">
                <h2 className="lesson-numbered-heading"><span className="lesson-section-number" aria-hidden="true">02</span>Plan participation and evidence</h2>
                <p>Choose activities and assessments, then plan support and challenge for your learners.</p>
              </header>
              <ParticipationFields settings={settings} onChange={onChange} />
            </section>
            <section id="lesson-context" className="lesson-section" tabIndex={-1}>
              <header className="lesson-section-header">
                <h2 className="lesson-numbered-heading"><span className="lesson-section-number" aria-hidden="true">03</span>Add materials and context</h2>
                <p>Add teaching materials and, if needed, the year or form and lesson duration.</p>
              </header>
              <MaterialsFields settings={settings} onChange={onChange} />
            </section>
            <div className="lesson-actions">
              <Button onClick={review} disabled={Boolean(editor)}>{'Review settings'}</Button>
              {editor && <p>{'Save or cancel the current entry before reviewing.'}</p>}
            </div>
          </div>
        </div>
      )}
      {contextPicker && (
        <ContextPicker
          settings={settings}
          returnFocus={contextPicker.trigger}
          onCancel={() => setContextPicker(null)}
          onApply={(draft) => {
            const result = applySourceContexts(settings, draft.topics.filter((topic) => topic.kind === 'source'))
            if (!result.ok) return result.message
            onChange(result.settings)
            setContextError('')
            setContextPicker(null)
          }}
        />
      )}
      {goalPicker && (
        <GoalPicker
          settings={settings}
          initialSkill={goalPicker.skill}
          returnFocus={goalPicker.trigger}
          onCancel={() => setGoalPicker(null)}
          onApply={(draft) => {
            const result = applySourceGoalDraft(settings, draft)
            if (!result.ok) return result.message
            onChange(result.settings)
            setGoalPicker(null)
          }}
        />
      )}
      <ConfirmationDialog
        open={confirmation?.open ?? false}
        title={(confirmation?.kind === 'topic' ? 'Remove context and children?' : 'Remove skill and goals?')}
        description={`${confirmation?.label ?? ''}: ${(confirmation?.kind === 'topic' ? 'Removing this context will also remove its selected units and custom subtopics. Learning goals will not change.' : 'Removing this skill will also remove its learning goals. Shared lesson settings will not change.')}`}
        confirmLabel={(confirmation?.kind === 'topic' ? 'Remove context and children' : 'Remove skill and goals')}
        cancelLabel={'Cancel'}
        closeLabel={'Close'}
        returnFocus={confirmation?.trigger ?? null}
        fallbackFocusId={confirmation?.kind === 'topic' ? 'lesson-topics' : 'lesson-skills'}
        onCancel={() => setConfirmation((current) => current ? { ...current, open: false } : null)}
        onConfirm={() => {
          if (!confirmation) throw new Error('Cannot confirm removal without a selected skill or context.')
          if (confirmation.kind === 'skill') removeSkill(confirmation.skill)
          else onChange(removeTopic(settings, confirmation.id))
          setConfirmation({ ...confirmation, open: false })
        }}
      />
    </div>
  )
}
