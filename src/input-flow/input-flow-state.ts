import { goalOptions, type FlowSkill, type Stage } from './input-flow-catalogue.ts'

export interface FlowState {
  stage: Stage | null
  theme: string
  skills: FlowSkill[]
  goals: string[]
  customGoals: Partial<Record<FlowSkill, string>>
  textTypes: string[]
  activities: string[]
  emphases: string[]
  duration: string
}

export const initialFlowState: FlowState = {
  stage: null, theme: '', skills: [], goals: [], customGoals: {},
  textTypes: [], activities: [], emphases: [], duration: '',
}

export function toggleLimited<T>(items: T[], item: T, selected: boolean): T[] {
  if (items.includes(item) === selected) return items
  if (!selected) return items.filter((value) => value !== item)
  if (items.length >= 2) throw new Error('Choose no more than two options.')
  return [...items, item]
}

export function toggleTextType(items: string[], item: string, selected: boolean): string[] {
  const existing = items.find((value) => value.toLocaleLowerCase() === item.toLocaleLowerCase())
  if (existing) return selected ? items : items.filter((value) => value !== existing)
  return selected ? toggleLimited(items, item, true) : items
}

export function goalCount(state: FlowState): number {
  return state.goals.length + Object.values(state.customGoals).filter((value) => value?.trim()).length
}

export function setFlowStage(state: FlowState, stage: Stage): FlowState {
  return state.stage === stage ? state : { ...state, stage, theme: '', goals: [] }
}

export function setFlowSkill(state: FlowState, skill: FlowSkill, selected: boolean): FlowState {
  const skills = toggleLimited(state.skills, skill, selected)
  if (selected) return { ...state, skills }
  const customGoals = { ...state.customGoals }
  delete customGoals[skill]
  return {
    ...state,
    skills,
    goals: state.goals.filter((id) => goalOptions.some((goal) => goal.id === id && goal.skill !== skill)),
    customGoals,
  }
}

export function setFlowGoal(state: FlowState, id: string, selected: boolean): FlowState {
  const goal = goalOptions.find((item) => item.id === id)
  if (!goal || goal.stage !== state.stage || !state.skills.includes(goal.skill)) {
    throw new Error('Choose an example for the selected stage and skill.')
  }
  if (selected && !state.goals.includes(id) && goalCount(state) >= 2) {
    throw new Error('Choose no more than two learning goals.')
  }
  return { ...state, goals: toggleLimited(state.goals, id, selected) }
}

export function setCustomGoal(state: FlowState, skill: FlowSkill, value: string): FlowState {
  if (!state.skills.includes(skill)) throw new Error('Choose the skill before entering a goal.')
  if (value.trim() && !state.customGoals[skill]?.trim() && goalCount(state) >= 2) {
    throw new Error('Choose no more than two learning goals.')
  }
  return { ...state, customGoals: { ...state.customGoals, [skill]: value } }
}
