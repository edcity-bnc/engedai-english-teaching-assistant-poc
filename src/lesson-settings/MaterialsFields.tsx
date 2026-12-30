import { useRef, useState } from 'react'
import { Button, Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea } from '@edcity-bnc/design-system'
import { addAttachments, removeAttachment, setDuration, setSourceText, setYearForm, validateDuration, type LessonSettingsState } from './model'

interface MaterialsFieldsProps {
  settings: LessonSettingsState
  onChange: (settings: LessonSettingsState) => void
}

const attachmentKeys = new WeakMap<File, string>()
let attachmentKeyCounter = 0

function stableAttachmentKey(file: File): string {
  const existing = attachmentKeys.get(file)
  if (existing) return existing
  attachmentKeyCounter += 1
  const next = `lesson-attachment-${attachmentKeyCounter}`
  attachmentKeys.set(file, next)
  return next
}

function formatSize(size: number): string {
  if (size < 1024) return `${size} bytes`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function AttachmentDetails({ file }: { file: File }) {
  const extension = /\.([^.]+)$/.exec(file.name)
  const type = file.type || (extension ? extension[1].toUpperCase() : 'Browser file')
  return (
    <div>
      <p className="lesson-attachment-name">{file.name}</p>
      <p>Type: {type}</p>
      <p>Size: {formatSize(file.size)}</p>
      <p className="lesson-item-kind">Selected - not processed</p>
    </div>
  )
}

export function SelectedAttachments({ files, onRemove }: {
  files: File[]
  onRemove?: (file: File) => void
}) {
  return (
    <ul className="lesson-attachment-list">
      {files.map((file) => (
        <li key={stableAttachmentKey(file)}>
          <AttachmentDetails file={file} />
          {onRemove && <Button variant="outline" aria-label={`Remove selected file: ${file.name}`} onClick={() => onRemove(file)}>Remove</Button>}
        </li>
      ))}
    </ul>
  )
}

export function MaterialsFields({ settings, onChange }: MaterialsFieldsProps) {
  const [attachmentError, setAttachmentError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const durationError = validateDuration(settings.duration)
  const yearFormOptions = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6']

  return (
    <div className="lesson-materials-fields">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="lesson-source-text">{'Pasted material text (optional)'}</FieldLabel>
          <Textarea
            id="lesson-source-text"
            rows={6}
            value={settings.sourceText}
            onChange={(event) => onChange(setSourceText(settings, event.target.value))}
          />
          <FieldDescription>Paste a passage or other lesson material.</FieldDescription>
        </Field>
      </FieldGroup>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="lesson-attachments">{'Select material files (optional)'}</FieldLabel>
          <Input
            ref={fileRef}
            id="lesson-attachments"
            type="file"
            multiple
            accept=".pdf,.docx,.pptx,.txt,.png,.jpg,.jpeg"
            aria-invalid={Boolean(attachmentError)}
            aria-describedby={attachmentError ? 'lesson-attachments-error' : 'lesson-attachments-help'}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              const result = addAttachments(settings, files)
              if (!result.ok) {
                setAttachmentError(`${'Unsupported file format'}: ${files.map((file) => file.name).join(', ')}. ${'Choose PDF, DOCX, PPTX, TXT, PNG, JPG or JPEG files.'}`)
              } else {
                setAttachmentError(result.rejected.length
                  ? `${'Unsupported file format'}: ${result.rejected.map((file) => file.name).join(', ')}. ${'Choose PDF, DOCX, PPTX, TXT, PNG, JPG or JPEG files.'}`
                  : '')
                onChange(result.settings)
              }
              event.target.value = ''
            }}
          />
          <FieldDescription id="lesson-attachments-help">Accepted: PDF, DOCX, PPTX, TXT, PNG, JPG or JPEG.</FieldDescription>
          {attachmentError && <FieldError id="lesson-attachments-error" role="alert">{attachmentError}</FieldError>}
        </Field>
      </FieldGroup>

      {settings.attachments.length > 0 && (
        <SelectedAttachments files={settings.attachments} onRemove={(file) => {
          const result = removeAttachment(settings, file)
          if (result.ok) onChange(result.settings)
          else setAttachmentError(result.message)
        }} />
      )}

      <div className="lesson-practical-grid">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="lesson-year-form">{'Year/Form (optional)'}</FieldLabel>
            <Select value={settings.yearForm || 'unspecified'} onValueChange={(value) => onChange(setYearForm(settings, value === 'unspecified' ? '' : value))}>
              <SelectTrigger id="lesson-year-form"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="unspecified">{'Unspecified'}</SelectItem>
                {yearFormOptions.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}
              </SelectContent>
            </Select>
            <FieldDescription>Choose a year or form, or leave unspecified.</FieldDescription>
          </Field>
        </FieldGroup>
        <FieldGroup>
          <Field data-invalid={Boolean(durationError)}>
            <FieldLabel htmlFor="lesson-duration">{'Lesson duration (minutes)'}</FieldLabel>
            <Input
              id="lesson-duration"
              type="text"
              inputMode="numeric"
              value={settings.duration}
              aria-invalid={Boolean(durationError)}
              aria-describedby={durationError ? 'lesson-duration-error' : 'lesson-duration-help'}
              onChange={(event) => onChange(setDuration(settings, event.target.value))}
            />
            <FieldDescription id="lesson-duration-help">{'Optional. Enter positive whole minutes, or leave blank.'}</FieldDescription>
            {durationError && <FieldError id="lesson-duration-error" role="alert">{durationError}</FieldError>}
          </Field>
        </FieldGroup>
      </div>

      <p className="lesson-field-help">Reloading this page clears your settings and file selections.</p>
    </div>
  )
}
