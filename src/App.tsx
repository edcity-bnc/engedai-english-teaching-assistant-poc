import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Download,
  FileText,
  GraduationCap,
  LayoutList,
  Library,
  Menu,
  Search,
  Send,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { Button } from '@edcity-bnc/design-system'
import './App.css'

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

type GenerationStage = 'scope' | 'sources' | 'draft' | 'complete'
type ModelChoice = 'fast' | 'balanced' | 'advanced'
type QuestionType = 'Multiple choice' | 'Matching' | 'Fill in the blanks'

const tools = [
  { id: 'lesson', title: 'Lesson Plan', description: 'Set learning objectives, teaching steps and assessment focus', icon: LayoutList, status: 'Core tool' },
  { id: 'material', title: 'Material Generator', description: 'Create a reading passage with comprehension questions', icon: BookOpen, status: 'Core tool' },
  { id: 'quiz', title: 'Quiz Generator', description: 'Create classroom quizzes with adjustable question types', icon: ClipboardCheck, status: 'Core tool' },
  { id: 'worksheet', title: 'Worksheet Generator', description: 'Create worksheets for classroom and home practice', icon: FileText, status: 'Core tool' },
] as const

const levels = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6']
const modelOptions: { id: ModelChoice; label: string; description: string }[] = [
  { id: 'fast', label: 'Fast', description: 'Quick classroom drafts.' },
  { id: 'balanced', label: 'Balanced', description: 'Recommended for routine teaching preparation.' },
  { id: 'advanced', label: 'Advanced', description: 'Detailed, multi-step planning.' },
]
const isModelChoice = (value: string): value is ModelChoice => modelOptions.some((option) => option.id === value)

function App() {
  const [screen, setScreen] = useState<Screen>('toolbox')
  const [level, setLevel] = useState('S2')
  const [objective, setObjective] = useState('Identify main ideas and supporting details')
  const [topic, setTopic] = useState('A Community Park in Our Neighbourhood')
  const [strategy, setStrategy] = useState('Guided reading and pair discussion')
  const [lessonDuration, setLessonDuration] = useState('80 minutes')
  const [questionLimit, setQuestionLimit] = useState('10')
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(['Multiple choice', 'Matching'])
  const [modelChoice, setModelChoice] = useState<ModelChoice>('balanced')
  const [search, setSearch] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [sourcePanel, setSourcePanel] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  const isToolScreen = screen !== 'toolbox'
  const navigateTool = (id: (typeof tools)[number]['id']) => setScreen(id)

  const exportDocument = (title: string) => {
    const content = `<html><head><meta charset="utf-8"><title>${title}</title></head><body><h1>${title}</h1><p>Prepared demo content. Source references are illustrative and pending confirmation.</p><p>Copyright and responsible use: Use this material in accordance with applicable copyright and school guidance.</p></body></html>`
    const url = URL.createObjectURL(new Blob([content], { type: 'application/msword' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${title}.doc`
    anchor.click()
    URL.revokeObjectURL(url)
    setDownloaded(true)
  }

  const goBack = () => {
    if (screen.endsWith('result')) {
      setScreen(screen.replace('-result', '') as Screen)
      return
    }
    setScreen('toolbox')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setScreen('toolbox')} aria-label="Back to teaching toolbox">
          <span className="brand-mark"><GraduationCap size={22} /></span>
          <span>EdCity</span>
          <b>English Assistant</b>
        </button>
        <nav className="topnav" aria-label="Main navigation">
          <button type="button" className="topnav-link active">Teaching Toolbox</button>
          <button type="button" className="topnav-link">Generation History</button>
        </nav>
        <div className="topbar-actions">
          <button className="icon-button" type="button" aria-label="Notifications"><Bell size={18} /></button>
          <button className="profile-button" type="button">
            <span className="avatar"><UserRound size={18} /></span>
            <span><b>Ms. Chan</b><small>English</small></span>
            <ChevronDown size={16} />
          </button>
          <button className="menu-button" type="button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={22} /></button>
        </div>
      </header>

      {mobileNav && (
        <div className="mobile-nav" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button type="button" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={22} /></button>
          <button type="button" onClick={() => { setScreen('toolbox'); setMobileNav(false) }}>Teaching Toolbox</button>
          <button type="button" onClick={() => setMobileNav(false)}>Generation History (coming soon)</button>
        </div>
      )}

      {screen === 'toolbox' ? (
        <main className="toolbox-page">
          <section className="welcome">
            <div>
              <span className="eyebrow">English AI Assistant · PoC</span>
              <h1>Welcome back, Ms. Chan.</h1>
              <p>Create classroom-ready teaching content based on EDB English resources.</p>
            </div>
            <div className="trust-chip"><Check size={15} /> EDB-grounded demo</div>
          </section>

          <div className="toolbox-layout">
            <aside className="filters">
              <div className="filter-heading"><h2>Find a tool</h2><button type="button" onClick={() => setSearch('')}>Reset</button></div>
              <label className="search-box">
                <Search size={17} />
                <input aria-label="Search English teaching tools" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search English teaching tools" />
              </label>
              <label className="field">
                <span>Year / Form</span>
                <select value={level} onChange={(event) => setLevel(event.target.value)}>
                  {levels.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <section className="recent">
                <h3><Clock3 size={16} /> Demo workflow</h3>
                <button type="button" onClick={() => setScreen('lesson')}>
                  <span><b>Lesson Plan</b><small>S2 · Main ideas and supporting details</small></span><ArrowRight size={16} />
                </button>
              </section>
            </aside>

            <section className="tool-grid-section">
              <div className="section-heading">
                <div><span className="section-kicker">ENGLISH</span><h2>English teaching tools</h2></div>
                <span className="poctag">PoC priorities</span>
              </div>
              <div className="tool-grid">
                {tools.filter((tool) => tool.title.includes(search) || tool.description.includes(search)).map((tool) => {
                  const Icon = tool.icon
                  return (
                    <button key={tool.id} type="button" className="tool-card" onClick={() => navigateTool(tool.id)}>
                      <span className="tool-icon"><Icon size={21} /></span>
                      <span className="tool-copy"><b>{tool.title}</b><small>{tool.description}</small></span>
                      <ArrowRight className="tool-arrow" size={18} />
                    </button>
                  )
                })}
              </div>
              <div className="roadmap">
                <h3>Future tools</h3>
                <div className="roadmap-items">
                  <span>Presentation Generator <b>Planned</b></span>
                  <span>Mind Map Generator <b>Under consideration</b></span>
                  <span>Concept and Exercise Application <b>Under consideration</b></span>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        <main className="workspace">
          {isToolScreen && (
            <div className="workspace-top">
              <button type="button" className="back-button" onClick={goBack}><ArrowLeft size={18} /> Back</button>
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
              <button type="button" className="clear-button" onClick={() => setScreen('toolbox')}>Exit demo</button>
            </div>
          )}

          {(screen === 'lesson' || screen === 'lesson-result') && (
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
              onExport={() => exportDocument('S2 Lesson Plan - Main Ideas and Supporting Details')}
              downloaded={downloaded}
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
              onExport={() => exportDocument('S2 Reading Passage - Main Ideas and Supporting Details')}
              downloaded={downloaded}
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
              onExport={() => exportDocument('S2 Reading Quiz - Main Ideas and Supporting Details')}
              downloaded={downloaded}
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
              onExport={() => exportDocument('S2 Reading Worksheet - Main Ideas and Supporting Details')}
              downloaded={downloaded}
            />
          )}
        </main>
      )}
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
  onExport: () => void
  downloaded: boolean
}

function ToolPanel(props: ToolPanelProps) {
  const { kind, screen, level, objective, topic, strategy, lessonDuration, questionLimit, questionTypes, modelChoice, setLevel, setObjective, setTopic, setStrategy, setLessonDuration, setQuestionLimit, setQuestionTypes, setModelChoice, onEditScope, sourcePanel, setSourcePanel, onGenerate, onContinue, onExport, downloaded } = props
  const result = screen.endsWith('result')
  const title = kind === 'lesson' ? 'Lesson Plan' : kind === 'material' ? 'Material Generator' : kind === 'quiz' ? 'Quiz Generator' : 'Worksheet Generator'
  const [generationStage, setGenerationStage] = useState<GenerationStage>('scope')
  const [generationRun, setGenerationRun] = useState(0)
  const [followUpText, setFollowUpText] = useState('')
  const [followUps, setFollowUps] = useState<string[]>([])

  useEffect(() => {
    if (!result || generationRun === 0) return

    const sourceTimer = window.setTimeout(() => setGenerationStage('sources'), 650)
    const draftTimer = window.setTimeout(() => setGenerationStage('draft'), 1350)
    const completeTimer = window.setTimeout(() => setGenerationStage('complete'), 2200)
    return () => {
      window.clearTimeout(sourceTimer)
      window.clearTimeout(draftTimer)
      window.clearTimeout(completeTimer)
    }
  }, [generationRun, result])

  const beginGeneration = () => {
    setGenerationStage('scope')
    setFollowUps([])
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
    setGenerationRun((run) => run + 1)
  }

  if (result) {
    const initialRequest = `Create a ${title.toLowerCase()} using this teaching scope.`
    const selectedModel = modelOptions.find((option) => option.id === modelChoice) ?? modelOptions[1]
    const initialProgressStage = followUps.length === 0 ? generationStage : 'complete'
    const outputReady = followUps.length > 0 || generationStage === 'complete'

    return (
      <div className={`conversation-layout${sourcePanel ? ' has-source-panel' : ''}`}>
        <section className="conversation-main">
          <div className="scope-summary">
            <div className="scope-summary-heading">
              <div><h2>Teaching scope</h2><p>Review or edit the details for this demo.</p></div>
            <Button variant="outline" size="sm" onClick={() => { setSourcePanel(false); onEditScope() }}>Edit scope</Button>
            </div>
            <div className="scope-chips">
              <span><b>Year / Form</b>{level}</span>
              <span><b>Topic</b>{topic}</span>
              <span><b>Learning focus</b>{objective}</span>
              <span><b>Teaching approach</b>{strategy}</span>
              {kind === 'lesson' && <span><b>Lesson duration</b>{lessonDuration}</span>}
              {(kind === 'quiz' || kind === 'worksheet') && (
                <>
                  <span><b>Question types</b>{questionTypes.length ? questionTypes.join(', ') : 'None selected'}</span>
                  <span><b>Maximum questions</b>{questionLimit}</span>
                </>
              )}
            </div>
          </div>

          <div className="chat-thread">
            <div className="user-message">{initialRequest}</div>
            <AssistantMessage>
              <div className="assistant-intro">
                <b>English Teaching Assistant</b>
                <span>Prepared demo</span>
              </div>
              <p className="assistant-copy">I’m reviewing the teaching scope, checking illustrative curriculum references, and preparing a sample.</p>
              <GenerationProgress stage={initialProgressStage} />
              {outputReady && (
                <>
                  <div className="sample-note">
                    <b>Prepared S2 sample</b>
                    <p>This fixed example does not change with the selected scope, model, or follow-up messages.</p>
                  </div>
                  <div className="document-toolbar">
                    <div><span className="status-dot" /> Ready for review</div>
                    <div>
                      <Button variant="outline" size="sm" onClick={() => setSourcePanel(!sourcePanel)}>Review source alignment</Button>
                      <Button variant="default" size="sm" onClick={onExport}><Download size={16} /> Download Word</Button>
                    </div>
                  </div>
                  {downloaded && <div className="download-notice" role="status"><Check size={15} /> Demo Word document downloaded</div>}
                  <div className="generated-output">
                    {kind === 'lesson' && <LessonResult />}
                    {kind === 'material' && <MaterialResult />}
                    {kind === 'quiz' && <QuizResult />}
                    {kind === 'worksheet' && <WorksheetResult />}
                    <ResponsibleUseNotice />
                  </div>
                  <div className="conversation-next">
                    <Button variant="default" onClick={() => { setSourcePanel(false); onContinue() }}>
                      {kind === 'worksheet' ? 'Finish demo' : 'Next tool'} <ArrowRight size={16} />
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
                      <b>English Teaching Assistant</b>
                      <span>Demo follow-up</span>
                    </div>
                    {isLatest ? <GenerationProgress stage={generationStage} compact /> : <GenerationProgress stage="complete" compact />}
                    {(!isLatest || generationStage === 'complete') && (
                      <p className="demo-limit-note">This request is shown for demonstration. The prepared sample remains unchanged, and no AI model is connected.</p>
                    )}
                  </AssistantMessage>
                </div>
              )
            })}
          </div>
        </section>

        {sourcePanel && (
          <aside className="source-panel" aria-label="Sources and curriculum alignment">
            <div className="source-panel-heading"><h2>Sources &amp; curriculum alignment</h2><button type="button" onClick={() => setSourcePanel(false)} aria-label="Close"><X size={18} /></button></div>
            <SourcePanel />
          </aside>
        )}

        <form className="chat-composer" onSubmit={submitFollowUp}>
          <label htmlFor="follow-up-message">Follow-up request</label>
          <textarea
            id="follow-up-message"
            value={followUpText}
            onChange={(event) => setFollowUpText(event.target.value)}
            placeholder="For example, add a lesson hook or adjust the question count."
            rows={2}
            disabled={generationStage !== 'complete'}
          />
          <div className="composer-footer">
            <div className="model-control">
              <label htmlFor="demo-model">Demo model</label>
              <select id="demo-model" value={modelChoice} onChange={(event) => {
                if (isModelChoice(event.target.value)) setModelChoice(event.target.value)
              }}>
                {modelOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
              <span>{selectedModel.description}</span>
            </div>
            <Button variant="default" size="sm" type="submit" disabled={!followUpText.trim() || generationStage !== 'complete'}>
              <Send size={15} /> Send
            </Button>
          </div>
          <p className="composer-disclaimer">Demo only. No AI model is connected.</p>
        </form>
      </div>
    )
  }

  return (
    <div className="generator-layout">
      <div className="generator-header">
        <span className="generator-icon">{kind === 'lesson' ? <LayoutList /> : kind === 'material' ? <BookOpen /> : kind === 'quiz' ? <ClipboardCheck /> : <FileText />}</span>
        <div><span className="section-kicker">ENGLISH · {level}</span><h1>{title}</h1><p>Build classroom content using illustrative EDB English materials.</p></div>
      </div>

      <div className="generator-grid">
        <section className="generator-form">
          <h2>Lesson setup</h2>
          <label className="field">
            <span>Year / Form</span>
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              {levels.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Learning focus</span>
            <select value={objective} onChange={(event) => setObjective(event.target.value)}>
              <option>Identify main ideas and supporting details</option>
              <option>Make inferences using textual evidence</option>
              <option>Understand vocabulary in context</option>
            </select>
          </label>

          <label className="field">
            <span>{kind === 'material' ? 'Passage topic' : 'Lesson topic'}</span>
            <input value={topic} onChange={(event) => setTopic(event.target.value)} />
          </label>

          <label className="field">
            <span>Teaching approach</span>
            <select value={strategy} onChange={(event) => setStrategy(event.target.value)}>
              <option>Guided reading and pair discussion</option>
              <option>Explicit teacher modelling</option>
              <option>Collaborative discussion</option>
            </select>
          </label>

          {kind === 'lesson' && (
            <label className="field">
              <span>Lesson duration</span>
              <select value={lessonDuration} onChange={(event) => setLessonDuration(event.target.value)}><option>40 minutes</option><option>80 minutes</option></select>
            </label>
          )}

          {(kind === 'quiz' || kind === 'worksheet') && (
            <>
              <fieldset className="type-options">
                <legend>Question types</legend>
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
                <span>Maximum number of questions</span>
                <select value={questionLimit} onChange={(event) => setQuestionLimit(event.target.value)}><option>5</option><option>10</option><option>15</option></select>
              </label>
              {questionTypes.length === 0 && <p className="field-error" role="alert">Select at least one question type to continue.</p>}
            </>
          )}

          {kind === 'material' && (
            <div className="format-note"><FileText size={16} /><span>Line numbers will be added, and comprehension questions will match the relevant passage lines.</span></div>
          )}

          <Button variant="default" size="lg" onClick={beginGeneration} disabled={(kind === 'quiz' || kind === 'worksheet') && questionTypes.length === 0}>
            <Sparkles size={17} /> Start in chat
          </Button>
        </section>

        <aside className="context-card">
          <h2>Lesson context</h2>
          <dl>
            <div><dt>Year / Form</dt><dd>{level}</dd></div>
            <div><dt>Learning focus</dt><dd>{objective}</dd></div>
            <div><dt>Topic</dt><dd>{topic}</dd></div>
            <div><dt>Teaching approach</dt><dd>{strategy}</dd></div>
            <div><dt>Difficulty</dt><dd>SECG / KS3 with support</dd></div>
          </dl>
          <div className="alignment-summary">
            <span><Check size={14} /> Illustrative sources</span>
            <p>This PoC uses illustrative source references; actual EDB documents are pending confirmation.</p>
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

function GenerationProgress({ stage, compact = false }: { stage: GenerationStage; compact?: boolean }) {
  const steps = [
    { id: 'scope', label: 'Reviewing the teaching scope' },
    { id: 'sources', label: 'Checking illustrative curriculum references' },
    { id: 'draft', label: 'Preparing fixed sample content' },
  ] as const
  const currentIndex = steps.findIndex((step) => step.id === stage)

  return (
    <ol className={`generation-progress${compact ? ' compact' : ''}`} aria-label="Demo generation progress" aria-live="polite">
      {steps.map((step, index) => {
        const complete = stage === 'complete' || index < currentIndex
        const active = stage !== 'complete' && index === currentIndex
        return (
          <li key={step.id} className={complete ? 'complete' : active ? 'active' : ''}>
            <span className="progress-mark" aria-hidden="true">{complete ? <Check size={13} /> : index + 1}</span>
            <span>{step.label}</span>
            {active && <span className="progress-state">In progress</span>}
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
        <span className="document-kicker">EDB ENGLISH · S2 · 80 MINUTES</span>
        <h1>Lesson Plan: Identifying Main Ideas and Supporting Details</h1>
      </header>
      <section>
        <h2>Learning objectives</h2>
        <ul>
          <li>Identify the main idea of a descriptive text.</li>
          <li>Locate supporting details and explain how they develop the main idea.</li>
          <li>Use evidence from the passage in short written responses.</li>
        </ul>
        <InlineReference text="SECG · reading: comprehension and evidence" />
      </section>
      <section>
        <h2>Lesson Hook</h2>
        <p>Show three short descriptions of places. Ask students to decide which description is broad and which focuses on specific evidence.</p>
        <InlineReference text="Illustrative EDB lesson-hook example · pending source confirmation" />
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
        <InlineReference text="Illustrative EDB LPF misconception guidance · pending source confirmation" />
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
      <InlineReference text="Illustrative EDB reading-resource reference · line structure for demo only" />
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
      <InlineReference text="Illustrative SECG / reading-comprehension alignment" />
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
      <InlineReference text="Illustrative EDB worksheet reference · pending source confirmation" />
    </article>
  )
}

function InlineReference({ text }: { text: string }) {
  return <button type="button" className="inline-reference" title="Illustrative source reference"><Library size={13} /> {text}</button>
}

function SourcePanel() {
  return (
    <div className="source-content">
      <div className="demo-warning"><b>Illustrative source references</b><p>Actual EDB source documents have not been supplied to this demo. No external resource is inferred.</p></div>
      <section><span>Curriculum alignment</span><h3>SECG / KS3</h3><p>Reading comprehension, evidence use and written response.</p></section>
      <section><span>Official terminology</span><h3>British English</h3><p>Use British spelling and Hong Kong English teaching terminology.</p></section>
      <section><span>Resource type</span><h3>English learning resources</h3><p>Illustrative reference only. EDB resource-list confirmation is pending.</p></section>
      <section><span>Difficulty reference</span><h3>KS3 / LPF</h3><p>Scaffolded for S2, with explicit modelling and evidence-based practice.</p></section>
    </div>
  )
}

function ResponsibleUseNotice() {
  return (
    <footer className="responsible-use">
      <b>Copyright and responsible use</b>
      <p>Use this illustrative material only in accordance with applicable copyright, licence terms and school guidance.</p>
    </footer>
  )
}

export default App
