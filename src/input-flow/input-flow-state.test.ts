import assert from 'node:assert/strict'
import { test } from 'node:test'
import { goalOptions } from './input-flow-catalogue.ts'
import { initialFlowState, setFlowSkill, setFlowStage, setFlowGoal, setCustomGoal, toggleLimited, toggleTextType, type FlowState } from './input-flow-state.ts'

test('selection limits allow removal but reject a third choice', () => {
  assert.deepEqual(toggleLimited(['a', 'b'], 'a', false), ['b'])
  assert.throws(() => toggleLimited(['a', 'b'], 'c', true), /two/i)
  let state = setFlowSkill(initialFlowState, 'reading', true)
  state = setFlowSkill(state, 'writing', true)
  assert.throws(() => setFlowSkill(state, 'grammar', true), /two/i)
})

test('text type choices match teacher-entered values regardless of case', () => {
  assert.deepEqual(toggleTextType(['letter'], 'Letter', true), ['letter'])
  assert.deepEqual(toggleTextType(['letter', 'Poem'], 'Letter', false), ['Poem'])
  assert.throws(() => toggleTextType(['letter', 'Poem'], 'Email', true), /two/i)
})

test('changing stage clears the old theme and stage-specific goals, but retains teacher input', () => {
  const firstGoal = goalOptions.find((goal) => goal.stage === 1 && goal.skill === 'reading')
  assert.ok(firstGoal)
  const state = { ...initialFlowState, stage: 1 as const, theme: 'People and relationships', skills: ['reading' as const], goals: [firstGoal.id], customGoals: { reading: 'A teacher goal' } }
  const next = setFlowStage(state, 2)
  assert.equal(next.theme, '')
  assert.deepEqual(next.goals, [])
  assert.equal(next.customGoals.reading, 'A teacher goal')
})

test('removing a skill removes only its goals and teacher input', () => {
  const reading = goalOptions.find((goal) => goal.stage === 1 && goal.skill === 'reading')
  const writing = goalOptions.find((goal) => goal.stage === 1 && goal.skill === 'writing')
  assert.ok(reading && writing)
  const state = { ...initialFlowState, stage: 1 as const, skills: ['reading' as const, 'writing' as const], goals: [reading.id, writing.id], customGoals: { reading: 'Reading note' } }
  const next = setFlowSkill(state, 'reading', false)
  assert.deepEqual(next.goals, [writing.id])
  assert.equal(next.customGoals.reading, undefined)
  assert.deepEqual(next.skills, ['writing'])
})

test('teacher-entered goals share the two-goal limit with selected examples', () => {
  const reading = goalOptions.find((goal) => goal.stage === 1 && goal.skill === 'reading')
  assert.ok(reading)
  let state: FlowState = { ...initialFlowState, stage: 1, skills: ['reading', 'grammar'] }
  state = setFlowGoal(state, reading.id, true)
  state = setCustomGoal(state, 'grammar', 'Use past tense')
  assert.throws(() => setCustomGoal(state, 'reading', 'Another goal'), /two/i)
  assert.equal(setCustomGoal(state, 'grammar', 'Use present tense').customGoals.grammar, 'Use present tense')
})

test('each stage and skill offers selectable examples in more than one category', () => {
  for (const stage of [1, 2, 3, 4] as const) {
    for (const skill of ['reading', 'writing', 'speaking'] as const) {
      const options = goalOptions.filter((goal) => goal.stage === stage && goal.skill === skill)
      const first = options[0]
      const otherCategory = options.find((goal) => goal.dimension !== first?.dimension)
      assert.ok(first && otherCategory, `KS${stage} ${skill} needs more than one category`)
      let state: FlowState = { ...initialFlowState, stage, skills: [skill] }
      state = setFlowGoal(state, first.id, true)
      state = setFlowGoal(state, otherCategory.id, true)
      assert.deepEqual(state.goals, [first.id, otherCategory.id])
      assert.deepEqual(setFlowGoal(state, first.id, false).goals, [otherCategory.id])
    }
  }
})
