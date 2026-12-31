import { useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { Button, Dialog, DialogClose, DialogContent, DialogTrigger } from '@edcity-bnc/design-system'
import { ArrowLeft } from 'lucide-react'
import { activities, emphases, flowSkills, goalOptions, sourceLinks, textTypeOptions, themeOptions, type FlowSkill, type Stage } from './input-flow-catalogue.ts'
import { goalCount, setCustomGoal, setFlowGoal, setFlowSkill, setFlowStage, toggleLimited, toggleTextType, type FlowState } from './input-flow-state.ts'
import './InputFlow.css'

const stages: { id: Stage; years: string }[] = [
  { id: 1, years: 'P1–P3' }, { id: 2, years: 'P4–P6' },
  { id: 3, years: 'S1–S3' }, { id: 4, years: 'S4–S6' },
]

function SourceLink({ href, children }: { href: string; children: string }) {
  return <a className="flow-source" href={href} target="_blank" rel="noreferrer">{children} <span aria-hidden="true">↗</span><span className="screen-reader-only"> (opens in a new tab)</span></a>
}

function ChoiceList({ label, options, selected, onChange, limit }: {
  label: string
  options: string[]
  selected: string[]
  onChange: (value: string, checked: boolean) => void
  limit?: number
}) {
  return (
    <fieldset className="flow-fieldset">
      <legend>{label}</legend>
      {limit && <p className="flow-hint" aria-live="polite">Choose up to {limit} · {selected.length} selected</p>}
      <div className="flow-choice-grid">
        {options.map((option) => {
          const checked = selected.includes(option)
          return <label className="flow-choice" data-selected={checked} key={option}>
            <input type="checkbox" checked={checked} disabled={Boolean(limit && !checked && selected.length >= limit)} onChange={(event) => onChange(option, event.currentTarget.checked)} />
            <span>{option}</span>
          </label>
        })}
      </div>
    </fieldset>
  )
}

export default function InputFlow({ state, setState, onBack }: {
  state: FlowState
  setState: Dispatch<SetStateAction<FlowState>>
  onBack: () => void
}) {
  const [textType, setTextType] = useState('')
  const [textTypeError, setTextTypeError] = useState('')
  const [textTypeSearch, setTextTypeSearch] = useState('')
  const [showReview, setShowReview] = useState(false)
  const textTypeDoneRef = useRef<HTMLButtonElement>(null)
  const selectedGoalCount = goalCount(state)
  const matchingTextTypes = textTypeOptions.filter((option) => option.toLocaleLowerCase().includes(textTypeSearch.trim().toLocaleLowerCase()))
  const validDuration = !state.duration.trim() || (/^[0-9]+$/.test(state.duration.trim()) && Number.isSafeInteger(Number(state.duration)) && Number(state.duration) > 0)
  const selectedGoals = [
    ...state.goals.map((id) => goalOptions.find((goal) => goal.id === id)?.text).filter((text): text is string => Boolean(text)),
    ...flowSkills.flatMap((skill) => state.customGoals[skill.id]?.trim() ? [`${skill.label}: ${state.customGoals[skill.id]?.trim()}`] : []),
  ]

  function addTextType() {
    const value = textType.trim()
    if (!value) {
      setTextTypeError('Enter a text type to add.')
    } else if (state.textTypes.some((item) => item.toLocaleLowerCase() === value.toLocaleLowerCase())) {
      setTextTypeError('This text type has already been added.')
    } else if (state.textTypes.length >= 2) {
      setTextTypeError('Choose no more than two text types.')
    } else {
      if (state.textTypes.length === 1) textTypeDoneRef.current?.focus()
      setState((current) => ({ ...current, textTypes: toggleTextType(current.textTypes, value, true) }))
      setTextType('')
      setTextTypeError('')
    }
  }

  function setCustom(skill: FlowSkill, value: string) {
    setState((current) => setCustomGoal(current, skill, value))
  }

  return (
    <div className="flow-shell">
      <button className="flow-back" type="button" onClick={onBack}><ArrowLeft size={18} /> Back to tools</button>
      <header className="flow-header">
        <p className="eyebrow">Lesson Plan</p>
        <h1>Plan a learning experience</h1>
        <p className="introduction">Explore a quicker way to set the focus for an English lesson plan. This is a clickable prototype, not an AI generator.</p>
      </header>

      <div className="flow-layout">
        <div className="flow-sections">
          <section className="card flow-card" aria-labelledby="flow-focus">
            <div className="flow-section-heading">
              <span className="flow-number">01</span>
              <div><h2 id="flow-focus">Learning focus</h2><p>Start with the key stage, then choose the focus of the lesson.</p></div>
            </div>

            <fieldset className="flow-fieldset">
              <legend>Key stage</legend>
              <div className="stage-options">
                {stages.map((stage) => <Button key={stage.id} type="button" className="stage-button" variant="outline" aria-pressed={state.stage === stage.id} onClick={() => setState((current) => setFlowStage(current, stage.id))}>
                  <strong>KS{stage.id}</strong><span>{stage.years}</span>
                </Button>)}
              </div>
            </fieldset>

            <fieldset className="flow-fieldset">
              <legend>Theme</legend>
              <p className="flow-hint">Illustrative themes for this prototype. <SourceLink href={sourceLinks.themes}>EDB themes, A104–A105</SourceLink></p>
              {!state.stage ? <p className="flow-empty">Choose a key stage to see theme examples.</p> : (
                <div className="chips">
                  {themeOptions[state.stage].map((theme) => <Button key={theme} type="button" variant="outline" className="chip" aria-pressed={state.theme === theme} onClick={() => setState((current) => ({ ...current, theme }))}>{theme}</Button>)}
                </div>
              )}
            </fieldset>

            <fieldset className="flow-fieldset">
              <legend>Language skills and knowledge</legend>
              <p className="flow-hint" aria-live="polite">Choose up to 2 · {state.skills.length} selected</p>
              <div className="flow-choice-grid">
                {flowSkills.map((skill) => {
                  const checked = state.skills.includes(skill.id)
                  return <label className="flow-choice" data-selected={checked} key={skill.id}>
                    <input type="checkbox" checked={checked} disabled={!checked && state.skills.length >= 2} onChange={(event) => {
                      const selected = event.currentTarget.checked
                      setState((current) => setFlowSkill(current, skill.id, selected))
                    }} /><span>{skill.label}</span>
                  </label>
                })}
              </div>
            </fieldset>

            <div className="flow-fieldset" aria-labelledby="flow-goals-title">
              <h3 id="flow-goals-title">Language learning goals</h3>
              <p className="flow-hint" aria-live="polite">Choose up to 2 in total, including teacher-entered goals · {selectedGoalCount} selected</p>
              {!state.skills.length && <p className="flow-empty">Choose language skills or knowledge to add learning goals.</p>}
              {state.skills.map((skill) => {
                const label = flowSkills.find((item) => item.id === skill)?.label
                if (!label) throw new Error(`Unknown skill: ${skill}`)
                const isPointerSkill = skill === 'reading' || skill === 'writing' || skill === 'speaking'
                const isPrimary = state.stage === 1 || state.stage === 2
                const options = goalOptions.filter((goal) => goal.skill === skill && goal.stage === state.stage)
                const dimensions = [...new Set(options.map((goal) => goal.dimension))]
                const custom = state.customGoals[skill] ?? ''
                return (
                  <section className="flow-goal-group" key={skill} aria-labelledby={`flow-goal-${skill}`}>
                    <div className="flow-goal-header">
                      <h4 id={`flow-goal-${skill}`}>{label}{state.stage && isPointerSkill ? ` · KS${state.stage}` : ''}</h4>
                      {isPointerSkill && state.stage && (isPrimary
                        ? <SourceLink href={sourceLinks.primaryGoals}>2025 primary curriculum, Appendix 5</SourceLink>
                        : <SourceLink href={sourceLinks.secondaryGoals[skill]}>2017 curriculum guide, Appendix 5</SourceLink>)}
                    </div>
                    {isPointerSkill && !state.stage && <p className="flow-hint">Choose a key stage to see illustrative examples.</p>}
                    {isPointerSkill && state.stage && <p className="flow-hint">Original examples inspired by the curriculum; not an exhaustive or official list.</p>}
                    {dimensions.map((dimension) => <fieldset className="flow-goal-dimension" key={dimension}>
                      <legend>{dimension}</legend>
                      {options.filter((goal) => goal.dimension === dimension).map((goal) => {
                        const checked = state.goals.includes(goal.id)
                        return <label className="flow-goal-option" key={goal.id}>
                          <input type="checkbox" checked={checked} disabled={!checked && selectedGoalCount >= 2} onChange={(event) => {
                            const selected = event.currentTarget.checked
                            setState((current) => setFlowGoal(current, goal.id, selected))
                          }} /><span>{goal.text}</span>
                        </label>
                      })}
                    </fieldset>)}
                    <label className="field flow-custom-goal">{isPointerSkill ? `Other ${label.toLowerCase()} goal` : `${label} learning goal`}
                      <input value={custom} disabled={!custom.trim() && selectedGoalCount >= 2} placeholder="Enter your own learning goal" onChange={(event) => setCustom(skill, event.currentTarget.value)} />
                    </label>
                  </section>
                )
              })}
            </div>

            <div className="flow-fieldset">
              <h3>Text types</h3>
              <p className="flow-hint" aria-live="polite">Choose up to 2 · {state.textTypes.length} selected. <SourceLink href={sourceLinks.textTypes}>EDB suggested text types, A14</SourceLink></p>
              <Dialog onOpenChange={(open) => {
                if (!open) { setTextTypeSearch(''); setTextTypeError('') }
              }}>
                <DialogTrigger asChild><Button type="button" variant="outline">Choose text types</Button></DialogTrigger>
                <DialogContent
                  className="flow-dialog"
                  title="Choose text types"
                  description="Choose up to 2, or add your own. Selections are applied immediately."
                  closeLabel="Close text type selector"
                  footer={<DialogClose asChild><Button ref={textTypeDoneRef} type="button">Done</Button></DialogClose>}
                >
                  <label className="field flow-text-search">Search text types
                    <input type="search" value={textTypeSearch} placeholder="Search examples" onChange={(event) => setTextTypeSearch(event.currentTarget.value)} />
                  </label>
                  <fieldset className="flow-fieldset flow-text-options">
                    <legend>Illustrative examples</legend>
                    <p className="flow-hint" aria-live="polite">{state.textTypes.length} of 2 selected</p>
                    <div className="flow-choice-grid">
                      {matchingTextTypes.map((option) => {
                        const checked = state.textTypes.some((item) => item.toLocaleLowerCase() === option.toLocaleLowerCase())
                        return <label className="flow-choice" data-selected={checked} key={option}>
                          <input type="checkbox" checked={checked} disabled={!checked && state.textTypes.length >= 2} onChange={(event) => {
                            const selected = event.currentTarget.checked
                            setState((current) => ({ ...current, textTypes: toggleTextType(current.textTypes, option, selected) }))
                            setTextTypeError('')
                          }} /><span>{option}</span>
                        </label>
                      })}
                    </div>
                    {!matchingTextTypes.length && <p className="flow-empty">No examples match your search. You can add your own below.</p>}
                  </fieldset>
                  <div className="flow-input-row">
                    <label className="field flow-grow">Add your own text type
                      <input value={textType} disabled={state.textTypes.length >= 2} placeholder="e.g. a comic" aria-invalid={Boolean(textTypeError)} aria-describedby={textTypeError ? 'flow-text-error' : undefined} onChange={(event) => { setTextType(event.currentTarget.value); setTextTypeError('') }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addTextType() } }} />
                    </label>
                    <Button type="button" variant="outline" disabled={state.textTypes.length >= 2} onClick={addTextType}>Add</Button>
                  </div>
                  {textTypeError && <p className="error" id="flow-text-error" role="alert">{textTypeError}</p>}
                </DialogContent>
              </Dialog>
              {state.textTypes.length > 0 && <ul className="flow-tags">
                {state.textTypes.map((type) => <li key={type}><span>{type}</span><button type="button" aria-label={`Remove text type: ${type}`} onClick={() => setState((current) => ({ ...current, textTypes: toggleTextType(current.textTypes, type, false) }))}>×</button></li>)}
              </ul>}
            </div>
          </section>

          <section className="card flow-card" aria-labelledby="flow-learning">
            <div className="flow-section-heading">
              <span className="flow-number">02</span>
              <div><h2 id="flow-learning">How students will learn</h2><p>Choose activities and curriculum emphases for the lesson.</p></div>
            </div>
            <ChoiceList label="Lesson activities" options={activities} selected={state.activities} limit={2} onChange={(value, checked) => setState((current) => ({ ...current, activities: toggleLimited(current.activities, value, checked) }))} />
            <ChoiceList label="Curriculum emphases" options={emphases} selected={state.emphases} limit={2} onChange={(value, checked) => setState((current) => ({ ...current, emphases: toggleLimited(current.emphases, value, checked) }))} />
          </section>

          <section className="card flow-card" aria-labelledby="flow-output">
            <div className="flow-section-heading">
              <span className="flow-number">03</span>
              <div><h2 id="flow-output">Lesson details</h2><p>Set the duration for your lesson plan.</p></div>
            </div>
            <label className="field flow-duration">Lesson duration (minutes)
              <input inputMode="numeric" value={state.duration} placeholder="e.g. 40" aria-invalid={!validDuration} aria-describedby={!validDuration ? 'flow-duration-error' : undefined} onChange={(event) => {
                const duration = event.currentTarget.value
                setState((current) => ({ ...current, duration }))
              }} />
            </label>
            {!validDuration && <p className="error" id="flow-duration-error" role="alert">Enter a positive whole number of minutes.</p>}
          </section>
        </div>

        <aside className="flow-summary card" aria-labelledby="flow-summary-title">
          <p className="eyebrow">Your selections</p>
          <h2 id="flow-summary-title">Lesson at a glance</h2>
          <dl>
            <div><dt>Key stage</dt><dd>{state.stage ? `KS${state.stage}` : 'Not selected'}</dd></div>
            <div><dt>Theme</dt><dd>{state.theme || 'Not selected'}</dd></div>
            <div><dt>Skills and knowledge</dt><dd>{state.skills.length ? state.skills.map((id) => flowSkills.find((skill) => skill.id === id)?.label).join(', ') : 'Not selected'}</dd></div>
            <div><dt>Learning goals</dt><dd>{selectedGoals.length ? selectedGoals.join('; ') : 'Not selected'}</dd></div>
            <div><dt>Text types</dt><dd>{state.textTypes.join(', ') || 'Not selected'}</dd></div>
            <div><dt>Activities</dt><dd>{state.activities.join(', ') || 'Not selected'}</dd></div>
            <div><dt>Curriculum emphases</dt><dd>{state.emphases.join(', ') || 'Not selected'}</dd></div>
            <div><dt>Duration</dt><dd>{state.duration && validDuration ? `${state.duration.trim()} minutes` : 'Not specified'}</dd></div>
            <div><dt>Output</dt><dd>Lesson plan</dd></div>
          </dl>
          <Button type="button" className="flow-review-button" disabled={!validDuration} onClick={() => setShowReview((current) => !current)}>{showReview ? 'Hide prototype review' : 'Review selections'}</Button>
          {showReview && <p className="flow-review" role="status">Your selections are shown above. This prototype does not generate or save a lesson plan.</p>}
        </aside>
      </div>
    </div>
  )
}
