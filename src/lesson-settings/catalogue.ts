import type { Skill } from './model.ts'

export interface SourceGoal {
  id: string
  skill: Skill
  atm: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  text: string
  pdfPage: number
  dimension?: string
}

export const goalSources: Record<Skill, { id: string; title: string; publisher: string; year: number }> = {
  reading: { id: 'edb-reading-atm-2014', title: 'Reading ATM poster', publisher: 'EDB', year: 2014 },
  writing: { id: 'edb-writing-atm-2014', title: 'Writing ATM poster', publisher: 'EDB', year: 2014 },
  speaking: { id: 'edb-speaking-atm-2014', title: 'Speaking ATM poster', publisher: 'EDB', year: 2014 },
}

export function formatSourceGoalText(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Selected illustrative pointers, not complete milestone outcomes or an attainment diagnosis.
export const sourceGoals: readonly SourceGoal[] = [
  { id: 'R01', skill: 'reading', atm: 1, pdfPage: 2, text: 'recognise some high frequency words (e.g. the, you)' },
  { id: 'R02', skill: 'reading', atm: 2, pdfPage: 2, text: 'locate specific information by identifying key words' },
  { id: 'R03', skill: 'reading', atm: 3, pdfPage: 2, text: 'identify main ideas and some supporting details explicitly stated in the text' },
  { id: 'R04', skill: 'reading', atm: 4, pdfPage: 2, text: 'locate details which support the main ideas from different parts of a text' },
  { id: 'R05', skill: 'reading', atm: 5, pdfPage: 2, text: 'distinguish facts from opinions by using semantic and syntactic clues' },
  { id: 'R06', skill: 'reading', atm: 6, pdfPage: 2, text: 'gather, distil and summarise more extensive information and ideas from texts' },
  { id: 'R07', skill: 'reading', atm: 7, pdfPage: 2, text: 'interpret ideas and opinions presented in different texts and draw conclusions' },
  { id: 'R08', skill: 'reading', atm: 8, pdfPage: 2, text: "justify interpretations of writers' intention by using well-chosen evidence from texts" },
  { id: 'W01', skill: 'writing', atm: 1, pdfPage: 2, dimension: 'Content', text: 'complete formulaic expressions in greeting cards and birthday cards' },
  { id: 'W02', skill: 'writing', atm: 2, pdfPage: 2, dimension: 'Content', text: 'write brief descriptions of objects, people, places or events' },
  { id: 'W03', skill: 'writing', atm: 3, pdfPage: 2, dimension: 'Content', text: 'write and reply to short and simple letters to share personal experiences' },
  { id: 'W04', skill: 'writing', atm: 4, pdfPage: 3, dimension: 'Organisation', text: 'structure the text using paragraphs, including a brief introductory and/or concluding statement' },
  { id: 'W05', skill: 'writing', atm: 5, pdfPage: 2, dimension: 'Content', text: 'write some formal letters to make simple requests and enquiries' },
  { id: 'W06', skill: 'writing', atm: 6, pdfPage: 2, dimension: 'Content', text: 'write stories with a clear setting, and some development of plot and characters' },
  { id: 'W07', skill: 'writing', atm: 7, pdfPage: 2, dimension: 'Content', text: 'write a range of texts to describe, recount, record, explain, propose, summarise, review, compare and contrast with supporting details quite effectively' },
  { id: 'W08', skill: 'writing', atm: 8, pdfPage: 2, dimension: 'Content', text: 'write stories with a clear setting, a well-developed plot and good characterisation to achieve the purpose effectively' },
  { id: 'S01', skill: 'speaking', atm: 1, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'exchange simple greetings and farewells' },
  { id: 'S02', skill: 'speaking', atm: 2, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'ask and answer questions in very short, common social exchanges (e.g. buying and selling)' },
  { id: 'S03', skill: 'speaking', atm: 3, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'give short and simple instructions to complete a task (e.g. making a sandwich)' },
  { id: 'S04', skill: 'speaking', atm: 4, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'give simple presentations on topics of personal choice, mainly based on information from prepared scripts' },
  { id: 'S05', skill: 'speaking', atm: 5, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'express opinions about a topic of interest with some reasons' },
  { id: 'S06', skill: 'speaking', atm: 6, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'express opinions about a topic of interest, with supporting evidence (e.g. source, data, quotes)' },
  { id: 'S07', skill: 'speaking', atm: 7, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'summarise different viewpoints in a discussion' },
  { id: 'S08', skill: 'speaking', atm: 8, pdfPage: 2, dimension: 'Content, Organisation and Communication Strategies', text: 'put forward arguments and refute opposing points of view with justification' },
]

export interface SourceModule {
  id: string
  stage: 1 | 2 | 3 | 4
  name: string
  units: readonly string[]
  pdfPage: 1 | 2
}

export const moduleSource = {
  id: 'edb-ele-appendix-11-2017',
  title: 'Suggested Modules and Units for Key Stages 1 - 4 (P1 - S6)',
  publisher: 'EDB',
  year: 2017,
}

// Unit identity is scoped to its source module and key stage, not its label alone.
export const sourceModules: readonly SourceModule[] = [
  { id: 'ks1-caring-sharing', stage: 1, pdfPage: 1, name: 'Caring and Sharing', units: ['Keeping pets', 'I am a good citizen', 'People who help us', 'We can', 'Good days and bad days'] },
  { id: 'ks1-fun-games', stage: 1, pdfPage: 1, name: 'Fun and Games', units: ['Bright ideas', 'Show time', 'Play safe', 'Sports and games we play'] },
  { id: 'ks1-family-friends', stage: 1, pdfPage: 1, name: 'Me, My Family and Friends', units: ['Feelings', 'This is me!', 'My favourite things', 'Me and my family', 'This is my home', 'Me and my friends'] },
  { id: 'ks1-places-activities', stage: 1, pdfPage: 1, name: 'Places and Activities', units: ['School days', "Let's go shopping", 'Ready to read', 'Holiday time', 'Out for fun'] },
  { id: 'ks1-world', stage: 1, pdfPage: 1, name: 'The World Around Us', units: ['Sunrise, sunset', 'Wonderful seasons and weather', 'Amazing animals and plants', 'What is in the park?', 'Same and different'] },
  { id: 'ks1-senses', stage: 1, pdfPage: 1, name: 'Using My Five Senses', units: ['Looking and seeing', 'Sounds and noises', 'Taste it, touch it', 'Colours around us', 'Shapes and numbers'] },
  { id: 'ks2-changes', stage: 2, pdfPage: 1, name: 'Changes', units: ['Now and then', 'Respect for life', 'Wishes and dreams', 'Growing up', 'A changing world'] },
  { id: 'ks2-food-drink', stage: 2, pdfPage: 1, name: 'Food and Drink', units: ['Favourite food and drink', 'We can cook', 'Eating out', 'Healthy eating'] },
  { id: 'ks2-happy-days', stage: 2, pdfPage: 1, name: 'Happy Days', units: ['Festivals', 'Special events', 'Entertainment and leisure', 'Hobbies', 'A bag of laughs'] },
  { id: 'ks2-relationships', stage: 2, pdfPage: 1, name: 'Relationships', units: ['Families', 'Knowing our neighbours', 'Beautiful people', 'Making friends', 'Send a message', 'East meets West and more'] },
  { id: 'ks2-nature', stage: 2, pdfPage: 1, name: 'The Magic of Nature', units: ['Wonders of nature', 'Out in space', 'The lost world', 'Fascinating oceans', 'Taking care of our earth'] },
  { id: 'ks2-hong-kong', stage: 2, pdfPage: 1, name: 'We love Hong Kong', units: ['Jobs people do', 'Knowing more about my community', 'Travelling around', 'Special people, special things'] },
  { id: 'ks2-neighbourhood', stage: 2, pdfPage: 1, name: 'My Neighbourhood', units: ['Home and school', 'Rules and behaviours', 'Streetwise'] },
  { id: 'ks2-beauty', stage: 2, pdfPage: 1, name: 'Beauty', units: ['Beautiful words'] },
  { id: 'ks3-teenage-life', stage: 3, pdfPage: 2, name: 'Teenage Life', units: ['Leisure and hobbies', 'Growing up', 'Being fashionable'] },
  { id: 'ks3-rights-responsibilities', stage: 3, pdfPage: 2, name: 'Rights and Responsibilities', units: ['At home', 'In a group (class, peer, school, neighbourhood)'] },
  { id: 'ks3-getting-along', stage: 3, pdfPage: 2, name: 'Getting Along with Others', units: ['Friendship and dating', 'Sharing, co-operation, rivalry'] },
  { id: 'ks3-study-work', stage: 3, pdfPage: 2, name: 'Study, School Life and Work', units: ['Study and related pleasure/problems'] },
  { id: 'ks3-cultures', stage: 3, pdfPage: 2, name: 'Cultures of the World', units: ['Travelling and visiting', 'Customs, clothes and food for different places'] },
  { id: 'ks3-wonderful-things', stage: 3, pdfPage: 2, name: 'Wonderful Things', units: ['Successful people and amazing deeds', 'Great stories', 'Precious things'] },
  { id: 'ks3-nature', stage: 3, pdfPage: 2, name: 'Nature and Environment', units: ['Protecting the environment', 'Resources and energy conservation'] },
  { id: 'ks4-getting-along', stage: 4, pdfPage: 2, name: 'Getting Along with Others', units: ['Friendship and dating', 'Sharing, co-operation, rivalry'] },
  { id: 'ks4-study-work', stage: 4, pdfPage: 2, name: 'Study, School Life and Work', units: ['Study and related pleasure/problems', 'Experiments and projects', 'Occupations, careers and prospects'] },
  { id: 'ks4-cultures', stage: 4, pdfPage: 2, name: 'Cultures of the World', units: ['Travelling and visiting', 'Customs, clothing and food of different places'] },
  { id: 'ks4-wonderful-things', stage: 4, pdfPage: 2, name: 'Wonderful Things', units: ['Successful people and amazing deeds', 'Great stories', 'Precious things'] },
  { id: 'ks4-nature', stage: 4, pdfPage: 2, name: 'Nature and Environment', units: ['Protecting the environment', 'Resources and energy conservation'] },
  { id: 'ks4-individual-society', stage: 4, pdfPage: 2, name: 'The Individual and Society', units: ['Crime', 'Human rights (personal rights, civic rights, respect)'] },
  { id: 'ks4-communicating', stage: 4, pdfPage: 2, name: 'Communicating', units: ['The media and publications', 'The Internet'] },
  { id: 'ks4-technology', stage: 4, pdfPage: 2, name: 'Technology', units: ['Changes brought about by technology'] },
  { id: 'ks4-leisure-entertainment', stage: 4, pdfPage: 2, name: 'Leisure and Entertainment', units: ['The world of sports', '\u201cShowbiz\u201d'] },
]
