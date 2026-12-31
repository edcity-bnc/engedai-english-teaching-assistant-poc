export type Stage = 1 | 2 | 3 | 4
export type FlowSkill = 'reading' | 'writing' | 'speaking' | 'vocabulary' | 'grammar'
export type PointerSkill = 'reading' | 'writing' | 'speaking'

export interface FlowGoal {
  id: string
  stage: Stage
  skill: PointerSkill
  dimension: string
  text: string
}

export const flowSkills: { id: FlowSkill; label: string }[] = [
  { id: 'reading', label: 'Reading' },
  { id: 'writing', label: 'Writing' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'vocabulary', label: 'Vocabulary' },
  { id: 'grammar', label: 'Grammar' },
]

export const themeOptions: Record<Stage, string[]> = {
  1: ['People and relationships', 'Everyday places', 'Play and interests', 'The natural world'],
  2: ['Friendship and community', 'Food and wellbeing', 'Celebrations and leisure', 'Nature and the environment'],
  3: ['Growing up', 'School and society', 'Cultures and travel', 'Environment and change'],
  4: ['Identity and relationships', 'Society and citizenship', 'Culture and communication', 'Technology and the environment'],
}

// Original examples for testing the interaction, not EDB pointer wording.
export const goalOptions: FlowGoal[] = [
  { id: 'r1', stage: 1, skill: 'reading', dimension: 'Reading', text: 'Find familiar details in a short classroom text.' },
  { id: 'w1c', stage: 1, skill: 'writing', dimension: 'Content', text: 'Write a few sentences about someone familiar.' },
  { id: 'w1o', stage: 1, skill: 'writing', dimension: 'Organisation', text: 'Arrange a few ideas in a simple order.' },
  { id: 'w1l', stage: 1, skill: 'writing', dimension: 'Language and style', text: 'Choose simple descriptive words for a person or place.' },
  { id: 's1c', stage: 1, skill: 'speaking', dimension: 'Content, organisation and communication strategies', text: 'Share a short message about a familiar experience.' },
  { id: 's1l', stage: 1, skill: 'speaking', dimension: 'Language', text: 'Respond using familiar words and short phrases.' },
  { id: 's1p', stage: 1, skill: 'speaking', dimension: 'Pronunciation, stress, rhythm and intonation', text: 'Practise speaking familiar words clearly.' },
  { id: 'r2', stage: 2, skill: 'reading', dimension: 'Reading', text: 'Find and connect useful details in a short text.' },
  { id: 'w2c', stage: 2, skill: 'writing', dimension: 'Content', text: 'Describe an experience using relevant details.' },
  { id: 'w2o', stage: 2, skill: 'writing', dimension: 'Organisation', text: 'Group related ideas into a clear sequence.' },
  { id: 'w2l', stage: 2, skill: 'writing', dimension: 'Language and style', text: 'Choose language that suits a familiar reader.' },
  { id: 's2c', stage: 2, skill: 'speaking', dimension: 'Content, organisation and communication strategies', text: 'Explain a familiar idea to classmates in a short talk.' },
  { id: 's2l', stage: 2, skill: 'speaking', dimension: 'Language', text: 'Use connected sentences to share an idea.' },
  { id: 's2p', stage: 2, skill: 'speaking', dimension: 'Pronunciation, stress, rhythm and intonation', text: 'Use expression to help a listener follow a short message.' },
  { id: 'r3', stage: 3, skill: 'reading', dimension: 'Reading', text: 'Combine relevant information from a longer text.' },
  { id: 'w3c', stage: 3, skill: 'writing', dimension: 'Content', text: 'Develop a story or explanation with relevant detail.' },
  { id: 'w3o', stage: 3, skill: 'writing', dimension: 'Organisation', text: 'Organise related points into connected paragraphs.' },
  { id: 'w3l', stage: 3, skill: 'writing', dimension: 'Language and style', text: 'Adjust word choices for the purpose of a text.' },
  { id: 's3c', stage: 3, skill: 'speaking', dimension: 'Content, organisation and communication strategies', text: 'Present a viewpoint and support it with relevant information.' },
  { id: 's3l', stage: 3, skill: 'speaking', dimension: 'Language', text: 'Use a range of expressions to explain an opinion.' },
  { id: 's3p', stage: 3, skill: 'speaking', dimension: 'Pronunciation, stress, rhythm and intonation', text: 'Vary emphasis to make key points clear to listeners.' },
  { id: 'r4', stage: 4, skill: 'reading', dimension: 'Reading', text: 'Support an interpretation with relevant textual evidence.' },
  { id: 'w4c', stage: 4, skill: 'writing', dimension: 'Content', text: 'Develop a sustained argument for an intended reader.' },
  { id: 'w4o', stage: 4, skill: 'writing', dimension: 'Organisation', text: 'Structure and connect ideas across an extended text.' },
  { id: 'w4l', stage: 4, skill: 'writing', dimension: 'Language and style', text: 'Shape tone and word choice for a particular audience.' },
  { id: 's4c', stage: 4, skill: 'speaking', dimension: 'Content, organisation and communication strategies', text: 'Respond to contrasting views with supported reasoning.' },
  { id: 's4l', stage: 4, skill: 'speaking', dimension: 'Language', text: 'Choose precise language when developing an argument.' },
  { id: 's4p', stage: 4, skill: 'speaking', dimension: 'Pronunciation, stress, rhythm and intonation', text: 'Use pace and emphasis to support a sustained presentation.' },
]

export const activities = [
  'Role-play / drama', 'Information-gap / jigsaw', 'Discussion', 'Presentation',
  'Debate', 'Think-pair-share', 'Dictation activities', 'Peer feedback',
  'Interview / survey', 'Storytelling', 'Reading aloud', 'Language games',
]

export const emphases = [
  'Self-directed learning', 'Values education', 'Digital education', 'RaC / LaC',
  'Multimodal literacy', 'STEAM education', 'Life-wide learning',
]

export const textTypeOptions = [
  'Advertisement', 'Article', 'Blog post', 'Diary entry', 'Email', 'Instructions',
  'Interview', 'Invitation', 'Letter', 'News report', 'Notice', 'Poem', 'Poster',
  'Review', 'Speech', 'Story',
]

export const sourceLinks = {
  themes: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/Curriculum%20Document/ELE%20KLACG_2017.pdf#page=226',
  textTypes: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/Curriculum%20Document/ELE%20KLACG_2017.pdf#page=136',
  reading: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/references-resources/LPF/LPF_Poster%201_Reading_P1.pdf#page=2',
  writing: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/references-resources/LPF/LPF_Poster%203_writing.pdf#page=2',
  speaking: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/references-resources/LPF/LPF_Poster%202_speaking.pdf#page=2',
}
