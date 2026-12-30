import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  ClipboardCheck,
  Download,
  FileText,
  Gamepad2,
  GraduationCap,
  History,
  Image,
  Layers3,
  LayoutList,
  Map,
  Maximize2,
  MessageCircleQuestion,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Presentation,
  Plus,
  Search,
  Settings,
  Send,
  Sparkles,
  Target,
  UserRound,
  X,
} from 'lucide-react'
import { Button } from '@edcity-bnc/design-system'
import edcityLogo from '../../edcity-design-system/examples/assets/edcity-utility-logo.svg'
import { createLessonSettings } from './lesson-settings/state'
import './App.css'

const LessonSettingsWorkspace = lazy(() => import('./lesson-settings/LessonSettingsWorkspace').then((module) => ({ default: module.LessonSettingsWorkspace })))

type Screen =
  | 'toolbox'
  | 'lesson'
  | 'lesson-result'
  | 'material'
  | 'material-result'
  | 'quiz'
  | 'quiz-result'
  | 'worksheet'
  | 'worksheet-result'
  | 'materials'
  | 'recent'

type GenerationStage = 'scope' | 'sources' | 'draft' | 'complete'
type ModelChoice = 'fast' | 'balanced' | 'advanced'
type QuestionType = 'Multiple choice' | 'Matching' | 'Fill in the blanks'
type TextSize = 'default' | 'large' | 'largest'

const toolGroups = [
  { id: 'preparation', title: 'Preparation' },
  { id: 'student-practice', title: 'Student Practice' },
  { id: 'assessment', title: 'Assessment & Others' },
] as const

const tools = [
  { id: 'lesson', category: 'preparation', title: 'Lesson Plan', description: 'Set learning objectives, teaching steps and assessment focus', icon: LayoutList, route: 'lesson', recommended: true },
  { id: 'presentation', category: 'preparation', title: 'Presentation', description: 'Create illustrated classroom slides and download PowerPoint.', icon: Presentation, route: undefined, recommended: false },
  { id: 'teaching-focus', category: 'preparation', title: 'Teaching Focus Suggestions', description: 'Suggest key teaching points based on curriculum materials.', icon: Target, route: undefined, recommended: false },
  { id: 'material', category: 'student-practice', title: 'Material Generator', description: 'Create a reading passage with comprehension questions', icon: BookOpen, route: 'material', recommended: false },
  { id: 'worksheet', category: 'student-practice', title: 'Worksheet Generator', description: 'Create worksheets for classroom and home practice', icon: FileText, route: 'worksheet', recommended: false },
  { id: 'interactive-games', category: 'student-practice', title: 'Interactive Games', description: 'Create learning games for classroom projection or tablets.', icon: Gamepad2, route: undefined, recommended: false },
  { id: 'differentiated-materials', category: 'student-practice', title: 'Differentiated Learning Materials', description: 'Prepare foundation, intermediate, and advanced versions for diverse learners.', icon: Layers3, route: undefined, recommended: false },
  { id: 'quiz', category: 'assessment', title: 'Quiz Generator', description: 'Create classroom quizzes with adjustable question types', icon: ClipboardCheck, route: 'quiz', recommended: false },
  { id: 'freeform-questions', category: 'assessment', title: 'Free-form Questions', description: 'Ask about the syllabus, teaching, or assessment.', icon: MessageCircleQuestion, route: undefined, recommended: false },
] as const

const levels = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6']
const textSizeOptions: { id: TextSize; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'large', label: 'Large' },
  { id: 'largest', label: 'Largest' },
]
const modelOptions: { id: ModelChoice; label: string; description: string }[] = [
  { id: 'fast', label: 'Fast', description: 'Quick classroom drafts.' },
  { id: 'balanced', label: 'Balanced', description: 'Recommended for routine teaching preparation.' },
  { id: 'advanced', label: 'Advanced', description: 'Detailed, multi-step planning.' },
]
const isModelChoice = (value: string): value is ModelChoice => modelOptions.some((option) => option.id === value)

const exportAllowedTags = new Set(['article', 'header', 'section', 'div', 'span', 'h1', 'h2', 'h3', 'p', 'ul', 'ol', 'li', 'b', 'strong', 'em', 'br', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'label'])
const exportAllowedClasses = new Set(['document', 'lesson-document', 'reading-document', 'quiz-document', 'worksheet-document', 'document-kicker', 'sequence', 'misconceptions', 'passage', 'passage-line', 'questions', 'quiz-questions', 'worksheet-header', 'student-fields', 'worksheet-objective', 'response-lines'])
const exportBlockedTags = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'template'])

function serializeArtifact(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return ''

  const element = node as HTMLElement
  const tag = element.tagName.toLowerCase()
  if (exportBlockedTags.has(tag)) return ''
  if (tag === 'input') return '&#9744; '

  const children = [...element.childNodes].map(serializeArtifact).join('')
  if (!exportAllowedTags.has(tag)) return children

  const classes = [...element.classList].filter((className) => exportAllowedClasses.has(className))
  const classAttribute = classes.length ? ` class="${classes.join(' ')}"` : ''
  return tag === 'br' ? '<br>' : `<${tag}${classAttribute}>${children}</${tag}>`
}

function App() {
  const [screen, setScreen] = useState<Screen>('toolbox')
  const [lessonSettings, setLessonSettings] = useState(createLessonSettings)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true)
  const [sidebarTooltip, setSidebarTooltip] = useState<{ label: string; left: number; top: number } | null>(null)
  const [textSize, setTextSize] = useState<TextSize>('default')
  const [level, setLevel] = useState('S2')
  const [objective, setObjective] = useState('Identify main ideas and supporting details')
  const [topic, setTopic] = useState('A Community Park in Our Neighbourhood')
  const [strategy, setStrategy] = useState('Guided reading and pair discussion')
  const [lessonDuration, setLessonDuration] = useState('80 minutes')
  const [questionLimit, setQuestionLimit] = useState('10')
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(['Multiple choice', 'Matching'])
  const [modelChoice, setModelChoice] = useState<ModelChoice>('balanced')
  const [search, setSearch] = useState('')
  const [sourcePanel, setSourcePanel] = useState(false)

  const isToolScreen = screen !== 'toolbox' && screen !== 'materials' && screen !== 'recent'
  const navigateTo = (destination: Screen) => {
    setScreen(destination)
    if (window.matchMedia('(max-width: 700px)').matches) setSidebarCollapsed(true)
  }
  const updateSidebarTooltip = (target: EventTarget | null) => {
    const trigger = sidebarCollapsed && target instanceof Element
      ? target.closest<HTMLElement>('[data-tooltip]')
      : null
    const label = trigger?.dataset.tooltip
    if (!trigger || !label) {
      setSidebarTooltip(null)
      return
    }

    const rect = trigger.getBoundingClientRect()
    const nextTooltip = { label, left: Math.round(rect.right + 8), top: Math.round(rect.top + rect.height / 2) }
    setSidebarTooltip((current) => current?.label === label && current.left === nextTooltip.left && current.top === nextTooltip.top ? current : nextTooltip)
  }

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize
  }, [textSize])

  useEffect(() => {
    const breakpoint = window.matchMedia('(max-width: 700px)')
    const updateSidebarForViewport = (event: MediaQueryListEvent) => { if (event.matches) setSidebarCollapsed(true) }
    breakpoint.addEventListener('change', updateSidebarForViewport)
    return () => breakpoint.removeEventListener('change', updateSidebarForViewport)
  }, [])

  const exportDocument = (title: string, documentMarkup: string) => {
    const content = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Arial,sans-serif;color:#26384a;line-height:1.55;margin:32px}.document{max-width:760px;margin:auto}.document h1{font-size:24px}.document h2{font-size:17px;margin-top:24px}.document table{width:100%;border-collapse:collapse}.document th,.document td{border:1px solid #ccd6e1;padding:8px;text-align:left}.responsible-use{max-width:760px;margin:20px auto;color:#526477;font-size:12px}</style></head><body>${documentMarkup}<footer class="responsible-use"><b>Copyright and responsible use</b><p>Use this material only in accordance with applicable copyright, licence terms and school guidance.</p></footer></body></html>`
    const url = URL.createObjectURL(new Blob([content], { type: 'application/msword' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${title}.doc`
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const goBack = () => {
    if (screen.endsWith('result')) {
      setScreen(screen.replace('-result', '') as Screen)
      return
    }
    setScreen('toolbox')
  }

  return (
    <div className={`app-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      <aside
        id="app-sidebar"
        className="app-sidebar"
        aria-label={'Main navigation'}
        onPointerMove={(event) => updateSidebarTooltip(event.target)}
        onPointerLeave={() => setSidebarTooltip(null)}
        onFocusCapture={(event) => updateSidebarTooltip(event.target)}
        onBlurCapture={(event) => updateSidebarTooltip(event.relatedTarget)}
        onScroll={() => setSidebarTooltip(null)}
      >
        <div className="sidebar-toggle-row">
          <button className="sidebar-toggle" type="button" aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'} data-tooltip={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'} aria-expanded={!sidebarCollapsed} aria-controls="app-sidebar" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
            {sidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
        </div>
        <button className="sidebar-brand" type="button" onClick={() => navigateTo('toolbox')} aria-label={'Back to teaching toolbox'} data-tooltip={'Back to teaching toolbox'}>
          <span className="sidebar-logo-window">
            <img className="brand-logo" src={edcityLogo} alt="" />
          </span>
          <span className="brand-divider" aria-hidden="true" />
          <b className="sidebar-brand-label">EngEdAI</b>
        </button>
        <button className="sidebar-new-task" type="button" onClick={() => navigateTo('toolbox')} aria-label={'New task'} data-tooltip={'New task'}>
          <Plus size={19} />
          <span className="sidebar-label">{'New task'}</span>
        </button>
        <nav className="sidebar-nav" aria-label={'Workspace'}>
          <h2 className="sidebar-section-title">{'Workspace'}</h2>
          <button type="button" className="sidebar-nav-link" aria-label={'Toolbox'} data-tooltip={'Toolbox'} aria-current={isToolScreen || screen === 'toolbox' ? 'page' : undefined} onClick={() => navigateTo('toolbox')}>
            <LayoutList size={19} /><span className="sidebar-label">{'Toolbox'}</span>
          </button>
          <button type="button" className="sidebar-nav-link" aria-label={'Generated materials'} data-tooltip={'Generated materials'} aria-current={screen === 'materials' ? 'page' : undefined} onClick={() => navigateTo('materials')}>
            <FileText size={19} /><span className="sidebar-label">{'Generated materials'}</span>
          </button>
          <button type="button" className="sidebar-nav-link" aria-label={'Recent sessions'} data-tooltip={'Recent sessions'} aria-current={screen === 'recent' ? 'page' : undefined} onClick={() => navigateTo('recent')}>
            <History size={19} /><span className="sidebar-label">{'Recent sessions'}</span>
          </button>
        </nav>
        <section className="sidebar-development" aria-label={'In development'}>
          <h2 className="sidebar-section-title">{'More tools'}</h2>
          {[
            { label: 'Question bank', icon: ClipboardCheck },
            { label: 'Image library', icon: Image },
            { label: 'Class performance', icon: BarChart3 },
            { label: 'Teaching map', icon: Map },
          ].map(({ label, icon: Icon }) => {
            const tooltip = `${label} — ${'In development'}`
            return (
              <button key={label} type="button" className="sidebar-nav-link sidebar-upcoming" aria-label={tooltip} data-tooltip={tooltip} disabled>
                <Icon size={19} />
                <span className="sidebar-label">{label}<small>{'In development'}</small></span>
              </button>
            )
          })}
        </section>
        <div className="sidebar-bottom">
          <details className="sidebar-settings-menu" hidden>
            <summary className="sidebar-nav-link" aria-label={'Accessibility settings'} data-tooltip={'Accessibility settings'}>
              <Settings size={19} /><span className="sidebar-label">{'Accessibility settings'}</span>
            </summary>
            <div className="sidebar-settings-panel">
              <section role="group" aria-label={'Text size'}>
                <p>{'Text size'}</p>
                <div className="header-options">
                  {textSizeOptions.map((option) => (
                    <button key={option.id} type="button" className="header-option" aria-pressed={textSize === option.id} onClick={() => setTextSize(option.id)}>
                      {option.label}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </details>
          <div className="profile-display">
            <span className="avatar"><UserRound size={18} /></span>
            <span className="profile-copy sidebar-profile-copy"><b>Ms. Chan</b><small>{'English Teacher'}</small></span>
          </div>
        </div>
      </aside>
      {sidebarCollapsed && sidebarTooltip && (
        <div className="sidebar-tooltip" role="tooltip" style={{ left: sidebarTooltip.left, top: sidebarTooltip.top }}>
          {sidebarTooltip.label}
        </div>
      )}
      {!sidebarCollapsed && <button className="sidebar-backdrop" type="button" aria-label={'Close navigation'} onClick={() => setSidebarCollapsed(true)} />}
      <div className="app-content">
        {sidebarCollapsed && (
          <button
            className="sidebar-toggle mobile-sidebar-toggle"
            type="button"
            aria-label={'Expand navigation'}
            data-tooltip={'Expand navigation'}
            aria-expanded="false"
            aria-controls="app-sidebar"
            onPointerEnter={(event) => updateSidebarTooltip(event.currentTarget)}
            onPointerLeave={() => setSidebarTooltip(null)}
            onFocus={(event) => updateSidebarTooltip(event.currentTarget)}
            onBlur={(event) => updateSidebarTooltip(event.relatedTarget)}
            onClick={() => setSidebarCollapsed(false)}
          >
            <PanelLeftOpen size={20} />
          </button>
        )}

      {screen === 'toolbox' ? (
        <main className="toolbox-page">
          <section className="welcome">
            <div>
              <h1>{'Welcome back, Ms. Chan.'}</h1>
              <p>{'Create English teaching content for your classroom.'}</p>
            </div>
          </section>

          <section className="tool-grid-section">
            <div className="tool-filter-panel">
              <div className="tool-filter-heading">
                <h2>{'Find a tool'}</h2>
                <button type="button" onClick={() => setSearch('')}>{'Reset'}</button>
              </div>
              <label className="search-box">
                <Search size={17} />
                <input aria-label={'Search English teaching tools'} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={'Search English teaching tools'} />
              </label>
              <label className="field tool-year-filter">
                <span>{'Year / Form'}</span>
                <select value={level} onChange={(event) => setLevel(event.target.value)}>
                  {levels.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <div className="tool-category-grid">
              {toolGroups.map((group) => {
                const groupTools = tools.filter((tool) =>
                  tool.category === group.id && (tool.title.includes(search) || tool.description.includes(search)),
                )
                if (groupTools.length === 0) return null
                return (
                  <section className="tool-category" key={group.id} aria-labelledby={`tool-category-${group.id}`}>
                    <h2 id={`tool-category-${group.id}`}>{group.title}</h2>
                    <div className="tool-category-cards">
                      {groupTools.map((tool) => {
                        const Icon = tool.icon
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            className={`tool-card${tool.recommended ? ' recommended' : ''}${tool.route ? '' : ' in-development'}`}
                            disabled={!tool.route}
                            onClick={() => { if (tool.route) setScreen(tool.route) }}
                          >
                            {tool.recommended && <span className="tool-card-badge">{'Suggested starting point'}</span>}
                            <span className="tool-icon"><Icon size={21} /></span>
                            <span className="tool-copy">
                              <b>{tool.title}</b>
                              <small>{tool.description}</small>
                              {!tool.route && <span className="tool-card-status">{'In development'}</span>}
                            </span>
                            {tool.route && <ArrowRight className="tool-arrow" size={18} />}
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </div>
          </section>
        </main>
      ) : screen === 'materials' || screen === 'recent' ? (
        <main className="activity-page">
          <span className="eyebrow">{'Your workspace'}</span>
          <h1>{(screen === 'materials' ? 'Generated materials' : 'Recent sessions')}</h1>
          <section className="activity-empty" role="status">
            <span className="activity-empty-icon">{screen === 'materials' ? <FileText size={24} /> : <BookOpen size={24} />}</span>
            <h2>{(screen === 'materials' ? 'No generated materials yet' : 'No recent sessions yet')}</h2>
            <p>{(screen === 'materials' ? 'Materials you create will appear here.' : 'Your recent teaching sessions will appear here.')}</p>
            <Button onClick={() => navigateTo('toolbox')}>{'Start a new task'}</Button>
          </section>
        </main>
      ) : (
        <main className="workspace">
          {isToolScreen && screen !== 'lesson' && (
            <div className="workspace-top">
              <button type="button" className="back-button" onClick={goBack} aria-label={'Back'}><ArrowLeft size={18} /> {'Back'}</button>
              <div className="workflow">
                {[
                  ['lesson', 'Lesson Plan'],
                  ['material', 'Reading Material'],
                  ['quiz', 'Quiz'],
                  ['worksheet', 'Worksheet'],
                ].map(([id, label], index) => (
                  <button type="button" key={id} className={screen.startsWith(id) ? 'current' : ''} onClick={() => setScreen(id as Screen)}>
                    <span>{index + 1}</span>{label}
                  </button>
                ))}
              </div>
              <button type="button" className="clear-button" onClick={() => setScreen('toolbox')} aria-label={'Back to tools'}>{'Back to tools'}</button>
            </div>
          )}

          {screen === 'lesson' && (
            <Suspense fallback={<div className="activity-empty" role="status">{'Loading lesson settings...'}</div>}>
              <LessonSettingsWorkspace
                settings={lessonSettings}
                onChange={setLessonSettings}
                onBack={() => navigateTo('toolbox')}
              />
            </Suspense>
          )}

          {screen === 'lesson-result' && (
            <ToolPanel
              key="lesson"
              kind="lesson"
              screen={screen}
              level={level}
              objective={objective}
              topic={topic}
              strategy={strategy}
              lessonDuration={lessonDuration}
              questionLimit={questionLimit}
              questionTypes={questionTypes}
              modelChoice={modelChoice}
              setLevel={setLevel}
              setObjective={setObjective}
              setTopic={setTopic}
              setStrategy={setStrategy}
              setLessonDuration={setLessonDuration}
              setQuestionLimit={setQuestionLimit}
              setQuestionTypes={setQuestionTypes}
              setModelChoice={setModelChoice}
              onEditScope={() => setScreen('lesson')}
              sourcePanel={sourcePanel}
              setSourcePanel={setSourcePanel}
              onGenerate={() => setScreen('lesson-result')}
              onContinue={() => setScreen('material')}
              onExport={(markup) => exportDocument('S2 Lesson Plan - Main Ideas and Supporting Details', markup)}
            />
          )}

          {(screen === 'material' || screen === 'material-result') && (
            <ToolPanel
              key="material"
              kind="material"
              screen={screen}
              level={level}
              objective={objective}
              topic={topic}
              strategy={strategy}
              lessonDuration={lessonDuration}
              questionLimit={questionLimit}
              questionTypes={questionTypes}
              modelChoice={modelChoice}
              setLevel={setLevel}
              setObjective={setObjective}
              setTopic={setTopic}
              setStrategy={setStrategy}
              setLessonDuration={setLessonDuration}
              setQuestionLimit={setQuestionLimit}
              setQuestionTypes={setQuestionTypes}
              setModelChoice={setModelChoice}
              onEditScope={() => setScreen('material')}
              sourcePanel={sourcePanel}
              setSourcePanel={setSourcePanel}
              onGenerate={() => setScreen('material-result')}
              onContinue={() => setScreen('quiz')}
              onExport={(markup) => exportDocument('S2 Reading Passage - Main Ideas and Supporting Details', markup)}
            />
          )}

          {(screen === 'quiz' || screen === 'quiz-result') && (
            <ToolPanel
              key="quiz"
              kind="quiz"
              screen={screen}
              level={level}
              objective={objective}
              topic={topic}
              strategy={strategy}
              lessonDuration={lessonDuration}
              questionLimit={questionLimit}
              questionTypes={questionTypes}
              modelChoice={modelChoice}
              setLevel={setLevel}
              setObjective={setObjective}
              setTopic={setTopic}
              setStrategy={setStrategy}
              setLessonDuration={setLessonDuration}
              setQuestionLimit={setQuestionLimit}
              setQuestionTypes={setQuestionTypes}
              setModelChoice={setModelChoice}
              onEditScope={() => setScreen('quiz')}
              sourcePanel={sourcePanel}
              setSourcePanel={setSourcePanel}
              onGenerate={() => setScreen('quiz-result')}
              onContinue={() => setScreen('worksheet')}
              onExport={(markup) => exportDocument('S2 Reading Quiz - Main Ideas and Supporting Details', markup)}
            />
          )}

          {(screen === 'worksheet' || screen === 'worksheet-result') && (
            <ToolPanel
              key="worksheet"
              kind="worksheet"
              screen={screen}
              level={level}
              objective={objective}
              topic={topic}
              strategy={strategy}
              lessonDuration={lessonDuration}
              questionLimit={questionLimit}
              questionTypes={questionTypes}
              modelChoice={modelChoice}
              setLevel={setLevel}
              setObjective={setObjective}
              setTopic={setTopic}
              setStrategy={setStrategy}
              setLessonDuration={setLessonDuration}
              setQuestionLimit={setQuestionLimit}
              setQuestionTypes={setQuestionTypes}
              setModelChoice={setModelChoice}
              onEditScope={() => setScreen('worksheet')}
              sourcePanel={sourcePanel}
              setSourcePanel={setSourcePanel}
              onGenerate={() => setScreen('worksheet-result')}
              onContinue={() => setScreen('toolbox')}
              onExport={(markup) => exportDocument('S2 Reading Worksheet - Main Ideas and Supporting Details', markup)}
            />
          )}
        </main>
      )}
      </div>
    </div>
  )
}

interface ToolPanelProps {
  kind: 'lesson' | 'material' | 'quiz' | 'worksheet'
  screen: Screen
  level: string
  objective: string
  topic: string
  strategy: string
  lessonDuration: string
  questionLimit: string
  questionTypes: QuestionType[]
  modelChoice: ModelChoice
  setLevel: (value: string) => void
  setObjective: (value: string) => void
  setTopic: (value: string) => void
  setStrategy: (value: string) => void
  setLessonDuration: (value: string) => void
  setQuestionLimit: (value: string) => void
  setQuestionTypes: (value: QuestionType[]) => void
  setModelChoice: (value: ModelChoice) => void
  onEditScope: () => void
  sourcePanel: boolean
  setSourcePanel: (value: boolean) => void
  onGenerate: () => void
  onContinue: () => void
  onExport: (documentMarkup: string) => void
}

function ToolPanel(props: ToolPanelProps) {
  const { kind, screen, level, objective, topic, strategy, lessonDuration, questionLimit, questionTypes, modelChoice, setLevel, setObjective, setTopic, setStrategy, setLessonDuration, setQuestionLimit, setQuestionTypes, setModelChoice, onEditScope, sourcePanel, setSourcePanel, onGenerate, onContinue, onExport } = props
  const result = screen.endsWith('result')
  const title = (kind === 'lesson' ? 'Lesson Plan' : kind === 'material' ? 'Material Generator' : kind === 'quiz' ? 'Quiz Generator' : 'Worksheet Generator')
  const artifactName = (kind === 'lesson' ? 'Lesson Plan' : kind === 'material' ? 'Reading Material' : kind === 'quiz' ? 'Quiz' : 'Worksheet')
  const artifactNoun = kind === 'lesson' ? 'lesson plan' : kind === 'material' ? 'reading material' : kind === 'quiz' ? 'quiz' : 'worksheet'
  const [generationStage, setGenerationStage] = useState<GenerationStage>('scope')
  const [generationRun, setGenerationRun] = useState(0)
  const [followUpText, setFollowUpText] = useState('')
  const [followUps, setFollowUps] = useState<string[]>([])
  const [artifactOpen, setArtifactOpen] = useState(false)
  const [artifactFullscreen, setArtifactFullscreen] = useState(false)
  const [artifactEditing, setArtifactEditing] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const artifactRef = useRef<HTMLDivElement>(null)
  const artifactTriggerRef = useRef<HTMLButtonElement>(null)
  const artifactCloseRef = useRef<HTMLButtonElement>(null)
  const alignmentTriggerRef = useRef<HTMLButtonElement>(null)
  const chatThreadRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!result || generationRun === 0) return

    const sourceTimer = window.setTimeout(() => setGenerationStage('sources'), 650)
    const draftTimer = window.setTimeout(() => setGenerationStage('draft'), 1350)
    const completeTimer = window.setTimeout(() => {
      setGenerationStage('complete')
      if (followUps.length === 0) setArtifactOpen(true)
    }, 2200)
    return () => {
      window.clearTimeout(sourceTimer)
      window.clearTimeout(draftTimer)
      window.clearTimeout(completeTimer)
    }
  }, [followUps.length, generationRun, result])

  useEffect(() => {
    if (artifactOpen) {
      artifactCloseRef.current?.focus()
    } else {
      artifactTriggerRef.current?.focus()
    }
  }, [artifactOpen])

  useEffect(() => {
    if (!result || generationRun === 0 || !chatThreadRef.current) return

    const composer = composerRef.current
    const visibleBottom = composer && composer.getClientRects().length > 0
      ? composer.getBoundingClientRect().top
      : window.innerHeight
    const overflow = chatThreadRef.current.getBoundingClientRect().bottom - visibleBottom + 16
    if (overflow > 0) {
      window.scrollBy({
        top: overflow,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
  }, [result, generationRun, generationStage, artifactOpen, sourcePanel])

  const downloadArtifact = () => {
    if (!artifactRef.current) {
      setDownloadError('The document is not ready to download. Please reopen it and try again.')
      return
    }
    onExport(serializeArtifact(artifactRef.current))
    setDownloaded(true)
    setDownloadError('')
  }

  const beginGeneration = () => {
    setGenerationStage('scope')
    setFollowUps([])
    setArtifactOpen(false)
    setArtifactFullscreen(false)
    setArtifactEditing(false)
    setDownloaded(false)
    setDownloadError('')
    setSourcePanel(false)
    setGenerationRun((run) => run + 1)
    onGenerate()
  }

  const submitFollowUp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const message = followUpText.trim()
    if (!message) return
    setFollowUps((messages) => [...messages, message])
    setFollowUpText('')
    setGenerationStage('scope')
    setArtifactEditing(false)
    setGenerationRun((run) => run + 1)
  }

  if (result) {
    const initialRequest = 'Create a {artifact} using this teaching scope.'.replace('{artifact}', artifactNoun)
    const selectedModel = modelOptions.find((option) => option.id === modelChoice) ?? modelOptions[1]
    const initialProgressStage = followUps.length === 0 ? generationStage : 'complete'
    const outputReady = followUps.length > 0 || generationStage === 'complete'

    return (
      <div className={`conversation-layout${artifactOpen ? ' has-artifact-panel' : ''}${artifactOpen && sourcePanel ? ' has-review-panel' : ''}`}>
        <section className="conversation-main">
          <div className="scope-summary">
            <div className="scope-summary-heading">
              <div><h2>{'Teaching scope'}</h2><p>{'Review or edit the lesson details.'}</p></div>
            <Button variant="outline" size="sm" onClick={() => { setArtifactOpen(false); setSourcePanel(false); onEditScope() }}>{'Edit scope'}</Button>
            </div>
            <div className="scope-chips">
              <span><b>{'Year / Form'}</b>{level}</span>
              <span><b>{'Topic'}</b>{topic}</span>
              <span><b>{'Learning focus'}</b>{objective}</span>
              <span><b>{'Teaching approach'}</b>{strategy}</span>
              {kind === 'lesson' && <span><b>{'Lesson duration'}</b>{lessonDuration}</span>}
              {(kind === 'quiz' || kind === 'worksheet') && (
                <>
                  <span><b>{'Question types'}</b>{questionTypes.length ? questionTypes.join(', ') : 'None selected'}</span>
                  <span><b>{'Maximum questions'}</b>{questionLimit}</span>
                </>
              )}
            </div>
          </div>

          <div className="chat-thread" ref={chatThreadRef}>
            <div className="user-message">{initialRequest}</div>
            <AssistantMessage>
              <div className="assistant-intro">
                <b>{'English Teaching Assistant'}</b>
              </div>
              <p className="assistant-copy">{outputReady ? 'Your {artifact} is ready to review.'.replace('{artifact}', artifactNoun) : 'I’m reviewing your teaching scope and preparing the requested materials.'}</p>
              <GenerationProgress stage={initialProgressStage} />
              {outputReady && (
                <>
                  <div className="artifact-card">
                    <span className="artifact-card-mark" aria-hidden="true"><FileText size={20} /></span>
                    <div className="artifact-card-copy">
                      <b>{artifactName}</b>
                      <span>{'Open the artefact to edit or download it.'}</span>
                    </div>
                    <div className="artifact-card-actions">
                      <Button variant="outline" size="sm" onClick={() => { setArtifactOpen(true); setArtifactFullscreen(true); setSourcePanel(true) }}>{'Review curriculum alignment'}</Button>
                      <button
                        ref={artifactTriggerRef}
                        type="button"
                        className="artifact-open-button"
                        aria-controls="artifact-panel"
                        aria-expanded={artifactOpen}
                        onClick={() => { setSourcePanel(false); setArtifactOpen(true) }}
                      >
                        {'Open artefact'} <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="conversation-next">
                    <Button variant="default" onClick={() => { setArtifactOpen(false); setSourcePanel(false); onContinue() }}>
                      {(kind === 'worksheet' ? 'Finish' : 'Next tool')} <ArrowRight size={16} />
                    </Button>
                  </div>
                </>
              )}
            </AssistantMessage>

            {followUps.map((message, index) => {
              const isLatest = index === followUps.length - 1
              return (
                <div className="follow-up-turn" key={`${index}-${message}`}>
                  <div className="user-message">{message}</div>
                  <AssistantMessage>
                    <div className="assistant-intro">
                      <b>{'English Teaching Assistant'}</b>
                    </div>
                    {isLatest ? <GenerationProgress stage={generationStage} compact /> : <GenerationProgress stage="complete" compact />}
                    {(!isLatest || generationStage === 'complete') && (
                      <p className="follow-up-acknowledgement">{'Your request is noted.'}</p>
                    )}
                  </AssistantMessage>
                </div>
              )
            })}
          </div>
        </section>

        <aside
          id="artifact-panel"
          className={`artifact-panel${artifactOpen ? ' is-open' : ''}${artifactFullscreen ? ' is-fullscreen' : ''}`}
          role="dialog"
          aria-hidden={!artifactOpen}
          aria-modal={artifactOpen && artifactFullscreen ? true : undefined}
          aria-labelledby="artifact-panel-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              if (artifactFullscreen) setArtifactFullscreen(false)
              else setArtifactOpen(false)
            } else if (event.key === 'Tab' && artifactFullscreen) {
              const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>(
                'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
              )].filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden')
              const first = focusable[0]
              const last = focusable[focusable.length - 1]
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last?.focus()
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first?.focus()
              }
            }
          }}
        >
          <header className="artifact-panel-header">
            <div>
              <h2 id="artifact-panel-title">{artifactName}</h2>
              <p>{level} · English</p>
            </div>
            <div className="artifact-header-actions">
              <button type="button" className="artifact-close artifact-fullscreen" onClick={() => setArtifactFullscreen(!artifactFullscreen)} aria-label={(artifactFullscreen ? 'Exit full screen' : 'Full screen')} title={(artifactFullscreen ? 'Exit full screen' : 'Full screen')} tabIndex={artifactOpen ? 0 : -1}>
                {artifactFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                <span>{(artifactFullscreen ? 'Exit full screen' : 'Full screen')}</span>
              </button>
              <button ref={artifactCloseRef} type="button" className="artifact-close" onClick={() => { setArtifactOpen(false); setArtifactFullscreen(false) }} aria-label={'Close artefact panel'} tabIndex={artifactOpen ? 0 : -1}>
                <X size={20} />
              </button>
            </div>
          </header>
          <div className="artifact-panel-toolbar">
            <Button ref={alignmentTriggerRef} variant="outline" size="sm" aria-expanded={sourcePanel} aria-controls="alignment-review" onClick={() => { if (!sourcePanel) setArtifactFullscreen(true); setSourcePanel(!sourcePanel) }}>{'Review curriculum alignment'}</Button>
            <Button variant="outline" size="sm" aria-pressed={artifactEditing} onClick={() => setArtifactEditing((editing) => !editing)}>
              {artifactEditing ? <Check size={16} /> : <Pencil size={16} />}
              {(artifactEditing ? 'Save changes' : 'Edit')}
            </Button>
            <Button variant="default" size="sm" onClick={downloadArtifact}><Download size={16} /> {'Download Word'}</Button>
          </div>
          {downloaded && <div className="download-notice" role="status"><Check size={15} /> {'Word document downloaded'}</div>}
          {downloadError && <p className="download-error" role="alert">{downloadError}</p>}
          <div className="artifact-panel-workspace">
            {sourcePanel && (
              <aside id="alignment-review" className="source-panel" aria-label={'References and curriculum alignment'} tabIndex={0}>
                <div className="source-panel-heading"><h2>{'References & curriculum alignment'}</h2><button type="button" onClick={() => { setSourcePanel(false); alignmentTriggerRef.current?.focus() }} aria-label={'Close'}><X size={18} /></button></div>
                <SourcePanel kind={kind} />
              </aside>
            )}
            <div className="artifact-panel-content" role="region" aria-label={'Artefact content'} tabIndex={0}>
              <div
                ref={artifactRef}
                className={`artifact-editor${artifactEditing ? ' editing' : ''}`}
                contentEditable={artifactEditing}
                suppressContentEditableWarning
                role={artifactEditing ? 'textbox' : undefined}
                aria-label={artifactEditing ? 'Editable artefact' : undefined}
                aria-multiline={artifactEditing}
                tabIndex={artifactEditing ? 0 : undefined}
                onPaste={(event) => {
                  event.preventDefault()
                  const selection = window.getSelection()
                  if (!selection?.rangeCount) return
                  const range = selection.getRangeAt(0)
                  if (!event.currentTarget.contains(range.commonAncestorContainer)) return

                  range.deleteContents()
                  const fragment = document.createDocumentFragment()
                  event.clipboardData.getData('text/plain').split(/\r\n?|\n/).forEach((line, index) => {
                    if (index > 0) fragment.append(document.createElement('br'))
                    fragment.append(document.createTextNode(line))
                  })
                  range.insertNode(fragment)
                  range.collapse(false)
                  selection.removeAllRanges()
                  selection.addRange(range)
                }}
                onDrop={(event) => event.preventDefault()}
              >
                {kind === 'lesson' && <LessonResult />}
                {kind === 'material' && <MaterialResult />}
                {kind === 'quiz' && <QuizResult />}
                {kind === 'worksheet' && <WorksheetResult />}
              </div>
              <ResponsibleUseNotice />
            </div>
          </div>
        </aside>

        <form className="chat-composer" ref={composerRef} onSubmit={submitFollowUp}>
          <label htmlFor="follow-up-message">{'Follow-up request'}</label>
          <textarea
            id="follow-up-message"
            value={followUpText}
            onChange={(event) => setFollowUpText(event.target.value)}
            placeholder={'For example, add a lesson hook...'}
            rows={1}
            disabled={generationStage !== 'complete'}
          />
          <div className="composer-footer">
            <div className="model-control">
              <label htmlFor="assistant-model">{'Model'}</label>
              <select id="assistant-model" value={modelChoice} onChange={(event) => {
                if (isModelChoice(event.target.value)) setModelChoice(event.target.value)
              }}>
              {modelOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
              <span>{selectedModel.description}</span>
            </div>
            <Button variant="default" size="sm" type="submit" disabled={!followUpText.trim() || generationStage !== 'complete'}>
              <Send size={15} /> {'Send'}
            </Button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="generator-layout">
      <div className="generator-header">
        <span className="generator-icon">{kind === 'lesson' ? <LayoutList /> : kind === 'material' ? <BookOpen /> : kind === 'quiz' ? <ClipboardCheck /> : <FileText />}</span>
        <div><span className="section-kicker">{'ENGLISH'} · {level}</span><h1>{title}</h1><p>{'Create English teaching content for your classroom.'}</p></div>
      </div>

      <div className="generator-grid">
        <section className="generator-form">
          <h2>{'Lesson setup'}</h2>
          <label className="field">
            <span>{'Year / Form'}</span>
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              {levels.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{'Learning focus'}</span>
            <select value={objective} onChange={(event) => setObjective(event.target.value)}>
              <option value="Identify main ideas and supporting details">{'Identify main ideas and supporting details'}</option>
              <option value="Make inferences using textual evidence">{'Make inferences using textual evidence'}</option>
              <option value="Understand vocabulary in context">{'Understand vocabulary in context'}</option>
            </select>
          </label>

          <label className="field">
            <span>{(kind === 'material' ? 'Passage topic' : 'Lesson topic')}</span>
            <input value={topic} onChange={(event) => setTopic(event.target.value)} />
          </label>

          <label className="field">
            <span>{'Teaching approach'}</span>
            <select value={strategy} onChange={(event) => setStrategy(event.target.value)}>
              <option value="Guided reading and pair discussion">{'Guided reading and pair discussion'}</option>
              <option value="Explicit teacher modelling">{'Explicit teacher modelling'}</option>
              <option value="Collaborative discussion">{'Collaborative discussion'}</option>
            </select>
          </label>

          {kind === 'lesson' && (
            <label className="field">
              <span>{'Lesson duration'}</span>
              <select value={lessonDuration} onChange={(event) => setLessonDuration(event.target.value)}><option value="40 minutes">{'40 minutes'}</option><option value="80 minutes">{'80 minutes'}</option></select>
            </label>
          )}

          {(kind === 'quiz' || kind === 'worksheet') && (
            <>
              <fieldset className="type-options">
                <legend>{'Question types'}</legend>
                {(['Multiple choice', 'Matching', 'Fill in the blanks'] as const).map((questionType) => (
                  <label key={questionType}>
                    <input
                      type="checkbox"
                      checked={questionTypes.includes(questionType)}
                      onChange={(event) => setQuestionTypes(
                        event.target.checked
                          ? [...questionTypes, questionType]
                          : questionTypes.filter((selectedType) => selectedType !== questionType),
                      )}
                    />
                    {questionType}
                  </label>
                ))}
              </fieldset>
              <label className="field">
                <span>{'Maximum number of questions'}</span>
                <select value={questionLimit} onChange={(event) => setQuestionLimit(event.target.value)}><option>5</option><option>10</option><option>15</option></select>
              </label>
              {questionTypes.length === 0 && <p className="field-error" role="alert">{'Select at least one question type to continue.'}</p>}
            </>
          )}

          {kind === 'material' && (
            <div className="format-note"><FileText size={16} /><span>{'Line numbers will be added, and comprehension questions will match the relevant passage lines.'}</span></div>
          )}

          <Button variant="default" size="lg" onClick={beginGeneration} disabled={(kind === 'quiz' || kind === 'worksheet') && questionTypes.length === 0}>
            <Sparkles size={17} /> {'Start in chat'}
          </Button>
        </section>

        <aside className="context-card">
          <h2>{'Lesson context'}</h2>
          <dl>
            <div><dt>{'Year / Form'}</dt><dd>{level}</dd></div>
            <div><dt>{'Learning focus'}</dt><dd>{objective}</dd></div>
            <div><dt>{'Topic'}</dt><dd>{topic}</dd></div>
            <div><dt>{'Teaching approach'}</dt><dd>{strategy}</dd></div>
            <div><dt>{'Difficulty'}</dt><dd>{'SECG / KS3 with support'}</dd></div>
          </dl>
          <div className="alignment-summary">
            <span><Check size={14} /> {'Curriculum alignment'}</span>
            <p>{'Review curriculum alignment and key terminology.'}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function AssistantMessage({ children }: { children: ReactNode }) {
  return (
    <div className="assistant-message">
      <span className="assistant-mark" aria-hidden="true"><GraduationCap size={18} /></span>
      <div className="assistant-message-body">{children}</div>
    </div>
  )
}

function GenerationProgress({ stage, compact = false }: { stage: GenerationStage; compact?: boolean; }) {
  const steps = [
    { id: 'scope', label: 'Reviewing the teaching scope' },
    { id: 'sources', label: 'Simulating a reference review' },
    { id: 'draft', label: 'Preparing your materials' },
  ] as const
  const currentIndex = steps.findIndex((step) => step.id === stage)

  return (
    <ol className={`generation-progress${compact ? ' compact' : ''}`} aria-label={'Generation progress'} aria-live="polite">
      {steps.map((step, index) => {
        const complete = stage === 'complete' || index < currentIndex
        const active = stage !== 'complete' && index === currentIndex
        return (
          <li key={step.id} className={complete ? 'complete' : active ? 'active' : ''}>
            <span className="progress-mark" aria-hidden="true">{complete ? <Check size={13} /> : index + 1}</span>
            <span>{step.label}</span>
            {active && <span className="progress-state">{'In progress'}</span>}
          </li>
        )
      })}
    </ol>
  )
}

function LessonResult() {
  return (
    <article className="document lesson-document">
      <header>
        <span className="document-kicker">SAMPLE LESSON · S2 · 80 MINUTES</span>
        <h1>Lesson Plan: Identifying Main Ideas and Supporting Details</h1>
      </header>
      <section>
        <h2>Learning objectives</h2>
        <ul>
          <li>Identify the main idea of a descriptive text.</li>
          <li>Locate supporting details and explain how they develop the main idea.</li>
          <li>Use evidence from the passage in short written responses.</li>
        </ul>
      </section>
      <section>
        <h2>Lesson Hook</h2>
        <p>Show three short descriptions of places. Ask students to decide which description is broad and which focuses on specific evidence.</p>
      </section>
      <section>
        <h2>Teaching sequence</h2>
        <ol className="sequence">
          <li><b>Engage · 10 min</b><span>Students sort topic statements and supporting details.</span></li>
          <li><b>Model · 15 min</b><span>Teacher demonstrates locating a main idea and matching evidence.</span></li>
          <li><b>Practise · 35 min</b><span>Pairs annotate the line-numbered passage.</span></li>
          <li><b>Apply · 15 min</b><span>Students write a three-sentence evidence-based summary.</span></li>
          <li><b>Review · 5 min</b><span>Exit ticket: one main idea and two supporting details.</span></li>
        </ol>
      </section>
      <section>
        <h2>Common Misconceptions</h2>
        <div className="misconceptions">
          <p><b>“The first sentence is always the main idea.”</b><br />Teach students to check whether other sentences develop or support it.</p>
          <p><b>“A detail is the same as the main idea.”</b><br />Compare broad statements with specific evidence.</p>
        </div>
      </section>
    </article>
  )
}

function MaterialResult() {
  return (
    <article className="document reading-document">
      <header>
        <span className="document-kicker">READING COMPREHENSION · S2</span>
        <h1>A Community Park in Our Neighbourhood</h1>
      </header>
      <section className="passage">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((line) => (
          <p key={line} className="passage-line">
            <span>{line}</span>
            {{
              1: 'A park in the centre of our neighbourhood is more than a place to exercise.',
              2: 'It gives residents a shared space to meet, rest and take part in community activities.',
              3: 'At weekends, families use the open lawn for picnics and games.',
              4: 'Older residents sit under the trees while children ride bicycles along the paths.',
              5: 'The park also helps the community remain environmentally friendly.',
              6: 'Recycling bins encourage visitors to reduce waste, and native plants provide habitats for insects.',
              7: 'During a recent festival, volunteers organised a clean-up and planted flowers near the entrance.',
              8: 'These activities show that the park is both a green space and a place for community connection.',
            }[line]}
          </p>
        ))}
      </section>
      <section className="questions">
        <h2>Comprehension questions</h2>
        <ol>
          <li>What is the main idea of paragraph 1? <span>Lines 1-2</span></li>
          <li>Name two ways the park is used at weekends. <span>Lines 3-4</span></li>
          <li>How do the recycling bins and native plants support environmental responsibility? <span>Lines 5-6</span></li>
          <li>Why does the writer describe the festival activities as evidence of community connection? <span>Lines 7-8</span></li>
        </ol>
      </section>
    </article>
  )
}

function QuizResult() {
  return (
    <article className="document quiz-document">
      <header><span className="document-kicker">QUIZ · 10 QUESTIONS</span><h1>Reading Check: Main Ideas and Supporting Details</h1></header>
      <ol className="quiz-questions">
        {[
          ['What is the main idea of the passage?', ['The park provides exercise equipment.', 'The park is mainly a tourist attraction.', 'The park supports recreation and community connection.', 'The park is only for children.']],
          ['Which detail supports the idea that the park helps residents connect?', ['Recycling bins are placed near the entrance.', 'Older residents sit under the trees.', 'Native plants provide habitats.', 'Volunteers planted flowers.']],
          ['How does the writer support the claim that the park is environmentally friendly?', ['By naming different sports.', 'By describing recycling and native plants.', 'By explaining park opening hours.', 'By comparing different neighbourhoods.']],
        ].map(([question, options], index) => (
          <li key={question as string}><h2>{index + 1}. {question}</h2>{(options as string[]).map((option) => <label key={option}><input type="radio" name={`question-${index}`} /> {option}</label>)}</li>
        ))}
      </ol>
    </article>
  )
}

function WorksheetResult() {
  return (
    <article className="document worksheet-document">
      <header className="worksheet-header">
        <div><span className="document-kicker">ENGLISH WORKSHEET · S2</span><h1>Main Ideas and Supporting Details</h1></div>
        <div className="student-fields"><span>Name: __________________</span><span>Class: ______  Date: ______</span></div>
      </header>
      <section className="worksheet-objective"><b>Learning objective</b><p>Locate a main idea and support it with relevant details from a short passage.</p></section>
      <section>
        <h2>A. Main idea matching</h2>
        <table>
          <thead><tr><th>Supporting detail</th><th>Main idea</th></tr></thead>
          <tbody>
            <tr><td>Recycling bins and native plants</td><td>A. Recreation<br />B. Environmental responsibility<br />C. Community connection</td></tr>
            <tr><td>Families picnic and residents meet</td><td>A. Recreation<br />B. Environmental responsibility<br />C. Community connection</td></tr>
          </tbody>
        </table>
      </section>
      <section>
        <h2>B. Evidence-based response</h2>
        <p>Use two details from lines 3-8 to explain how the park supports community life.</p>
        <div className="response-lines"><span /><span /><span /></div>
      </section>
    </article>
  )
}

function SourcePanel({ kind }: { kind: ToolPanelProps['kind'] }) {
  const examples = {
    lesson: {
      activity: 'Teaching sequence: students sort topic statements and supporting details.',
      explanation: 'Sorting helps students distinguish a broad idea from the details that support it.',
    },
    material: {
      activity: 'Question 1: What is the main idea of paragraph 1?',
      explanation: 'The question asks students to identify the main idea in the sample passage.',
    },
    quiz: {
      activity: 'Question 1: What is the main idea of the passage?',
      explanation: 'The answer choices ask students to distinguish the main idea from narrower details.',
    },
    worksheet: {
      activity: 'Main idea matching: match recycling bins and native plants to a main idea.',
      explanation: 'Matching a detail to a broader idea gives students practice recognising their relationship.',
    },
  }
  const example = examples[kind]

  return (
    <div className="source-content">
      <div className="source-example-notice" role="note">
        <b>{'Illustrative example · S2 reading'}</b>
        <p>{'This is a prepared example, not an actual alignment check. It may not match your selected scope, edits or follow-up requests.'}</p>
      </div>
      <section>
        <h3>{'Example learning objective'}</h3>
        <p>{'Identify main ideas and their supporting details.'}</p>
      </section>
      <section>
        <h3>{'Where it appears in the sample'}</h3>
        <p>{example.activity}</p>
      </section>
      <section>
        <h3>{'Why it may fit'}</h3>
        <p>{example.explanation}</p>
      </section>
      <section>
        <h3>{'Reference for teacher review'}</h3>
        <p>{'The EDB junior secondary supplement suggests distinguishing main ideas from supporting details, including by sorting sentences into those categories (page 43).'}</p>
        <p>{'This reference was chosen for the prepared example. The prototype does not search curriculum references or verify alignment.'}</p>
        <a href="https://www.edb.gov.hk/attachment/en/curriculum-development/kla/eng-edu/Curriculum%20Document/ELE%20JS%20Supplement%202018.pdf#page=49" target="_blank" rel="noreferrer">
          {'Open the EDB supplement, page 43 (opens in a new tab)'}
        </a>
      </section>
      <section>
        <h3>{'Teacher review needed'}</h3>
        <p>{'Check the relevant curriculum guidance, year level and the current artefact before using it in class.'}</p>
      </section>
    </div>
  )
}

function ResponsibleUseNotice() {
  return (
    <footer className="responsible-use">
      <b>Copyright and responsible use</b>
      <p>Use this material only in accordance with applicable copyright, licence terms and school guidance.</p>
    </footer>
  )
}

export default App
