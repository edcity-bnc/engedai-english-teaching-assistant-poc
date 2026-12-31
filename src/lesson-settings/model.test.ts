/// <reference types="node" />

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatSourceGoalText, sourceGoals } from './catalogue.ts'
import {
  applySourceGoalDraft,
  applySourceGoals,
  applySourceContexts,
  createLessonSettings,
  removeGoal,
  removeTopic,
  removeCustomSubtopic,
  saveCustomGoal,
  saveCustomTopic,
  saveCustomSubtopic,
  setSkillSelected,
  setSourceGoalSelected,
  setSourceModuleSelected,
  setSourceUnitSelected,
  validateLessonSettings,
  isAllowedAttachmentName,
  setActivitySelected,
  setActivityDetail,
  setAssessmentSelected,
  setAssessmentDetail,
  setParticipationMode,
  addLearnerGroup,
  updateLearnerGroup,
  removeLearnerGroup,
  setDuration,
  validateDuration,
  addAttachments,
  removeAttachment,
  setWholeClassNeeds,
} from './model.ts'

test('source examples start with a capital for display without changing their wording', () => {
  for (const goal of sourceGoals) {
    const displayed = formatSourceGoalText(goal.text)
    assert.match(displayed, /^[A-Z]/)
    assert.equal(displayed.slice(1), goal.text.slice(1))
  }
  assert.equal(formatSourceGoalText(''), '')
  assert.equal(formatSourceGoalText('Already capitalised'), 'Already capitalised')
})

test('review explains missing skills and context without inventing defaults', () => {
  const settings = createLessonSettings()
  assert.deepEqual(validateLessonSettings(settings).map((issue) => issue.field), ['skills', 'topics'])
  assert.deepEqual(settings.skills, [])
  assert.deepEqual(settings.topics, [])
  assert.equal(settings.yearForm, '')
  assert.equal(settings.duration, '')
})

test('custom-only goals and a custom topic satisfy the minimum with optional settings omitted', () => {
  let settings = setSkillSelected(createLessonSettings(), 'reading', true)
  const goal = saveCustomGoal(settings, 'reading', { id: 'goal-1', text: '  Explain a character choice.  ' })
  if (!goal.ok) throw new Error(goal.message)
  settings = goal.settings
  const topic = saveCustomTopic(settings, { id: 'topic-1', text: '  Friendship  ' })
  if (!topic.ok) throw new Error(topic.message)
  assert.deepEqual(validateLessonSettings(topic.settings), [])
  assert.deepEqual(topic.settings.goals.reading, [{ kind: 'custom', id: 'goal-1', text: 'Explain a character choice.' }])
  assert.equal(topic.settings.topics[0]?.text, 'Friendship')
})

test('every selected skill needs a goal even if another skill is complete', () => {
  let settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings = setSkillSelected(settings, 'writing', true)
  const goal = saveCustomGoal(settings, 'reading', { id: 'goal-1', text: 'Find evidence.' })
  if (!goal.ok) throw new Error(goal.message)
  const topic = saveCustomTopic(goal.settings, { id: 'topic-1', text: 'School life' })
  if (!topic.ok) throw new Error(topic.message)
  assert.deepEqual(validateLessonSettings(topic.settings).map((issue) => issue.field), ['goals-writing'])
})

test('review reports missing goals and invalid duration together without replacing teacher input', () => {
  let settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings = setSkillSelected(settings, 'speaking', true)
  const goal = saveCustomGoal(settings, 'reading', { id: 'reading-goal', text: 'Find evidence.' })
  if (!goal.ok) throw new Error(goal.message)
  const topic = saveCustomTopic(goal.settings, { id: 'topic', text: 'School life' })
  if (!topic.ok) throw new Error(topic.message)
  settings = setDuration(topic.settings, '4.5')
  assert.deepEqual(validateLessonSettings(settings).map((issue) => issue.field), ['goals-speaking', 'duration'])
  assert.equal(settings.duration, '4.5')
  assert.deepEqual(settings.goals.speaking, [])
  settings = setDuration(settings, '')
  assert.deepEqual(validateLessonSettings(settings).map((issue) => issue.field), ['goals-speaking'])
  const speaking = saveCustomGoal(settings, 'speaking', { id: 'speaking-goal', text: 'Explain a character choice.' })
  if (!speaking.ok) throw new Error(speaking.message)
  assert.deepEqual(validateLessonSettings(speaking.settings), [])
})

test('editing a custom goal preserves the original state and other skill goals', () => {
  let settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings = setSkillSelected(settings, 'writing', true)
  const added = saveCustomGoal(settings, 'reading', { id: 'goal-1', text: 'Find information.' })
  if (!added.ok) throw new Error(added.message)
  const edited = saveCustomGoal(added.settings, 'reading', { id: 'goal-1', text: 'Find supporting details.' })
  if (!edited.ok) throw new Error(edited.message)
  assert.equal(added.settings.goals.reading[0]?.text, 'Find information.')
  assert.equal(edited.settings.goals.reading[0]?.text, 'Find supporting details.')
  assert.deepEqual(edited.settings.goals.writing, [])
})

test('empty custom-goal edits fail explicitly without altering saved text', () => {
  const settings = setSkillSelected(createLessonSettings(), 'reading', true)
  const added = saveCustomGoal(settings, 'reading', { id: 'goal-1', text: 'Find evidence.' })
  if (!added.ok) throw new Error(added.message)
  const result = saveCustomGoal(added.settings, 'reading', { id: 'goal-1', text: ' \n ' })
  assert.equal(result.ok, false)
  if (result.ok) throw new Error('Empty text was accepted')
  assert.match(result.message, /goal/i)
  assert.equal(added.settings.goals.reading[0]?.text, 'Find evidence.')
})

test('custom-goal editing cannot overwrite a source pointer', () => {
  const settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings.goals.reading = [{ kind: 'source', id: 'R03' }]
  const result = saveCustomGoal(settings, 'reading', { id: 'R03', text: 'Rewritten pointer' })
  assert.equal(result.ok, false)
  if (result.ok) throw new Error('Source text was overwritten')
  assert.match(result.message, /LPF/i)
  assert.deepEqual(settings.goals.reading, [{ kind: 'source', id: 'R03' }])
})

test('removing the last goal retains its skill and explains the review requirement', () => {
  const settings = setSkillSelected(createLessonSettings(), 'reading', true)
  const added = saveCustomGoal(settings, 'reading', { id: 'goal-1', text: 'Find evidence.' })
  if (!added.ok) throw new Error(added.message)
  const removed = removeGoal(added.settings, 'reading', 'goal-1')
  assert.deepEqual(removed.skills, ['reading'])
  assert.deepEqual(removed.goals.reading, [])
  assert.ok(validateLessonSettings(removed).some((issue) => issue.field === 'goals-reading'))
})

test('confirmed skill removal clears only that skill and does not restore inactive goals', () => {
  let settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings = setSkillSelected(settings, 'writing', true)
  const added = saveCustomGoal(settings, 'reading', { id: 'goal-1', text: 'Find evidence.' })
  if (!added.ok) throw new Error(added.message)
  const removed = setSkillSelected(added.settings, 'reading', false)
  assert.deepEqual(removed.skills, ['writing'])
  assert.deepEqual(removed.goals.reading, [])
  assert.deepEqual(setSkillSelected(removed, 'reading', true).goals.reading, [])
})

test('empty custom topics fail explicitly', () => {
  const result = saveCustomTopic(createLessonSettings(), { id: 'topic-1', text: '   ' })
  assert.equal(result.ok, false)
  if (result.ok) throw new Error('Empty topic was accepted')
  assert.match(result.message, /topic/i)
})

test('applying cross-milestone pointers replaces only source choices and preserves custom and other-skill goals', () => {
  let settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings = setSkillSelected(settings, 'writing', true)
  settings.goals.reading = [{ kind: 'source', id: 'R01' }, { kind: 'custom', id: 'custom-1', text: 'Find evidence.' }]
  settings.goals.writing = [{ kind: 'source', id: 'W04' }]
  const result = applySourceGoals(settings, 'reading', ['R03', 'R04', 'R03'])
  if (!result.ok) throw new Error(result.message)
  assert.deepEqual(result.settings.goals.reading, [
    { kind: 'custom', id: 'custom-1', text: 'Find evidence.' },
    { kind: 'source', id: 'R03' }, { kind: 'source', id: 'R04' },
  ])
  assert.deepEqual(result.settings.goals.writing, settings.goals.writing)
  assert.deepEqual(settings.goals.reading.map((goal) => goal.id), ['R01', 'custom-1'])
})

test('source choices reject unknown or wrong-skill IDs and require explicit skill selection', () => {
  const settings = setSkillSelected(createLessonSettings(), 'reading', true)
  for (const ids of [['missing'], ['W04']]) {
    const result = applySourceGoals(settings, 'reading', ids)
    assert.equal(result.ok, false)
  }
  assert.equal(applySourceGoals(createLessonSettings(), 'reading', ['R03']).ok, false)
  assert.deepEqual(settings.goals.reading, [])
})

test('provisional pointer changes are immutable and clearing all pointers retains the skill', () => {
  const settings = setSkillSelected(createLessonSettings(), 'reading', true)
  const draft = setSourceGoalSelected(settings, 'reading', 'R03', true)
  if (!draft.ok) throw new Error(draft.message)
  assert.deepEqual(settings.goals.reading, [])
  const removed = setSourceGoalSelected(draft.settings, 'reading', 'R03', false)
  if (!removed.ok) throw new Error(removed.message)
  assert.deepEqual(removed.settings.goals.reading, [])
  assert.deepEqual(removed.settings.skills, ['reading'])
})

test('multi-skill Apply preserves current custom goals and rejects removal of applied skills', () => {
  const settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings.goals.reading = [{ kind: 'custom', id: 'custom-1', text: 'Keep this wording.' }]
  const draft = setSkillSelected(settings, 'speaking', true)
  draft.goals = { ...draft.goals, reading: [{ kind: 'source', id: 'R03' }], speaking: [{ kind: 'source', id: 'S04' }] }
  const result = applySourceGoalDraft(settings, draft)
  if (!result.ok) throw new Error(result.message)
  assert.deepEqual(result.settings.skills, ['reading', 'speaking'])
  assert.equal(result.settings.goals.reading[0]?.text, 'Keep this wording.')
  assert.deepEqual(result.settings.goals.speaking, [{ kind: 'source', id: 'S04' }])
  assert.equal(applySourceGoalDraft(settings, createLessonSettings()).ok, false)
  assert.deepEqual(settings.skills, ['reading'])
})

test('source units require an explicitly selected parent and reject names from another module', () => {
  const settings = createLessonSettings()
  assert.equal(setSourceUnitSelected(settings, 'ks3-teenage-life', 'Leisure and hobbies', true).ok, false)
  const parent = setSourceModuleSelected(settings, 'ks3-teenage-life', true)
  if (!parent.ok) throw new Error(parent.message)
  assert.equal(setSourceUnitSelected(parent.settings, 'ks3-teenage-life', 'Protecting the environment', true).ok, false)
  assert.equal(setSourceModuleSelected(settings, 'missing', true).ok, false)
  assert.deepEqual(settings.topics, [])
})

test('repeated module and unit names stay independent across key stages', () => {
  const first = setSourceModuleSelected(createLessonSettings(), 'ks3-getting-along', true)
  if (!first.ok) throw new Error(first.message)
  const both = setSourceModuleSelected(first.settings, 'ks4-getting-along', true)
  if (!both.ok) throw new Error(both.message)
  const selected = setSourceUnitSelected(both.settings, 'ks3-getting-along', 'Friendship and dating', true)
  if (!selected.ok) throw new Error(selected.message)
  const [ks3, ks4] = selected.settings.topics
  if (ks3?.kind !== 'source' || ks4?.kind !== 'source') throw new Error('Expected two source modules')
  assert.deepEqual(ks3.unitIds, ['Friendship and dating'])
  assert.deepEqual(ks4.unitIds, [])
  assert.notEqual(ks3.id, ks4.id)
  assert.deepEqual(both.settings.topics[0]?.kind === 'source' ? both.settings.topics[0].unitIds : [], [])
})

test('source-context Apply preserves custom contexts, custom subtopics and shared goals', () => {
  let settings = setSkillSelected(createLessonSettings(), 'reading', true)
  settings.goals.reading = [{ kind: 'source', id: 'R03' }]
  const custom = saveCustomTopic(settings, { id: 'custom-topic', text: 'Our school' })
  if (!custom.ok) throw new Error(custom.message)
  const child = saveCustomSubtopic(custom.settings, 'custom-topic', { id: 'custom-child', text: 'School clubs' })
  if (!child.ok) throw new Error(child.message)
  settings = child.settings
  const parent = setSourceModuleSelected(settings, 'ks3-teenage-life', true)
  if (!parent.ok) throw new Error(parent.message)
  const unit = setSourceUnitSelected(parent.settings, 'ks3-teenage-life', 'Leisure and hobbies', true)
  if (!unit.ok) throw new Error(unit.message)
  const result = applySourceContexts(settings, unit.settings.topics.filter((topic) => topic.kind === 'source'))
  if (!result.ok) throw new Error(result.message)
  assert.deepEqual(result.settings.topics[0], settings.topics[0])
  assert.deepEqual(result.settings.goals, settings.goals)
  assert.equal(result.settings.topics.length, 2)
  assert.equal(settings.topics.length, 1)
})

test('source-context Apply rejects mismatched stage units and duplicate module identities atomically', () => {
  const selected = setSourceModuleSelected(createLessonSettings(), 'ks3-study-work', true)
  if (!selected.ok) throw new Error(selected.message)
  const source = selected.settings.topics[0]
  if (source?.kind !== 'source') throw new Error('Expected a source module')
  assert.equal(applySourceContexts(selected.settings, [{ ...source, unitIds: ['Experiments and projects'] }]).ok, false)
  assert.equal(applySourceContexts(selected.settings, [source, source]).ok, false)
  assert.deepEqual(source.unitIds, [])
})

test('confirmed parent removal clears units and custom children without inactive restoration', () => {
  const selected = setSourceModuleSelected(createLessonSettings(), 'ks3-teenage-life', true)
  if (!selected.ok) throw new Error(selected.message)
  const unit = setSourceUnitSelected(selected.settings, 'ks3-teenage-life', 'Leisure and hobbies', true)
  if (!unit.ok) throw new Error(unit.message)
  const child = saveCustomSubtopic(unit.settings, 'ks3-teenage-life', { id: 'child', text: 'Our hobbies' })
  if (!child.ok) throw new Error(child.message)
  const removed = removeTopic(child.settings, 'ks3-teenage-life')
  const restored = setSourceModuleSelected(removed, 'ks3-teenage-life', true)
  if (!restored.ok) throw new Error(restored.message)
  const parent = restored.settings.topics[0]
  if (parent?.kind !== 'source') throw new Error('Expected a source module')
  assert.deepEqual(parent.unitIds, [])
  assert.deepEqual(parent.subtopics, [])
})

test('custom subtopics require a parent and non-empty text; editing a topic preserves its children', () => {
  const empty = createLessonSettings()
  assert.equal(saveCustomSubtopic(empty, 'missing', { id: 'child', text: 'Our hobbies' }).ok, false)
  const topic = saveCustomTopic(empty, { id: 'topic', text: 'Friendship' })
  if (!topic.ok) throw new Error(topic.message)
  assert.equal(saveCustomSubtopic(topic.settings, 'topic', { id: 'child', text: '  ' }).ok, false)
  const child = saveCustomSubtopic(topic.settings, 'topic', { id: 'child', text: '  Making friends  ' })
  if (!child.ok) throw new Error(child.message)
  const edited = saveCustomTopic(child.settings, { id: 'topic', text: 'School friendships' })
  if (!edited.ok) throw new Error(edited.message)
  assert.deepEqual(edited.settings.topics[0]?.subtopics, [{ id: 'child', text: 'Making friends' }])
  assert.equal(child.settings.topics[0]?.text, 'Friendship')
  assert.deepEqual(removeCustomSubtopic(edited.settings, 'topic', 'child').topics[0]?.subtopics, [])
})

test('activity and assessment clearing is immutable and teacher details require valid identities', () => {
  let settings = createLessonSettings()
  const activity = setActivitySelected(settings, 'reading-skills', true)
  if (!activity.ok) throw new Error(activity.message)
  settings = activity.settings
  const activityDetail = setActivityDetail(settings, 'reading-skills', ['skimming-for-gist'], 'Teacher detail')
  if (!activityDetail.ok) throw new Error(activityDetail.message)
  settings = activityDetail.settings
  const cleared = setActivitySelected(settings, 'reading-skills', false)
  if (!cleared.ok) throw new Error(cleared.message)
  assert.deepEqual(cleared.settings.activities, [])
  assert.deepEqual(settings.activities[0]?.presetDetails, ['skimming-for-gist'])
  assert.equal(setActivityDetail(settings, 'discussion', ['skimming-for-gist'], '').ok, false)
  const assessment = setAssessmentSelected(settings, 'peer-assessment', true)
  if (!assessment.ok) throw new Error(assessment.message)
  assert.equal(setAssessmentDetail(assessment.settings, 'peer-assessment', 'Use a simple checklist').ok, true)
})

test('activity and assessment detail typing preserves intermediate spaces and never trims controlled text', () => {
  let settings = createLessonSettings()
  const activity = setActivitySelected(settings, 'discussion', true)
  if (!activity.ok) throw new Error(activity.message)
  settings = activity.settings
  for (const text of ['D', 'Di', 'Discus', 'Discuss ', 'Discuss school', 'Discuss school life']) {
    const result = setActivityDetail(settings, 'discussion', [], text)
    if (!result.ok) throw new Error(result.message)
    settings = result.settings
    assert.equal(settings.activities[0]?.teacherDetail, text)
  }
  const assessment = setAssessmentSelected(settings, 'questioning', true)
  if (!assessment.ok) throw new Error(assessment.message)
  settings = assessment.settings
  const assessmentDetail = setAssessmentDetail(settings, 'questioning', 'Ask one question ')
  if (!assessmentDetail.ok) throw new Error(assessmentDetail.message)
  assert.equal(assessmentDetail.settings.assessments[0]?.teacherDetail, 'Ask one question ')
})

test('participation mode switching clears previous whole-class and group data', () => {
  let settings = createLessonSettings()
  const mode = setParticipationMode(settings, 'learner-groups')
  if (!mode.ok) throw new Error(mode.message)
  settings = mode.settings
  const group = addLearnerGroup(settings, { id: 'group-1', name: 'Group 1' })
  if (!group.ok) throw new Error(group.message)
  const updated = updateLearnerGroup(group.settings, 'group-1', {
    support: ['breaking-tasks'],
    challenge: ['open-ended-tasks'],
    notes: 'Keep instructions clear.',
  })
  if (!updated.ok) throw new Error(updated.message)
  settings = updated.settings
  const switched = setParticipationMode(settings, 'whole-class')
  if (!switched.ok) throw new Error(switched.message)
  assert.equal(switched.settings.participation.mode, 'whole-class')
  assert.deepEqual(switched.settings.participation.groups, [])
  assert.deepEqual(switched.settings.participation.wholeClass.support, [])
  const restored = setParticipationMode(switched.settings, 'learner-groups')
  if (!restored.ok) throw new Error(restored.message)
  assert.deepEqual(restored.settings.participation.groups, [])
})

test('learner group updates and removal reject unknown identities and preserve immutable state', () => {
  const mode = setParticipationMode(createLessonSettings(), 'learner-groups')
  if (!mode.ok) throw new Error(mode.message)
  const first = addLearnerGroup(mode.settings, { id: 'group-1', name: 'Group 1' })
  if (!first.ok) throw new Error(first.message)
  const updated = updateLearnerGroup(first.settings, 'group-1', { name: 'Discussion group', notes: 'Use visuals.' })
  if (!updated.ok) throw new Error(updated.message)
  assert.equal(updated.settings.participation.groups[0]?.name, 'Discussion group')
  assert.equal(first.settings.participation.groups[0]?.name, 'Group 1')
  assert.equal(removeLearnerGroup(updated.settings, 'missing').ok, false)
  const removed = removeLearnerGroup(updated.settings, 'group-1')
  if (!removed.ok) throw new Error(removed.message)
  assert.deepEqual(removed.settings.participation.groups, [])
})

test('learner group names can be cleared and retyped without losing intermediate spaces', () => {
  const mode = setParticipationMode(createLessonSettings(), 'learner-groups')
  if (!mode.ok) throw new Error(mode.message)
  const first = addLearnerGroup(mode.settings, { id: 'group-1', name: 'Group 1' })
  if (!first.ok) throw new Error(first.message)
  for (const name of ['', ' ', 'D', 'Disc', 'Discussion ', 'Discussion group']) {
    const updated = updateLearnerGroup(first.settings, 'group-1', { name })
    if (!updated.ok) throw new Error(updated.message)
    assert.equal(updated.settings.participation.groups[0]?.name, name)
  }
  assert.equal(updateLearnerGroup(first.settings, 'missing', { name: 'Unknown' }).ok, false)
})

test('participation helpers reject inactive modes and same-mode switching is immutable', () => {
  const empty = createLessonSettings()
  const groupMode = setParticipationMode(empty, 'learner-groups')
  if (!groupMode.ok) throw new Error(groupMode.message)
  assert.equal(setWholeClassNeeds(groupMode.settings, { notes: 'Cannot write in group mode' }).ok, false)
  const same = setParticipationMode(empty, 'whole-class')
  if (!same.ok) throw new Error(same.message)
  assert.equal(same.settings, empty)
  assert.equal(setParticipationMode(same.settings, 'learner-groups').ok, true)
})

test('duration validation accepts blank and positive whole minutes only', () => {
  assert.equal(validateDuration(''), undefined)
  assert.equal(validateDuration('   '), undefined)
  assert.equal(validateDuration('45'), undefined)
  assert.match(validateDuration('0') ?? '', /positive whole number/)
  assert.match(validateDuration('-5') ?? '', /positive whole number/)
  assert.match(validateDuration('4.5') ?? '', /positive whole number/)
  assert.match(validateDuration('1e3') ?? '', /positive whole number/)
  const settings = setDuration(createLessonSettings(), '45')
  assert.equal(settings.duration, '45')
})

test('attachment formats are checked case-insensitively and unsupported names are explicit', () => {
  for (const name of ['notes.pdf', 'handout.DOCX', 'deck.pptx', 'copy.TXT', 'image.PnG', 'photo.jpg', 'photo.JPEG']) {
    assert.equal(isAllowedAttachmentName(name), true)
  }
  for (const name of ['notes.doc', 'image.gif', 'archive.zip', 'noextension']) {
    assert.equal(isAllowedAttachmentName(name), false)
  }
})

test('mixed attachment selections keep supported File objects and removals use object identity', () => {
  const pdf = new File(['pdf'], 'notes.pdf', { type: 'application/pdf' })
  const image = new File(['image'], 'photo.JPEG', { type: '' })
  const unsupported = new File(['zip'], 'archive.zip', { type: 'application/zip' })
  const added = addAttachments(createLessonSettings(), [pdf, unsupported, image])
  if (!added.ok) throw new Error(added.message)
  assert.deepEqual(added.settings.attachments, [pdf, image])
  assert.deepEqual(added.rejected.map((file) => file.name), ['archive.zip'])
  const removed = removeAttachment(added.settings, pdf)
  if (!removed.ok) throw new Error(removed.message)
  assert.deepEqual(removed.settings.attachments, [image])
  assert.equal(removeAttachment(removed.settings, unsupported).ok, false)
})
