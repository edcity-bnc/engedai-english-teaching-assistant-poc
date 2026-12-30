import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button, Checkbox, Field, FieldError, FieldGroup, FieldLabel, RadioGroup, RadioGroupItem, Textarea } from '@edcity-bnc/design-system'
import { ConfirmationDialog } from './ConfirmationDialog'
import { ReferenceInfo } from './ReferenceInfo'
import {
  activityOptions,
  assessmentOptions,
  challengeOptions,
  setActivityDetail,
  setActivitySelected,
  setAssessmentDetail,
  setAssessmentSelected,
  setParticipationMode,
  setWholeClassNeeds,
  supportOptions,
  addLearnerGroup,
  updateLearnerGroup,
  removeLearnerGroup,
  type ActivityId,
  type AssessmentId,
  type ChallengeId,
  type LearnerGroup,
  type LessonSettingsState,
  type ParticipationMode,
  type SupportId,
} from './model'

interface ParticipationFieldsProps {
  settings: LessonSettingsState
  onChange: (settings: LessonSettingsState) => void
}

type Confirmation =
  | { kind: 'activity'; id: ActivityId; label: string; trigger: HTMLElement | null; open: boolean }
  | { kind: 'assessment'; id: AssessmentId; label: string; trigger: HTMLElement | null; open: boolean }
  | { kind: 'group'; id: string; label: string; trigger: HTMLElement | null; open: boolean }
  | { kind: 'mode'; mode: ParticipationMode; label: string; trigger: HTMLElement | null; open: boolean }

function needsPopulated(settings: LessonSettingsState): boolean {
  const state = settings.participation
  if (state.mode === 'whole-class') {
    return state.wholeClass.support.length > 0 || state.wholeClass.challenge.length > 0 || state.wholeClass.notes.trim().length > 0
  }
  return state.groups.length > 0
}

export function ParticipationFields({ settings, onChange }: ParticipationFieldsProps) {
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const [operationError, setOperationError] = useState('')
  const [activityDetails, setActivityDetails] = useState<Partial<Record<ActivityId, boolean>>>({})
  const [assessmentDetails, setAssessmentDetails] = useState<Partial<Record<AssessmentId, boolean>>>({})
  const state = settings.participation

  function toggleActivity(id: ActivityId, selected: boolean, trigger: HTMLElement | null) {
    if (selected) {
      const result = setActivitySelected(settings, id, true)
      if (result.ok) { setActivityDetails((current) => ({ ...current, [id]: true })); setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
      return
    }
    const selection = settings.activities.find((item) => item.id === id)
    if (selection && (selection.presetDetails.length > 0 || selection.teacherDetail.trim())) {
      const option = activityOptions.find((item) => item.id === id)
      if (option) setConfirmation({ kind: 'activity', id, label: option.label, trigger, open: true })
    } else {
      const result = setActivitySelected(settings, id, false)
      if (result.ok) { setActivityDetails((current) => ({ ...current, [id]: false })); setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    }
  }

  function toggleAssessment(id: AssessmentId, selected: boolean, trigger: HTMLElement | null) {
    if (selected) {
      const result = setAssessmentSelected(settings, id, true)
      if (result.ok) { setAssessmentDetails((current) => ({ ...current, [id]: true })); setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
      return
    }
    const selection = settings.assessments.find((item) => item.id === id)
    if (selection?.teacherDetail.trim()) {
      const option = assessmentOptions.find((item) => item.id === id)
      if (option) setConfirmation({ kind: 'assessment', id, label: option.label, trigger, open: true })
    } else {
      const result = setAssessmentSelected(settings, id, false)
      if (result.ok) { setAssessmentDetails((current) => ({ ...current, [id]: false })); setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    }
  }

  function requestMode(mode: ParticipationMode, trigger: HTMLElement | null) {
    if (mode === state.mode) return
    if (needsPopulated(settings)) {
      setConfirmation({ kind: 'mode', mode, label: mode === 'whole-class' ? 'Whole class' : 'Learner groups', trigger, open: true })
    } else {
      const result = setParticipationMode(settings, mode)
      if (result.ok) { setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    }
  }

  function removeGroup(group: LearnerGroup, trigger: HTMLElement | null) {
    if (group.support.length || group.challenge.length || group.notes.trim()) {
      setConfirmation({ kind: 'group', id: group.id, label: group.name.trim() || 'Unnamed learner group', trigger, open: true })
    } else {
      const result = removeLearnerGroup(settings, group.id)
      if (result.ok) { setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    }
  }

  function confirm() {
    if (!confirmation) return
    if (confirmation.kind === 'activity') {
      const result = setActivitySelected(settings, confirmation.id, false)
      if (result.ok) { setActivityDetails((current) => ({ ...current, [confirmation.id]: false })); setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    } else if (confirmation.kind === 'assessment') {
      const result = setAssessmentSelected(settings, confirmation.id, false)
      if (result.ok) { setAssessmentDetails((current) => ({ ...current, [confirmation.id]: false })); setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    } else if (confirmation.kind === 'group') {
      const result = removeLearnerGroup(settings, confirmation.id)
      if (result.ok) { setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    } else {
      const result = setParticipationMode(settings, confirmation.mode)
      if (result.ok) { setOperationError(''); onChange(result.settings) }
      else setOperationError(result.message)
    }
    setConfirmation({ ...confirmation, open: false })
  }

  function renderChoiceLists(
    support: readonly SupportId[],
    challenge: readonly ChallengeId[],
    onSupport: (values: readonly SupportId[]) => void,
    onChallenge: (values: readonly ChallengeId[]) => void,
  ) {
    return (
      <>
        <fieldset className="lesson-choice-list">
          <legend>{'Support'}</legend>
          {supportOptions.map((option) => (
            <div key={option.id} className="lesson-option-row lesson-choice-card" data-selected={support.includes(option.id)}>
              <label className="lesson-picker-option">
              <Checkbox
                checked={support.includes(option.id)}
                onCheckedChange={(checked) => onSupport(checked === true ? [...support, option.id] : support.filter((id) => id !== option.id))}
              />
                <span>{option.label}</span>
              </label>
              <ReferenceInfo label={option.label} help={option.help} reference={option.anchor} />
            </div>
          ))}
        </fieldset>
        <fieldset className="lesson-choice-list">
          <legend>{'Challenge'}</legend>
          {challengeOptions.map((option) => (
            <div key={option.id} className="lesson-option-row lesson-choice-card" data-selected={challenge.includes(option.id)}>
              <label className="lesson-picker-option">
              <Checkbox
                checked={challenge.includes(option.id)}
                onCheckedChange={(checked) => onChallenge(checked === true ? [...challenge, option.id] : challenge.filter((id) => id !== option.id))}
              />
                <span>{option.label}</span>
              </label>
              <ReferenceInfo label={option.label} help={option.help} reference={option.anchor} />
            </div>
          ))}
        </fieldset>
      </>
    )
  }

  return (
    <div className="lesson-participation-fields">
      {operationError && <FieldError role="alert">{operationError}</FieldError>}
      <fieldset id="lesson-activities" className="lesson-choice-list" tabIndex={-1} aria-labelledby="lesson-activities-title">
        <legend id="lesson-activities-title">{'Activity types'}</legend>
        <p id="lesson-activity-options-description">Select activity types for the lesson. Use the arrows to show or hide optional details.</p>
        {activityOptions.map((option) => {
          const selection = settings.activities.find((item) => item.id === option.id)
          const expanded = activityDetails[option.id] ?? Boolean(selection)
          return (
            <div className="lesson-type-option lesson-choice-card" key={option.id} data-selected={Boolean(selection)} data-expanded={expanded}>
              <div className="lesson-option-row">
                <label className="lesson-picker-option">
                  <Checkbox checked={Boolean(selection)} aria-describedby="lesson-activity-options-description" onCheckedChange={(checked) => toggleActivity(option.id, checked === true, document.activeElement instanceof HTMLElement ? document.activeElement : null)} />
                  <span>{option.label}</span>
                </label>
                <Button type="button" variant="ghost" size="sm" className="lesson-details-toggle" aria-label={`${expanded ? 'Hide' : 'Show'} optional details for ${option.label}`} aria-expanded={expanded} aria-controls={`lesson-activity-${option.id}-details`} onClick={() => setActivityDetails((current) => ({ ...current, [option.id]: !expanded }))}>
                  <ChevronDown size={18} className="lesson-option-chevron" aria-hidden="true" />
                </Button>
                <ReferenceInfo label={option.label} reference={option.anchor} help={option.presets.length > 0 ? 'Preset suggestions come from curriculum references; your teacher-written wording remains separate.' : undefined} />
              </div>
                <div id={`lesson-activity-${option.id}-details`} className="lesson-detail-area" hidden={!expanded}>
                  {!selection && <p className="lesson-field-help">Select this activity type to edit its optional details.</p>}
                  {option.presets.length > 0 && (
                    <fieldset className="lesson-choice-list">
                      <legend>{'Optional preset details'}</legend>
                      {option.presets.map((preset) => (
                        <label key={preset.id} className="lesson-picker-option lesson-choice-card" data-selected={selection?.presetDetails.includes(preset.id) ?? false}>
                          <Checkbox
                            disabled={!selection}
                            checked={selection?.presetDetails.includes(preset.id) ?? false}
                            onCheckedChange={(checked) => {
                              if (!selection) throw new Error('Select the activity type before editing its preset details.')
                              const presets = checked === true
                                ? [...selection.presetDetails, preset.id]
                                : selection.presetDetails.filter((id) => id !== preset.id)
                              const result = setActivityDetail(settings, option.id, presets, selection.teacherDetail)
                              if (result.ok) { setOperationError(''); onChange(result.settings) }
                              else setOperationError(result.message)
                            }}
                          />
                          <span>{preset.label}</span>
                        </label>
                      ))}
                    </fieldset>
                  )}
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor={`lesson-${option.id}-detail`}>{'Teacher-written detail (optional)'}</FieldLabel>
                      <Textarea
                        id={`lesson-${option.id}-detail`}
                        rows={3}
                        disabled={!selection}
                        value={selection?.teacherDetail ?? ''}
                        onChange={(event) => {
                          if (!selection) throw new Error('Select the activity type before editing its teacher-written detail.')
                          const result = setActivityDetail(settings, option.id, selection.presetDetails, event.target.value)
                          if (result.ok) { setOperationError(''); onChange(result.settings) }
                          else setOperationError(result.message)
                        }}
                      />
                    </Field>
                  </FieldGroup>
                </div>
            </div>
          )
        })}
      </fieldset>

      <fieldset id="lesson-assessments" className="lesson-choice-list" tabIndex={-1} aria-labelledby="lesson-assessment-title">
        <legend id="lesson-assessment-title">{'Assessment types'}</legend>
        <p id="lesson-assessment-options-description">Choose how students will demonstrate their learning. Use the arrows to show or hide optional details.</p>
        {assessmentOptions.map((option) => {
          const selection = settings.assessments.find((item) => item.id === option.id)
          const expanded = assessmentDetails[option.id] ?? Boolean(selection)
          return (
            <div className="lesson-type-option lesson-choice-card" key={option.id} data-selected={Boolean(selection)} data-expanded={expanded}>
              <div className="lesson-option-row">
                <label className="lesson-picker-option">
                  <Checkbox checked={Boolean(selection)} aria-describedby="lesson-assessment-options-description" onCheckedChange={(checked) => toggleAssessment(option.id, checked === true, document.activeElement instanceof HTMLElement ? document.activeElement : null)} />
                  <span>{option.label}</span>
                </label>
                <Button type="button" variant="ghost" size="sm" className="lesson-details-toggle" aria-label={`${expanded ? 'Hide' : 'Show'} optional details for ${option.label}`} aria-expanded={expanded} aria-controls={`lesson-assessment-${option.id}-details`} onClick={() => setAssessmentDetails((current) => ({ ...current, [option.id]: !expanded }))}>
                  <ChevronDown size={18} className="lesson-option-chevron" aria-hidden="true" />
                </Button>
                <ReferenceInfo label={option.label} help={option.help} reference={option.anchor} />
              </div>
                <div id={`lesson-assessment-${option.id}-details`} className="lesson-detail-area" hidden={!expanded}>
                  {!selection && <p className="lesson-field-help">Select this assessment type to edit its optional details.</p>}
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor={`lesson-assessment-${option.id}-detail`}>{'Teacher-written detail (optional)'}</FieldLabel>
                      <Textarea
                        id={`lesson-assessment-${option.id}-detail`}
                        rows={3}
                        disabled={!selection}
                        value={selection?.teacherDetail ?? ''}
                        onChange={(event) => {
                          const result = setAssessmentDetail(settings, option.id, event.target.value)
                          if (result.ok) { setOperationError(''); onChange(result.settings) }
                          else setOperationError(result.message)
                        }}
                      />
                    </Field>
                  </FieldGroup>
                </div>
            </div>
          )
        })}
      </fieldset>

      <section id="lesson-learner-needs" className="lesson-learner-needs" tabIndex={-1}>
        <h3>{'Learner needs'}</h3>
        <p>Plan support and challenge for the whole class or for individual learner groups.</p>
        <RadioGroup aria-label={'Learner needs presentation'} value={state.mode} onValueChange={(value) => {
          if (value === 'whole-class' || value === 'learner-groups') requestMode(value, document.activeElement instanceof HTMLElement ? document.activeElement : document.getElementById('lesson-learner-needs'))
        }}>
          <label className="lesson-radio-option lesson-choice-card" data-selected={state.mode === 'whole-class'}><RadioGroupItem value="whole-class" />{'Whole class'}</label>
          <label className="lesson-radio-option lesson-choice-card" data-selected={state.mode === 'learner-groups'}><RadioGroupItem value="learner-groups" />{'Learner groups'}</label>
        </RadioGroup>
        {state.mode === 'whole-class' && (
          <div className="lesson-needs-area">
            {renderChoiceLists(
              state.wholeClass.support,
              state.wholeClass.challenge,
              (support) => {
                const result = setWholeClassNeeds(settings, { support })
                if (result.ok) { setOperationError(''); onChange(result.settings) }
                else setOperationError(result.message)
              },
              (challenge) => {
                const result = setWholeClassNeeds(settings, { challenge })
                if (result.ok) { setOperationError(''); onChange(result.settings) }
                else setOperationError(result.message)
              },
            )}
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="lesson-whole-class-notes">{'Optional notes'}</FieldLabel>
                <Textarea
                  id="lesson-whole-class-notes"
                  rows={3}
                  value={state.wholeClass.notes}
                  onChange={(event) => {
                    const result = setWholeClassNeeds(settings, { notes: event.target.value })
                      if (result.ok) { setOperationError(''); onChange(result.settings) }
                      else setOperationError(result.message)
                  }}
                />
              </Field>
            </FieldGroup>
          </div>
        )}
        {state.mode === 'learner-groups' && (
          <div className="lesson-needs-area">
            <div className="lesson-actions">
              <Button id="lesson-add-learner-group" variant="outline" onClick={() => {
                const nextNumber = state.groups.length + 1
                const result = addLearnerGroup(settings, { id: crypto.randomUUID(), name: `Learner group ${nextNumber}` })
                if (result.ok) { setOperationError(''); onChange(result.settings) }
                else setOperationError(result.message)
              }}>{'Add learner group'}</Button>
            </div>
            {state.groups.map((group) => (
              <section className="lesson-learner-group" key={group.id}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor={`lesson-group-name-${group.id}`}>{'Group name'}</FieldLabel>
                    <Textarea
                      id={`lesson-group-name-${group.id}`}
                      rows={1}
                      value={group.name}
                      onChange={(event) => {
                        const result = updateLearnerGroup(settings, group.id, { name: event.target.value })
                        if (result.ok) { setOperationError(''); onChange(result.settings) }
                        else setOperationError(result.message)
                      }}
                    />
                  </Field>
                </FieldGroup>
                {renderChoiceLists(
                  group.support,
                  group.challenge,
                  (support) => {
                    const result = updateLearnerGroup(settings, group.id, { support })
                    if (result.ok) { setOperationError(''); onChange(result.settings) }
                    else setOperationError(result.message)
                  },
                  (challenge) => {
                    const result = updateLearnerGroup(settings, group.id, { challenge })
                    if (result.ok) { setOperationError(''); onChange(result.settings) }
                    else setOperationError(result.message)
                  },
                )}
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor={`lesson-group-notes-${group.id}`}>{'Optional notes'}</FieldLabel>
                    <Textarea
                      id={`lesson-group-notes-${group.id}`}
                      rows={3}
                      value={group.notes}
                      onChange={(event) => {
                        const result = updateLearnerGroup(settings, group.id, { notes: event.target.value })
                        if (result.ok) { setOperationError(''); onChange(result.settings) }
                        else setOperationError(result.message)
                      }}
                    />
                  </Field>
                </FieldGroup>
                <Button variant="outline" aria-label={`${'Remove learner group'}: ${group.name.trim() || 'Unnamed learner group'}`} onClick={(event) => removeGroup(group, event.currentTarget)}>{'Remove group'}</Button>
              </section>
            ))}
          </div>
        )}
      </section>
      <ConfirmationDialog
        open={confirmation?.open ?? false}
        title={(confirmation?.kind === 'mode' ? 'Switch learner needs presentation?' : confirmation?.kind === 'group' ? 'Remove learner group?' : 'Clear optional details?')}
        description={confirmation?.kind === 'mode'
          ? `${'Switch to'} ${confirmation.label}: ${'This will clear the previous whole-class or learner-group needs. Shared goals, topics, activities and assessment will not change.'}`
          : confirmation?.kind === 'group'
            ? `${'Remove learner group'}: ${confirmation.label}. ${'This will clear its support, challenge and notes.'}`
            : `${'Clear'} ${confirmation?.label ?? ''}: ${'This will also clear its selected preset and teacher-written details.'}`}
        confirmLabel={(confirmation?.kind === 'mode' ? 'Switch and clear' : confirmation?.kind === 'group' ? 'Remove group' : 'Clear type and details')}
        cancelLabel={'Cancel'}
        closeLabel={'Close'}
        returnFocus={confirmation?.trigger ?? null}
        fallbackFocusId={confirmation?.kind === 'mode' ? 'lesson-learner-needs' : confirmation?.kind === 'group' ? 'lesson-add-learner-group' : 'lesson-participation'}
        onCancel={() => setConfirmation((current) => current ? { ...current, open: false } : null)}
        onConfirm={confirm}
      />
    </div>
  )
}
