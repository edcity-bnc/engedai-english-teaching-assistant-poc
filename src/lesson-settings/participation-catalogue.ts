export type ActivityId =
  | 'reading-skills'
  | 'role-play'
  | 'discussion'
  | 'presentation'
  | 'drafting-and-re-drafting'
  | 'creative-writing-workshops'

export type ActivityPresetId =
  | 'scanning-for-information'
  | 'skimming-for-gist'
  | 'contextual-clues'
  | 'scripts-from-short-simple-fables-and-stories'
  | 'editing-drafts'
  | 'revising-drafts'
  | 'reflecting-on-own-writing'

export interface ActivityOption {
  id: ActivityId
  label: string
  presets: readonly { id: ActivityPresetId; label: string }[]
  anchor: string
}

export const activityOptions: readonly ActivityOption[] = [
  { id: 'reading-skills', label: 'Reading skills and strategies', presets: [
    { id: 'scanning-for-information', label: 'Scanning for specific information' },
    { id: 'skimming-for-gist', label: 'Skimming for gist' },
    { id: 'contextual-clues', label: 'Using contextual clues' },
  ], anchor: 'Reading poster, PDF page 1, principle 3.' },
  { id: 'role-play', label: 'Role play', presets: [
    { id: 'scripts-from-short-simple-fables-and-stories', label: 'Scripts from short, simple fables and stories' },
  ], anchor: 'Speaking poster, PDF page 2, ATM 2 pointers.' },
  { id: 'discussion', label: 'Discussion', presets: [], anchor: 'Chapter 4, PDF page 8 / printed 62, project-work processes.' },
  { id: 'presentation', label: 'Presentation', presets: [], anchor: 'Chapter 4, PDF page 8 / printed 62, project-work processes.' },
  { id: 'drafting-and-re-drafting', label: 'Drafting and re-drafting', presets: [
    { id: 'editing-drafts', label: 'Editing drafts' },
    { id: 'revising-drafts', label: 'Revising drafts' },
    { id: 'reflecting-on-own-writing', label: 'Reflecting on own writing' },
  ], anchor: 'Chapter 4, PDF page 8 / printed 62; writing poster, PDF page 1, principle 3.' },
  { id: 'creative-writing-workshops', label: 'Creative writing workshops', presets: [], anchor: 'Chapter 4, section 4.3.1, PDF page 19 / printed 73.' },
]

export type AssessmentId =
  | 'short-assignments'
  | 'assessment-tasks'
  | 'projects'
  | 'questioning'
  | 'self-assessment'
  | 'peer-assessment'

export interface AssessmentOption {
  id: AssessmentId
  label: string
  help: string
  anchor: string
}

export const assessmentOptions: readonly AssessmentOption[] = [
  { id: 'short-assignments', label: 'Short assignments', help: 'Plan a short assignment to demonstrate learning.', anchor: 'Chapter 4, section 4.3.2, PDF page 20 / printed 74.' },
  { id: 'assessment-tasks', label: 'Assessment tasks', help: 'Plan a task through which learners demonstrate learning.', anchor: 'Chapter 4, section 4.3.2, PDF page 20 / printed 74.' },
  { id: 'projects', label: 'Projects', help: 'Plan evidence of learning through project work.', anchor: 'Chapter 4, section 4.3.2, PDF page 20 / printed 74.' },
  { id: 'questioning', label: 'Questioning', help: 'Use questions to understand learners’ progress.', anchor: 'Chapter 4, section 4.3.2, PDF page 20 / printed 74.' },
  { id: 'self-assessment', label: 'Self-assessment', help: 'Help learners assess and monitor their own learning.', anchor: 'Chapter 4, section 4.3.2, PDF page 20 / printed 74.' },
  { id: 'peer-assessment', label: 'Peer assessment', help: 'Help learners understand goals, criteria and expectations through assessing peers’ work.', anchor: 'Chapter 4, section 4.3.2, PDF page 20 / printed 74.' },
]

export type SupportId =
  | 'breaking-tasks'
  | 'varying-teacher-input'
  | 'providing-cues'
  | 'providing-writing-frameworks'
  | 'providing-visual-aids'

export type ChallengeId =
  | 'challenging-units-and-tasks'
  | 'varying-expected-output'
  | 'open-ended-tasks'
  | 'gradually-reducing-support'

export const supportOptions = [
  { id: 'breaking-tasks', label: 'Breaking tasks into small steps', help: 'Help learners work through the task in manageable steps.', anchor: 'Chapter 4, section 4.3.2, PDF page 19 / printed 73.' },
  { id: 'varying-teacher-input', label: 'Varying teacher input and support', help: 'Adjust the amount and style of help provided.', anchor: 'Chapter 4, section 4.3.2, PDF page 19 / printed 73.' },
  { id: 'providing-cues', label: 'Providing visual or verbal cues', help: 'Use cues appropriate to the learner and task.', anchor: 'Chapter 4, section 4.3.2, PDF page 19 / printed 73.' },
  { id: 'providing-writing-frameworks', label: 'Providing planning and writing frameworks', help: 'Help learners organise their writing.', anchor: 'Chapter 4, section 4.3.3, PDF page 21 / printed 75.' },
  { id: 'providing-visual-aids', label: 'Providing visual aids', help: 'Help learners understand what they read.', anchor: 'Chapter 4, section 4.3.3, PDF page 21 / printed 75.' },
] as const

export const challengeOptions = [
  { id: 'challenging-units-and-tasks', label: 'Challenging units and tasks', help: 'Expand and enrich learning experiences.', anchor: 'Chapter 4, section 4.3.1, PDF page 18 / printed 72.' },
  { id: 'varying-expected-output', label: 'Varying the expected output', help: 'Set different expectations within shared tasks.', anchor: 'Chapter 4, section 4.3.2, PDF page 19 / printed 73.' },
  { id: 'open-ended-tasks', label: 'Open-ended tasks', help: 'Allow different responses rather than only one fixed answer.', anchor: 'Chapter 4, section 4.3.2, PDF page 19 / printed 73.' },
  { id: 'gradually-reducing-support', label: 'Gradually reducing teacher support', help: 'Promote greater learner independence as appropriate.', anchor: 'Reading poster PDF page 1 principle 5; speaking/writing posters PDF page 1 principle 4.' },
] as const
