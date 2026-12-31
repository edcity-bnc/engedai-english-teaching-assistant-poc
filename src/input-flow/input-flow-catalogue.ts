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

// Original examples, not official curriculum or LPF wording.
export const goalOptions: FlowGoal[] = [
  { id: 'r1a', stage: 1, skill: 'reading', dimension: 'Reading words', text: 'Sound out familiar letter patterns when reading a short sentence.' },
  { id: 'r1b', stage: 1, skill: 'reading', dimension: 'Making meaning', text: 'Use illustrations to anticipate what might happen in a story.' },
  { id: 'r1c', stage: 1, skill: 'reading', dimension: 'Making meaning', text: 'Find an answer to a simple question in a short passage.' },
  { id: 'w1a', stage: 1, skill: 'writing', dimension: 'Writing conventions', text: 'Write a short message with clear spacing and sentence punctuation.' },
  { id: 'w1b', stage: 1, skill: 'writing', dimension: 'Developing ideas', text: 'Use a model to write a few sentences about a familiar experience.' },
  { id: 'w1c', stage: 1, skill: 'writing', dimension: 'Developing ideas', text: 'Add an imaginative detail to a story using picture prompts.' },
  { id: 's1a', stage: 1, skill: 'speaking', dimension: 'Sharing ideas', text: 'Describe a familiar object in short sentences with visual support.' },
  { id: 's1b', stage: 1, skill: 'speaking', dimension: 'Taking part in conversation', text: 'Greet a partner and ask a simple question.' },
  { id: 's1c', stage: 1, skill: 'speaking', dimension: 'Taking part in conversation', text: 'Ask a classmate to repeat something that was unclear.' },
  { id: 'r2a', stage: 2, skill: 'reading', dimension: 'Reading words', text: 'Use familiar word parts to make sense of an unfamiliar word.' },
  { id: 'r2b', stage: 2, skill: 'reading', dimension: 'Making meaning', text: 'Explain the main idea of a passage using supporting details.' },
  { id: 'r2c', stage: 2, skill: 'reading', dimension: 'Making meaning', text: 'Use clues in a text and its images to infer a character’s feelings.' },
  { id: 'w2a', stage: 2, skill: 'writing', dimension: 'Writing conventions', text: 'Organise a short piece into paragraphs and check its punctuation.' },
  { id: 'w2b', stage: 2, skill: 'writing', dimension: 'Developing ideas', text: 'Plan an informative text for a particular reader.' },
  { id: 'w2c', stage: 2, skill: 'writing', dimension: 'Developing ideas', text: 'Improve a draft by adding useful detail after peer feedback.' },
  { id: 's2a', stage: 2, skill: 'speaking', dimension: 'Sharing ideas', text: 'Present a familiar topic using connected ideas and visual support.' },
  { id: 's2b', stage: 2, skill: 'speaking', dimension: 'Taking part in conversation', text: 'Take turns and respond to a partner’s opinion in a discussion.' },
  { id: 's2c', stage: 2, skill: 'speaking', dimension: 'Taking part in conversation', text: 'Rephrase an explanation when a listener needs clarification.' },
  { id: 'r3', stage: 3, skill: 'reading', dimension: 'Understanding texts', text: 'Combine relevant information from a longer text.' },
  { id: 'r3b', stage: 3, skill: 'reading', dimension: 'Understanding texts', text: 'Explain how an image contributes to the meaning of an article.' },
  { id: 'r3c', stage: 3, skill: 'reading', dimension: 'Examining ideas', text: 'Distinguish a writer’s opinion from a factual detail.' },
  { id: 'w3c', stage: 3, skill: 'writing', dimension: 'Developing ideas', text: 'Develop a story or explanation with relevant detail.' },
  { id: 'w3o', stage: 3, skill: 'writing', dimension: 'Developing ideas', text: 'Organise related points into connected paragraphs.' },
  { id: 'w3l', stage: 3, skill: 'writing', dimension: 'Writing for readers', text: 'Adjust word choices for the purpose of a text.' },
  { id: 's3c', stage: 3, skill: 'speaking', dimension: 'Sharing ideas', text: 'Present a viewpoint and support it with relevant information.' },
  { id: 's3l', stage: 3, skill: 'speaking', dimension: 'Sharing ideas', text: 'Use a range of expressions to explain an opinion.' },
  { id: 's3p', stage: 3, skill: 'speaking', dimension: 'Sharing ideas', text: 'Vary emphasis to make key points clear to listeners.' },
  { id: 's3b', stage: 3, skill: 'speaking', dimension: 'Taking part in discussion', text: 'Respond to a classmate’s suggestion and offer an alternative.' },
  { id: 's3d', stage: 3, skill: 'speaking', dimension: 'Taking part in discussion', text: 'Ask a follow-up question to clarify a partner’s point.' },
  { id: 'r4', stage: 4, skill: 'reading', dimension: 'Understanding texts', text: 'Support an interpretation with relevant textual evidence.' },
  { id: 'r4b', stage: 4, skill: 'reading', dimension: 'Understanding texts', text: 'Trace how a writer develops an argument across a text.' },
  { id: 'r4c', stage: 4, skill: 'reading', dimension: 'Examining ideas', text: 'Compare how two authors present different views on an issue.' },
  { id: 'w4c', stage: 4, skill: 'writing', dimension: 'Developing ideas', text: 'Develop a sustained argument for an intended reader.' },
  { id: 'w4o', stage: 4, skill: 'writing', dimension: 'Developing ideas', text: 'Structure and connect ideas across an extended text.' },
  { id: 'w4l', stage: 4, skill: 'writing', dimension: 'Writing for readers', text: 'Shape tone and word choice for a particular audience.' },
  { id: 's4c', stage: 4, skill: 'speaking', dimension: 'Sharing ideas', text: 'Respond to contrasting views with supported reasoning.' },
  { id: 's4l', stage: 4, skill: 'speaking', dimension: 'Sharing ideas', text: 'Choose precise language when developing an argument.' },
  { id: 's4p', stage: 4, skill: 'speaking', dimension: 'Sharing ideas', text: 'Use pace and emphasis to support a sustained presentation.' },
  { id: 's4b', stage: 4, skill: 'speaking', dimension: 'Taking part in discussion', text: 'Invite quieter group members to contribute to a discussion.' },
  { id: 's4d', stage: 4, skill: 'speaking', dimension: 'Taking part in discussion', text: 'Summarise contrasting views before moving a discussion forward.' },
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
  primaryGoals: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/Curriculum%20Document/Pri_ELCG_Primary_1-6_2025.pdf',
  secondaryGoals: {
    reading: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/Curriculum%20Document/ELE%20KLACG_2017.pdf#page=166',
    writing: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/Curriculum%20Document/ELE%20KLACG_2017.pdf#page=168',
    speaking: 'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/Curriculum%20Document/ELE%20KLACG_2017.pdf#page=163',
  },
}
