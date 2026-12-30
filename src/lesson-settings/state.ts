import type { LessonSettingsState } from './model'

export function createLessonSettings(): LessonSettingsState {
  return {
    skills: [],
    goals: { reading: [], writing: [], speaking: [] },
    topics: [],
    yearForm: '',
    duration: '',
    sourceText: '',
    attachments: [],
    activities: [],
    assessments: [],
    participation: {
      mode: 'whole-class',
      wholeClass: { support: [], challenge: [], notes: '' },
      groups: [],
    },
  }
}
