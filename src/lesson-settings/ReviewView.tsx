import type { ReactNode } from 'react'
import { Button } from '@edcity-bnc/design-system'
import { SourceGoalDetails } from './GoalPicker'
import { SelectedAttachments } from './MaterialsFields'
import { ReferenceInfo } from './ReferenceInfo'
import {
  activityOptions, assessmentOptions, challengeOptions, skillLabels, supportOptions,
  type LessonGoal, type LessonSettingsState, type LessonTopic,
} from './model'

interface ReviewViewProps {
  settings: LessonSettingsState
  onEdit: (section: string) => void
  goalText: (goal: LessonGoal) => string
  renderTopic: (topic: LessonTopic) => ReactNode
}

function findOption<T extends { id: string }>(options: readonly T[], id: string): T {
  const option = options.find((item) => item.id === id)
  if (!option) throw new Error(`Unknown lesson review option: ${id}`)
  return option
}

function NeedsSummary({ needs }: { needs: LessonSettingsState['participation']['wholeClass'] }) {
  return (
    <dl className="lesson-review-values">
      <div>
        <dt>Support</dt>
        <dd>{needs.support.length ? <ul>{needs.support.map((id) => {
          const option = findOption(supportOptions, id)
          return <li key={id}><div className="lesson-option-row"><span className="lesson-option-text">{option.label}</span><ReferenceInfo label={option.label} help={option.help} reference={option.anchor} /></div></li>
        })}</ul> : 'No support selected.'}</dd>
      </div>
      <div>
        <dt>Challenge</dt>
        <dd>{needs.challenge.length ? <ul>{needs.challenge.map((id) => {
          const option = findOption(challengeOptions, id)
          return <li key={id}><div className="lesson-option-row"><span className="lesson-option-text">{option.label}</span><ReferenceInfo label={option.label} help={option.help} reference={option.anchor} /></div></li>
        })}</ul> : 'No challenge selected.'}</dd>
      </div>
      <div><dt>Notes</dt><dd className="lesson-review-text">{needs.notes.trim() ? needs.notes : 'No notes provided.'}</dd></div>
    </dl>
  )
}

export function ReviewView({ settings, onEdit, goalText, renderTopic }: ReviewViewProps) {
  return (
    <div className="lesson-sections">
      <section className="lesson-section" aria-labelledby="review-intent-title">
        <header className="lesson-section-header">
          <div className="lesson-section-heading">
            <h2 id="review-intent-title">Learning intent</h2>
            <Button variant="outline" onClick={() => onEdit('lesson-skills')}>Edit learning intent</Button>
          </div>
        </header>
        {settings.skills.map((skill) => (
          <div key={skill}>
            <h3>{skillLabels[skill]}</h3>
            <ul className="lesson-review-list">
              {settings.goals[skill].map((goal) => (
                <li key={goal.id}>
                  <span className="lesson-review-text">{goalText(goal)}</span>
                  <span className="lesson-item-kind">{goal.kind === 'custom' ? 'Custom goal' : 'Curriculum learning goal'}</span>
                  {goal.kind === 'source' && <SourceGoalDetails id={goal.id} />}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="lesson-section-heading">
          <h3>Modules, themes and topics</h3>
          <Button variant="outline" onClick={() => onEdit('lesson-topics')}>Edit modules and topics</Button>
        </div>
        <ul className="lesson-review-list">{settings.topics.map((topic) => (
          <li key={topic.id}>
            {renderTopic(topic)}
            {topic.kind === 'source' && topic.unitIds.length === 0 && <p className="lesson-item-kind">No units selected.</p>}
            {topic.subtopics.length === 0 && <p className="lesson-item-kind">No custom subtopics added.</p>}
            <ul>
              {topic.kind === 'source' && topic.unitIds.map((unit) => <li key={unit}>{unit}<span className="lesson-item-kind">Curriculum unit</span></li>)}
              {topic.subtopics.map((item) => <li key={item.id}><span className="lesson-review-text">{item.text}</span><span className="lesson-item-kind">Custom subtopic</span></li>)}
            </ul>
          </li>
        ))}</ul>
      </section>
      <section className="lesson-section" aria-labelledby="review-participation-title">
        <header className="lesson-section-header">
          <h2 id="review-participation-title">Activities and assessment</h2>
          <p>These choices are shared across the lesson, including when planning for learner groups.</p>
        </header>
        <div className="lesson-section-heading">
          <h3>Activity types</h3>
          <Button variant="outline" onClick={() => onEdit('lesson-activities')}>Edit activities</Button>
        </div>
        {settings.activities.length === 0 ? <p>No activities selected.</p> : (
          <ul className="lesson-review-list">{settings.activities.map((selection) => {
            const option = findOption(activityOptions, selection.id)
            return (
              <li key={selection.id}>
                <div className="lesson-option-row"><strong className="lesson-option-text">{option.label}</strong><ReferenceInfo label={option.label} reference={option.anchor} /></div>
                {selection.presetDetails.length > 0 && <ul>{selection.presetDetails.map((id) => <li key={id}>{findOption(option.presets, id).label}<span className="lesson-item-kind">Curriculum-based suggestion</span></li>)}</ul>}
                {selection.teacherDetail.trim() && <p className="lesson-review-text">{selection.teacherDetail}<span className="lesson-item-kind">Teacher-written detail</span></p>}
                {!selection.presetDetails.length && !selection.teacherDetail.trim() && <p className="lesson-item-kind">No optional details provided.</p>}
              </li>
            )
          })}</ul>
        )}
        <div className="lesson-section-heading">
          <h3>Assessment types</h3>
          <Button variant="outline" onClick={() => onEdit('lesson-assessments')}>Edit assessments</Button>
        </div>
        {settings.assessments.length === 0 ? <p>No assessments selected.</p> : (
          <ul className="lesson-review-list">{settings.assessments.map((selection) => {
            const option = findOption(assessmentOptions, selection.id)
            return (
              <li key={selection.id}>
                <div className="lesson-option-row"><strong className="lesson-option-text">{option.label}</strong><ReferenceInfo label={option.label} help={option.help} reference={option.anchor} /></div>
                {selection.teacherDetail.trim() ? <p className="lesson-review-text">{selection.teacherDetail}<span className="lesson-item-kind">Teacher-written detail</span></p> : <p className="lesson-item-kind">No optional details provided.</p>}
              </li>
            )
          })}</ul>
        )}
      </section>
      <section className="lesson-section" aria-labelledby="review-needs-title">
        <header className="lesson-section-header">
          <div className="lesson-section-heading">
            <h2 id="review-needs-title">Learner needs</h2>
            <Button variant="outline" onClick={() => onEdit('lesson-learner-needs')}>Edit learner needs</Button>
          </div>
          <p>Check the support and challenge planned for your learners.</p>
        </header>
        {settings.participation.mode === 'whole-class' ? (
          <><h3>Whole class</h3><NeedsSummary needs={settings.participation.wholeClass} /></>
        ) : (
          <>
            <h3>Learner groups</h3>
            {settings.participation.groups.length === 0 && <p>No learner groups added.</p>}
            {settings.participation.groups.map((group) => (
              <div className="lesson-review-group" key={group.id}>
                <h4 className="lesson-review-text">{group.name.trim() ? group.name : 'Unnamed learner group'}</h4>
                <NeedsSummary needs={group} />
              </div>
            ))}
          </>
        )}
      </section>
      <section className="lesson-section" aria-labelledby="review-materials-title">
        <header className="lesson-section-header">
          <div className="lesson-section-heading">
            <h2 id="review-materials-title">Materials</h2>
            <Button variant="outline" onClick={() => onEdit('lesson-source-text')}>Edit materials</Button>
          </div>
        </header>
        <h3>Pasted material text</h3>
        <p className="lesson-review-text">{settings.sourceText.trim() ? settings.sourceText : 'No material text provided.'}</p>
        <div className="lesson-section-heading">
          <h3>Selected files</h3>
          <Button variant="outline" onClick={() => onEdit('lesson-attachments')}>Edit selected files</Button>
        </div>
        {settings.attachments.length === 0 ? <p>No files selected.</p> : (
          <SelectedAttachments files={settings.attachments} />
        )}
      </section>
      <section className="lesson-section" aria-labelledby="review-context-title">
        <header className="lesson-section-header">
          <div className="lesson-section-heading">
            <h2 id="review-context-title">Practical context</h2>
            <Button variant="outline" onClick={() => onEdit('lesson-year-form')}>Edit practical context</Button>
          </div>
        </header>
        <dl className="lesson-review-values">
          <div><dt>Year/Form</dt><dd>{settings.yearForm || 'Not specified.'}</dd></div>
          <div><dt>Lesson duration</dt><dd>{settings.duration.trim() ? `${settings.duration.trim()} minutes` : 'Not specified.'}</dd></div>
        </dl>
      </section>
      <p className="lesson-field-help">Reloading this page clears your settings and file selections.</p>
      <div className="lesson-actions">
        <Button variant="outline" onClick={() => onEdit('lesson-settings-title')}>Back to settings</Button>
      </div>
    </div>
  )
}
