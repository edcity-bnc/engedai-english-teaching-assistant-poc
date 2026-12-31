import { useRef, useState } from 'react'
import { Button, Checkbox, Field, FieldError, FieldLabel, Input } from '@edcity-bnc/design-system'
import { moduleSource, sourceModules, type SourceModule } from './catalogue'
import { ConfirmationDialog } from './ConfirmationDialog'
import { SelectionDialog } from './SelectionDialog'
import { ReferenceInfo } from './ReferenceInfo'
import { setSourceModuleSelected, setSourceUnitSelected, type LessonSettingsState } from './model'

export function SourceModuleDetails({ id }: { id: string; }) {
  const module = sourceModules.find((item) => item.id === id)
  if (!module) throw new Error(`Unknown source module: ${id}`)
  return (
    <ReferenceInfo label={`${module.name} - Key Stage ${module.stage}`} reference={`${moduleSource.title} - ${moduleSource.publisher} ${moduleSource.year} - Key Stage ${module.stage} - PDF page ${module.pdfPage}`} />
  )
}

interface ContextPickerProps {
  settings: LessonSettingsState
  returnFocus: HTMLElement
  onApply: (draft: LessonSettingsState) => string | undefined
  onCancel: () => void
}

export function ContextPicker({ settings, returnFocus, onApply, onCancel }: ContextPickerProps) {
  const [draft, setDraft] = useState(settings)
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState<{ moduleId: string; label: string; trigger: HTMLElement | null; open: boolean } | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const search = query.trim().toLocaleLowerCase()
  const selected = draft.topics.filter((topic) => topic.kind === 'source')
  const available = sourceModules.filter((module) => (!stage || String(module.stage) === stage) && (module.name.toLocaleLowerCase().includes(search) || module.units.some((unit) => unit.toLocaleLowerCase().includes(search))))

  function updateDraft(result: ReturnType<typeof setSourceModuleSelected>) {
    if (!result.ok) setError(result.message)
    else { setDraft(result.settings); setError('') }
  }

  function selectModule(module: SourceModule, include: boolean) {
    const parent = selected.find((topic) => topic.moduleId === module.id)
    if (!include && parent && (parent.unitIds.length || parent.subtopics.length)) {
      setConfirmation({ moduleId: module.id, label: `${module.name} - ${'Key Stage'} ${module.stage}`, trigger: document.activeElement instanceof HTMLElement ? document.activeElement : null, open: true })
    } else {
      updateDraft(setSourceModuleSelected(draft, module.id, include))
    }
  }

  return (
    <SelectionDialog
      title={'Choose suggested modules and units'}
      description={'Browse curriculum modules and units by key stage, not by lesson Year/Form. Select a module explicitly before choosing its units. Changes remain provisional until Apply; custom topics and learning goals stay unchanged.'}
      returnFocus={returnFocus}
      onInitialFocus={() => searchRef.current?.focus()}
      onCancel={onCancel}
      onApply={() => { const message = onApply(draft); if (message) setError(message) }}
    >
      {error && <FieldError role="alert">{error}</FieldError>}
      <div className="lesson-picker-layout">
        <div className="lesson-picker-browse">
          <Field>
            <FieldLabel htmlFor="lesson-context-search">{'Search curriculum module or unit names'}</FieldLabel>
            <Input ref={searchRef} id="lesson-context-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </Field>
          <Field>
            <FieldLabel htmlFor="lesson-context-stage">{'Browse by key stage'}</FieldLabel>
            <select id="lesson-context-stage" value={stage} onChange={(event) => setStage(event.target.value)}>
              <option value="">{'All key stages'}</option>
              {[1, 2, 3, 4].map((value) => <option key={value} value={value}>{'Key Stage'} {value}</option>)}
            </select>
          </Field>
          {available.length === 0 && <p role="status">{'No matching modules or units. Change or clear the search; selected contexts remain in the summary.'}</p>}
          {available.map((module) => {
            const parent = selected.find((topic) => topic.moduleId === module.id)
            return (
              <div key={module.id} className="lesson-picker-source-row">
                <label className="lesson-picker-option" htmlFor={`lesson-module-${module.id}`}>
                  <Checkbox id={`lesson-module-${module.id}`} checked={Boolean(parent)} onCheckedChange={(checked) => selectModule(module, checked === true)} />
                  <span id={`lesson-module-name-${module.id}`}><strong>{module.name}</strong><span className="lesson-item-kind"> - {'Key Stage'} {module.stage}</span></span>
                </label>
                <SourceModuleDetails id={module.id} />
                <details className="lesson-picker-unit-options" open={Boolean(parent) || Boolean(search)}>
                  <summary>{'Browse units (optional)'}: {module.units.length}</summary>
                  <fieldset className="lesson-picker-options" aria-labelledby={`lesson-module-name-${module.id} lesson-module-units-${module.id}`}>
                    <legend id={`lesson-module-units-${module.id}`}>{'Units (optional)'}</legend>
                    {!parent && <p className="lesson-picker-help">{'Select this module above to enable its units.'}</p>}
                    {module.units.map((unit, index) => (module.name.toLocaleLowerCase().includes(search) || unit.toLocaleLowerCase().includes(search)) && (
                      <label key={unit} className="lesson-picker-option lesson-choice-card" data-selected={parent?.unitIds.includes(unit) ?? false} htmlFor={`lesson-unit-${module.id}-${index}`}>
                        <Checkbox id={`lesson-unit-${module.id}-${index}`} disabled={!parent} checked={parent?.unitIds.includes(unit) ?? false} onCheckedChange={(checked) => updateDraft(setSourceUnitSelected(draft, module.id, unit, checked === true))} />
                        <span>{unit}</span>
                      </label>
                    ))}
                  </fieldset>
                </details>
              </div>
            )
          })}
        </div>
        <section className="lesson-picker-summary" aria-labelledby="lesson-context-selection-title">
          <div className="lesson-picker-summary-heading">
            <h3 id="lesson-context-selection-title">{'Provisional selections'}</h3>
            <p role="status">{'Modules selected'}: {selected.length}; {'Units selected'}: {selected.reduce((total, topic) => total + topic.unitIds.length, 0)}</p>
          </div>
          <div className="lesson-picker-summary-content">
            {selected.length === 0 && <p>{'No curriculum modules selected. You can add a custom topic in settings.'}</p>}
            <ul className="lesson-picker-selected-list">
              {selected.map((topic) => {
                const module = sourceModules.find((item) => item.id === topic.moduleId)
                if (!module) throw new Error(`Unknown source module: ${topic.moduleId}`)
                return (
                  <li key={topic.id}>
                    <h4>{module.name}</h4>
                    <span className="lesson-item-kind">{'Key Stage'} {module.stage}</span>
                    <SourceModuleDetails id={topic.moduleId} />
                    <ul className="lesson-picker-selected-list">
                      {topic.unitIds.map((unit) => <li key={unit}><p>{unit}</p><Button variant="outline" size="sm" aria-label={`${'Deselect unit'}: ${unit} - ${'Key Stage'} ${module.stage}`} onClick={() => updateDraft(setSourceUnitSelected(draft, topic.moduleId, unit, false))}>{'Deselect unit'}</Button></li>)}
                      {topic.subtopics.map((item) => <li key={item.id}><span className="lesson-item-kind">{'Custom subtopic'}</span><p>{item.text}</p></li>)}
                    </ul>
                    <Button variant="outline" size="sm" aria-label={`${'Deselect module'}: ${module.name} - ${'Key Stage'} ${module.stage}`} onClick={() => selectModule(module, false)}>{'Deselect module'}</Button>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      </div>
      <ConfirmationDialog
        open={confirmation?.open ?? false}
        title={'Remove provisional module and children?'}
        description={`${confirmation?.label ?? ''}: ${'This clears this module and its selected units and custom subtopics. Cancelling preserves them. Applied lesson settings remain unchanged until Apply.'}`}
        confirmLabel={'Remove module and children'}
        cancelLabel={'Cancel'}
        closeLabel={'Close'}
        returnFocus={confirmation?.trigger ?? null}
        fallbackFocusId="lesson-context-search"
        onCancel={() => setConfirmation((current) => current ? { ...current, open: false } : null)}
        onConfirm={() => {
          if (!confirmation) throw new Error('No provisional module selected for removal.')
          updateDraft(setSourceModuleSelected(draft, confirmation.moduleId, false))
          setConfirmation({ ...confirmation, open: false })
        }}
      />
    </SelectionDialog>
  )
}
