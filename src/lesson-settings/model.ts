import { sourceGoals, sourceModules } from './catalogue.ts'
import {
  activityOptions,
  assessmentOptions,
  challengeOptions,
  supportOptions,
  type ActivityId,
  type ActivityPresetId,
  type AssessmentId,
  type ChallengeId,
  type SupportId,
} from './participation-catalogue.ts'
export { createLessonSettings } from './state.ts'

export type { ActivityId, ActivityPresetId, AssessmentId, ChallengeId, SupportId }
export { activityOptions, assessmentOptions, challengeOptions, supportOptions }

export type Skill = 'reading' | 'writing' | 'speaking'

export type LessonGoal =
  | { kind: 'source'; id: string; text?: never }
  | { kind: 'custom'; id: string; text: string }

export interface CustomSubtopic {
  id: string
  text: string
}

export interface ActivitySelection {
  id: ActivityId
  presetDetails: ActivityPresetId[]
  teacherDetail: string
}

export interface AssessmentSelection {
  id: AssessmentId
  teacherDetail: string
}

export interface LearnerGroup {
  id: string
  name: string
  support: SupportId[]
  challenge: ChallengeId[]
  notes: string
}

export type ParticipationMode = 'whole-class' | 'learner-groups'

export interface ParticipationState {
  mode: ParticipationMode
  wholeClass: {
    support: SupportId[]
    challenge: ChallengeId[]
    notes: string
  }
  groups: LearnerGroup[]
}

export type LessonTopic =
  | { kind: 'source'; id: string; moduleId: string; unitIds: string[]; subtopics: CustomSubtopic[]; text?: never }
  | { kind: 'custom'; id: string; text: string; subtopics: CustomSubtopic[] }

export type SourceTopic = Extract<LessonTopic, { kind: 'source' }>

export interface LessonSettingsState {
  skills: Skill[]
  goals: Record<Skill, LessonGoal[]>
  topics: LessonTopic[]
  yearForm: string
  duration: string
  sourceText: string
  attachments: File[]
  activities: ActivitySelection[]
  assessments: AssessmentSelection[]
  participation: ParticipationState
}

export interface ValidationIssue {
  field: 'skills' | 'topics' | 'duration' | `goals-${Skill}`
  message: string
}

export type UpdateResult =
  | { ok: true; settings: LessonSettingsState }
  | { ok: false; message: string }

export const skills: readonly Skill[] = ['reading', 'writing', 'speaking']
export const skillLabels: Record<Skill, string> = {
  reading: 'Reading',
  writing: 'Writing',
  speaking: 'Speaking',
}

export function validateLessonSettings(settings: LessonSettingsState): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (settings.skills.length === 0) {
    issues.push({ field: 'skills', message: 'Select at least one skill.' })
  }
  for (const skill of settings.skills) {
    if (settings.goals[skill].length === 0) {
      issues.push({ field: `goals-${skill}`, message: `Add a goal for ${skillLabels[skill]} or remove the skill.` })
    }
  }
  if (settings.topics.length === 0) {
    issues.push({ field: 'topics', message: 'Add at least one module, theme or topic.' })
  }
  const durationError = validateDuration(settings.duration)
  if (durationError) {
    issues.push({ field: 'duration', message: durationError })
  }
  return issues
}

export function setSkillSelected(settings: LessonSettingsState, skill: Skill, selected: boolean): LessonSettingsState {
  return {
    ...settings,
    skills: selected
      ? settings.skills.includes(skill) ? settings.skills : [...settings.skills, skill]
      : settings.skills.filter((value) => value !== skill),
    goals: selected ? settings.goals : { ...settings.goals, [skill]: [] },
  }
}

export function saveCustomGoal(settings: LessonSettingsState, skill: Skill, goal: { id: string; text: string }): UpdateResult {
  const text = goal.text.trim()
  if (!text) return { ok: false, message: 'Enter a learning goal.' }
  if (!settings.skills.includes(skill)) return { ok: false, message: 'Select the skill before adding a goal.' }
  const existing = settings.goals[skill].find((item) => item.id === goal.id)
  if (existing?.kind === 'source') return { ok: false, message: 'Curriculum learning goals cannot be edited. Add a separate custom goal.' }
  const saved: LessonGoal = { kind: 'custom', id: goal.id, text }
  return {
    ok: true,
    settings: {
      ...settings,
      goals: {
        ...settings.goals,
        [skill]: existing
          ? settings.goals[skill].map((item) => item.id === goal.id ? saved : item)
          : [...settings.goals[skill], saved],
      },
    },
  }
}

export function removeGoal(settings: LessonSettingsState, skill: Skill, id: string): LessonSettingsState {
  return { ...settings, goals: { ...settings.goals, [skill]: settings.goals[skill].filter((goal) => goal.id !== id) } }
}

export function applySourceGoals(settings: LessonSettingsState, skill: Skill, ids: readonly string[]): UpdateResult {
  if (!settings.skills.includes(skill)) return { ok: false, message: 'Select the skill before choosing curriculum learning goals.' }
  const uniqueIds = [...new Set(ids)]
  if (uniqueIds.some((id) => !sourceGoals.some((goal) => goal.id === id && goal.skill === skill))) {
    return { ok: false, message: 'Choose valid curriculum learning goals for this skill.' }
  }
  return {
    ok: true,
    settings: {
      ...settings,
      goals: {
        ...settings.goals,
        [skill]: [...settings.goals[skill].filter((goal) => goal.kind === 'custom'), ...uniqueIds.map((id): LessonGoal => ({ kind: 'source', id }))],
      },
    },
  }
}

export function setSourceGoalSelected(settings: LessonSettingsState, skill: Skill, id: string, selected: boolean): UpdateResult {
  if (!sourceGoals.some((goal) => goal.id === id && goal.skill === skill)) {
    return { ok: false, message: 'Choose a valid curriculum learning goal for this skill.' }
  }
  const ids = settings.goals[skill].filter((goal) => goal.kind === 'source').map((goal) => goal.id)
  return applySourceGoals(settings, skill, selected ? [...ids, id] : ids.filter((value) => value !== id))
}

export function applySourceGoalDraft(settings: LessonSettingsState, draft: Pick<LessonSettingsState, 'skills' | 'goals'>): UpdateResult {
  if (settings.skills.some((skill) => !draft.skills.includes(skill))) {
    return { ok: false, message: 'Remove applied skills from settings, with confirmation where needed.' }
  }
  let next = settings
  for (const skill of new Set(draft.skills)) {
    const result = applySourceGoals(setSkillSelected(next, skill, true), skill, draft.goals[skill].filter((goal) => goal.kind === 'source').map((goal) => goal.id))
    if (!result.ok) return result
    next = result.settings
  }
  return { ok: true, settings: next }
}

export function saveCustomTopic(settings: LessonSettingsState, topic: { id: string; text: string }): UpdateResult {
  const text = topic.text.trim()
  if (!text) return { ok: false, message: 'Enter a theme or topic.' }
  const existing = settings.topics.find((item) => item.id === topic.id)
  if (existing?.kind === 'source') return { ok: false, message: 'Curriculum modules cannot be edited. Add a separate custom topic.' }
  const saved: LessonTopic = { kind: 'custom', id: topic.id, text, subtopics: existing?.subtopics ?? [] }
  return {
    ok: true,
    settings: {
      ...settings,
      topics: existing
        ? settings.topics.map((item) => item.id === topic.id ? saved : item)
        : [...settings.topics, saved],
    },
  }
}

export function setSourceModuleSelected(settings: LessonSettingsState, moduleId: string, selected: boolean): UpdateResult {
  const module = sourceModules.find((item) => item.id === moduleId)
  if (!module) return { ok: false, message: 'Choose a valid curriculum module.' }
  const existing = settings.topics.find((topic) => topic.id === moduleId)
  if (existing?.kind === 'custom') return { ok: false, message: 'A curriculum module cannot replace a custom topic.' }
  if (selected && existing) return { ok: true, settings }
  return {
    ok: true,
    settings: {
      ...settings,
      topics: selected
        ? [...settings.topics, { kind: 'source', id: moduleId, moduleId, unitIds: [], subtopics: [] }]
        : settings.topics.filter((topic) => topic.id !== moduleId),
    },
  }
}

export function setSourceUnitSelected(settings: LessonSettingsState, moduleId: string, unitId: string, selected: boolean): UpdateResult {
  const parent = settings.topics.find((topic) => topic.kind === 'source' && topic.moduleId === moduleId)
  if (!parent || parent.kind !== 'source') return { ok: false, message: 'Select the parent module before choosing its units.' }
  const module = sourceModules.find((item) => item.id === moduleId)
  if (!module?.units.includes(unitId)) return { ok: false, message: 'Choose a unit from this curriculum module.' }
  // Unit names identify units only within their source module and key stage.
  const unitIds = selected ? [...new Set([...parent.unitIds, unitId])] : parent.unitIds.filter((value) => value !== unitId)
  return { ok: true, settings: { ...settings, topics: settings.topics.map((topic) => topic.id === parent.id ? { ...parent, unitIds } : topic) } }
}

export function applySourceContexts(settings: LessonSettingsState, topics: readonly SourceTopic[]): UpdateResult {
  const modules = new Set<string>()
  for (const topic of topics) {
    const module = sourceModules.find((item) => item.id === topic.moduleId)
    if (!module || topic.id !== module.id || modules.has(module.id) || settings.topics.some((item) => item.kind === 'custom' && item.id === topic.id)) {
      return { ok: false, message: 'Choose distinct, valid curriculum modules.' }
    }
    if (topic.unitIds.some((unit) => !module.units.includes(unit))) return { ok: false, message: 'Selected units must belong to their selected curriculum module.' }
    if (topic.subtopics.some((item) => !item.text.trim()) || new Set(topic.subtopics.map((item) => item.id)).size !== topic.subtopics.length) {
      return { ok: false, message: 'Custom subtopics must have non-empty text and distinct identities.' }
    }
    modules.add(module.id)
  }
  return {
    ok: true,
    settings: {
      ...settings,
      topics: [
        ...settings.topics.filter((topic) => topic.kind === 'custom'),
        ...topics.map((topic) => ({ ...topic, unitIds: [...new Set(topic.unitIds)], subtopics: topic.subtopics.map((item) => ({ ...item })) })),
      ],
    },
  }
}

export function removeTopic(settings: LessonSettingsState, id: string): LessonSettingsState {
  return { ...settings, topics: settings.topics.filter((topic) => topic.id !== id) }
}

export function saveCustomSubtopic(settings: LessonSettingsState, parentId: string, subtopic: CustomSubtopic): UpdateResult {
  const parent = settings.topics.find((topic) => topic.id === parentId)
  if (!parent) return { ok: false, message: 'Select a parent module or topic before adding a subtopic.' }
  const text = subtopic.text.trim()
  if (!text) return { ok: false, message: 'Enter a subtopic.' }
  const saved = { id: subtopic.id, text }
  const subtopics = parent.subtopics.some((item) => item.id === subtopic.id)
    ? parent.subtopics.map((item) => item.id === subtopic.id ? saved : item)
    : [...parent.subtopics, saved]
  return { ok: true, settings: { ...settings, topics: settings.topics.map((topic) => topic.id === parentId ? { ...parent, subtopics } : topic) } }
}

export function removeCustomSubtopic(settings: LessonSettingsState, parentId: string, id: string): LessonSettingsState {
  return { ...settings, topics: settings.topics.map((topic) => topic.id === parentId ? { ...topic, subtopics: topic.subtopics.filter((item) => item.id !== id) } : topic) }
}

export function validateDuration(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  if (!/^\d+$/.test(trimmed) || Number(trimmed) <= 0) {
    return 'Enter a positive whole number of minutes, or leave it blank.'
  }
  return undefined
}

export function setDuration(settings: LessonSettingsState, duration: string): LessonSettingsState {
  return { ...settings, duration }
}

export function setYearForm(settings: LessonSettingsState, yearForm: string): LessonSettingsState {
  return { ...settings, yearForm }
}

export function setSourceText(settings: LessonSettingsState, sourceText: string): LessonSettingsState {
  return { ...settings, sourceText }
}

export function isAllowedAttachmentName(name: string): boolean {
  return /\.(pdf|docx|pptx|txt|png|jpe?g)$/i.test(name)
}

export type AttachmentUpdateResult =
  | { ok: true; settings: LessonSettingsState; accepted: readonly File[]; rejected: readonly File[] }
  | { ok: false; message: string }

export function addAttachments(settings: LessonSettingsState, files: readonly File[]): AttachmentUpdateResult {
  const accepted = files.filter((file) => isAllowedAttachmentName(file.name))
  const rejected = files.filter((file) => !isAllowedAttachmentName(file.name))
  if (accepted.length === 0 && rejected.length > 0) {
    return { ok: false, message: `Unsupported file format: ${rejected.map((file) => file.name).join(', ')}. Choose PDF, DOCX, PPTX, TXT, PNG, JPG or JPEG files.` }
  }
  return {
    ok: true,
    settings: { ...settings, attachments: [...settings.attachments, ...accepted] },
    accepted,
    rejected,
  }
}

export function removeAttachment(settings: LessonSettingsState, file: File): UpdateResult {
  if (!settings.attachments.includes(file)) return { ok: false, message: 'This selected file is no longer available.' }
  return { ok: true, settings: { ...settings, attachments: settings.attachments.filter((item) => item !== file) } }
}

export function setActivitySelected(settings: LessonSettingsState, id: ActivityId, selected: boolean): UpdateResult {
  const option = activityOptions.find((item) => item.id === id)
  if (!option) return { ok: false, message: 'Choose a valid activity type.' }
  if (selected) {
    if (settings.activities.some((item) => item.id === id)) return { ok: true, settings }
    return { ok: true, settings: { ...settings, activities: [...settings.activities, { id, presetDetails: [], teacherDetail: '' }] } }
  }
  return { ok: true, settings: { ...settings, activities: settings.activities.filter((item) => item.id !== id) } }
}

export function setActivityDetail(
  settings: LessonSettingsState,
  id: ActivityId,
  presetDetails: readonly ActivityPresetId[],
  teacherDetail: string,
): UpdateResult {
  const option = activityOptions.find((item) => item.id === id)
  if (!option) return { ok: false, message: 'Choose a valid activity type.' }
  if (!settings.activities.some((item) => item.id === id)) return { ok: false, message: 'Select the activity type before adding details.' }
  if (presetDetails.some((preset) => !option.presets.some((item) => item.id === preset))) {
    return { ok: false, message: 'Choose valid preset details for this activity type.' }
  }
  return {
    ok: true,
    settings: {
      ...settings,
      activities: settings.activities.map((item) => item.id === id
        ? { ...item, presetDetails: [...new Set(presetDetails)], teacherDetail }
        : item),
    },
  }
}

export function setAssessmentSelected(settings: LessonSettingsState, id: AssessmentId, selected: boolean): UpdateResult {
  if (!assessmentOptions.some((item) => item.id === id)) return { ok: false, message: 'Choose a valid assessment type.' }
  if (selected) {
    if (settings.assessments.some((item) => item.id === id)) return { ok: true, settings }
    return { ok: true, settings: { ...settings, assessments: [...settings.assessments, { id, teacherDetail: '' }] } }
  }
  return { ok: true, settings: { ...settings, assessments: settings.assessments.filter((item) => item.id !== id) } }
}

export function setAssessmentDetail(settings: LessonSettingsState, id: AssessmentId, teacherDetail: string): UpdateResult {
  if (!assessmentOptions.some((item) => item.id === id)) return { ok: false, message: 'Choose a valid assessment type.' }
  if (!settings.assessments.some((item) => item.id === id)) return { ok: false, message: 'Select the assessment type before adding details.' }
  return {
    ok: true,
    settings: {
      ...settings,
      assessments: settings.assessments.map((item) => item.id === id ? { ...item, teacherDetail } : item),
    },
  }
}

export function setParticipationMode(settings: LessonSettingsState, mode: ParticipationMode): UpdateResult {
  if (mode !== 'whole-class' && mode !== 'learner-groups') return { ok: false, message: 'Choose a valid learner needs presentation.' }
  if (settings.participation.mode === mode) return { ok: true, settings }
  return {
    ok: true,
    settings: {
      ...settings,
      participation: { mode, wholeClass: { support: [], challenge: [], notes: '' }, groups: [] },
    },
  }
}

export function setWholeClassNeeds(
  settings: LessonSettingsState,
  patch: { support?: readonly SupportId[]; challenge?: readonly ChallengeId[]; notes?: string },
): UpdateResult {
  if (settings.participation.mode !== 'whole-class') return { ok: false, message: 'Whole-class needs are inactive while learner groups are selected.' }
  if (patch.support?.some((id) => !supportOptions.some((item) => item.id === id))) return { ok: false, message: 'Choose valid support options.' }
  if (patch.challenge?.some((id) => !challengeOptions.some((item) => item.id === id))) return { ok: false, message: 'Choose valid challenge options.' }
  const current = settings.participation.wholeClass
  return {
    ok: true,
    settings: {
      ...settings,
      participation: {
        ...settings.participation,
        wholeClass: {
          support: patch.support ? [...new Set(patch.support)] : current.support,
          challenge: patch.challenge ? [...new Set(patch.challenge)] : current.challenge,
          notes: patch.notes === undefined ? current.notes : patch.notes,
        },
      },
    },
  }
}

export function addLearnerGroup(settings: LessonSettingsState, group: { id: string; name: string }): UpdateResult {
  if (settings.participation.mode !== 'learner-groups') return { ok: false, message: 'Learner groups are inactive while whole-class needs are selected.' }
  const name = group.name.trim()
  if (!name) return { ok: false, message: 'Enter a learner group name.' }
  if (settings.participation.groups.some((item) => item.id === group.id)) return { ok: false, message: 'Learner group identities must be distinct.' }
  return {
    ok: true,
    settings: {
      ...settings,
      participation: {
        ...settings.participation,
        groups: [...settings.participation.groups, { id: group.id, name, support: [], challenge: [], notes: '' }],
      },
    },
  }
}

export function updateLearnerGroup(
  settings: LessonSettingsState,
  id: string,
  patch: { name?: string; support?: readonly SupportId[]; challenge?: readonly ChallengeId[]; notes?: string },
): UpdateResult {
  if (settings.participation.mode !== 'learner-groups') return { ok: false, message: 'Learner groups are inactive while whole-class needs are selected.' }
  if (!settings.participation.groups.some((item) => item.id === id)) return { ok: false, message: 'This learner group is no longer available.' }
  if (patch.support?.some((support) => !supportOptions.some((item) => item.id === support))) return { ok: false, message: 'Choose valid support options.' }
  if (patch.challenge?.some((challenge) => !challengeOptions.some((item) => item.id === challenge))) return { ok: false, message: 'Choose valid challenge options.' }
  return {
    ok: true,
    settings: {
      ...settings,
      participation: {
        ...settings.participation,
        groups: settings.participation.groups.map((group) => group.id === id
          ? {
              ...group,
              name: patch.name === undefined ? group.name : patch.name,
              support: patch.support ? [...new Set(patch.support)] : group.support,
              challenge: patch.challenge ? [...new Set(patch.challenge)] : group.challenge,
              notes: patch.notes === undefined ? group.notes : patch.notes,
            }
          : group),
      },
    },
  }
}

export function removeLearnerGroup(settings: LessonSettingsState, id: string): UpdateResult {
  if (settings.participation.mode !== 'learner-groups') return { ok: false, message: 'Learner groups are inactive while whole-class needs are selected.' }
  if (!settings.participation.groups.some((group) => group.id === id)) return { ok: false, message: 'This learner group is no longer available.' }
  return { ok: true, settings: {
    ...settings,
    participation: { ...settings.participation, groups: settings.participation.groups.filter((group) => group.id !== id) },
  } }
}
