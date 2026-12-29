import { useState } from 'react'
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

const tools = [
  { id: 'lesson', title: '教案設計', description: '建立課程目標、教學步驟及評估重點', icon: LayoutList, status: '核心工具' },
  { id: 'material', title: '教材生成器', description: '生成閱讀篇章及配套理解題', icon: BookOpen, status: '核心工具' },
  { id: 'quiz', title: '測驗生成器', description: '建立可按題型調整的課堂測驗', icon: ClipboardCheck, status: '核心工具' },
  { id: 'worksheet', title: '工作紙生成器', description: '製作適合課堂及課後的工作紙', icon: FileText, status: '核心工具' },
] as const

const levels = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6']

function App() {
  const [screen, setScreen] = useState<Screen>('toolbox')
  const [level, setLevel] = useState('S2')
  const [objective, setObjective] = useState('辨識主題及支持細節')
  const [subject, setSubject] = useState('English')
  const [search, setSearch] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [sourcePanel, setSourcePanel] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  const isToolScreen = screen !== 'toolbox'
  const navigateTool = (id: (typeof tools)[number]['id']) => setScreen(id)

  const exportDocument = (title: string) => {
    const content = `<html><head><meta charset="utf-8"><title>${title}</title></head><body><h1>${title}</h1><p>Illustrative EDB-grounded demo content — source references pending confirmation.</p><p>Copyright and responsible use: Use this material in accordance with applicable copyright and school guidance.</p></body></html>`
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
        <button className="brand" type="button" onClick={() => setScreen('toolbox')} aria-label="返回工具箱">
          <span className="brand-mark"><GraduationCap size={22} /></span>
          <span>EdCity</span>
          <b>English Assistant</b>
        </button>
        <nav className="topnav" aria-label="主要導覽">
          <button type="button" className="topnav-link active">教學工具箱</button>
          <button type="button" className="topnav-link">生成記錄</button>
        </nav>
        <div className="topbar-actions">
          <button className="icon-button" type="button" aria-label="通知"><Bell size={18} /></button>
          <button className="profile-button" type="button">
            <span className="avatar"><UserRound size={18} /></span>
            <span><b>陳老師</b><small>English</small></span>
            <ChevronDown size={16} />
          </button>
          <button className="menu-button" type="button" onClick={() => setMobileNav(true)} aria-label="開啟選單"><Menu size={22} /></button>
        </div>
      </header>

      {mobileNav && (
        <div className="mobile-nav" role="dialog" aria-modal="true" aria-label="導覽選單">
          <button type="button" onClick={() => setMobileNav(false)} aria-label="關閉選單"><X size={22} /></button>
          <button type="button" onClick={() => { setScreen('toolbox'); setMobileNav(false) }}>教學工具箱</button>
          <button type="button" onClick={() => setMobileNav(false)}>生成記錄（稍後階段）</button>
        </div>
      )}

      {screen === 'toolbox' ? (
        <main className="toolbox-page">
          <section className="welcome">
            <div>
              <span className="eyebrow">English AI Assistant · PoC</span>
              <h1>陳老師，歡迎回來。</h1>
              <p>以教育局英文科材料為本，建立適合課堂使用的教學內容。</p>
            </div>
            <div className="trust-chip"><Check size={15} /> EDB-grounded demo</div>
          </section>

          <div className="toolbox-layout">
            <aside className="filters">
              <div className="filter-heading"><h2>尋找工具</h2><button type="button" onClick={() => setSearch('')}>重設</button></div>
              <label className="search-box">
                <Search size={17} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜尋教學工具" />
              </label>
              <div className="subject-chips" aria-label="科目">
                {['English', '中文', '科學'].map((item) => (
                  <button key={item} type="button" className={subject === item ? 'selected' : ''} onClick={() => setSubject(item)}>{item}</button>
                ))}
              </div>
              <label className="field">
                <span>學習階段</span>
                <select value={level} onChange={(event) => setLevel(event.target.value)}>
                  {levels.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <section className="recent">
                <h3><Clock3 size={16} /> 本次示範流程</h3>
                <button type="button" onClick={() => setScreen('lesson')}>
                  <span><b>教案設計</b><small>S2 · 主題及支持細節</small></span><ArrowRight size={16} />
                </button>
              </section>
            </aside>

            <section className="tool-grid-section">
              <div className="section-heading">
                <div><span className="section-kicker">ENGLISH</span><h2>英語教學工具</h2></div>
                <span className="poctag">PoC prioritised</span>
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
                <h3>下一階段考慮</h3>
                <div className="roadmap-items">
                  <span>演示文稿生成器 <b>Planned</b></span>
                  <span>心智圖生成器 <b>Under consideration</b></span>
                  <span>概念/習作應用 <b>Under consideration</b></span>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        <main className="workspace">
          {isToolScreen && (
            <div className="workspace-top">
              <button type="button" className="back-button" onClick={goBack}><ArrowLeft size={18} /> 返回</button>
              <div className="workflow">
                {[
                  ['lesson', '教案'],
                  ['material', '教材'],
                  ['quiz', '測驗'],
                  ['worksheet', '工作紙'],
                ].map(([id, label], index) => (
                  <button type="button" key={id} className={screen.startsWith(id) ? 'current' : ''} onClick={() => setScreen(id as Screen)}>
                    <span>{index + 1}</span>{label}
                  </button>
                ))}
              </div>
              <button type="button" className="clear-button" onClick={() => setScreen('toolbox')}>退出示範</button>
            </div>
          )}

          {(screen === 'lesson' || screen === 'lesson-result') && (
            <ToolPanel
              kind="lesson"
              screen={screen}
              level={level}
              objective={objective}
              setLevel={setLevel}
              setObjective={setObjective}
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
              kind="material"
              screen={screen}
              level={level}
              objective={objective}
              setLevel={setLevel}
              setObjective={setObjective}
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
              kind="quiz"
              screen={screen}
              level={level}
              objective={objective}
              setLevel={setLevel}
              setObjective={setObjective}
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
              kind="worksheet"
              screen={screen}
              level={level}
              objective={objective}
              setLevel={setLevel}
              setObjective={setObjective}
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
  setLevel: (value: string) => void
  setObjective: (value: string) => void
  sourcePanel: boolean
  setSourcePanel: (value: boolean) => void
  onGenerate: () => void
  onContinue: () => void
  onExport: () => void
  downloaded: boolean
}

function ToolPanel(props: ToolPanelProps) {
  const { kind, screen, level, objective, setLevel, setObjective, sourcePanel, setSourcePanel, onGenerate, onContinue, onExport, downloaded } = props
  const result = screen.endsWith('result')
  const title = kind === 'lesson' ? '教案設計' : kind === 'material' ? '教材生成器' : kind === 'quiz' ? '測驗生成器' : '工作紙生成器'

  if (result) {
    return (
      <div className="result-layout">
        <section className="document-column">
          <div className="document-toolbar">
            <div><span className="status-dot" /> 已生成準備審閱</div>
            <div>
              <button type="button" className="secondary-button" onClick={() => setSourcePanel(!sourcePanel)}>來源與課程對齊</button>
              <Button variant="default" size="sm" onClick={onExport}><Download size={16} /> 下載 Word</Button>
            </div>
          </div>
          {downloaded && <div className="download-notice" role="status"><Check size={15} /> 已模擬下載 Word 文件</div>}
          {kind === 'lesson' && <LessonResult />}
          {kind === 'material' && <MaterialResult />}
          {kind === 'quiz' && <QuizResult />}
          {kind === 'worksheet' && <WorksheetResult />}
          <ResponsibleUseNotice />
        </section>
        {sourcePanel && (
          <aside className="source-panel" aria-label="來源與課程對齊">
            <div className="source-panel-heading"><h2>來源與課程對齊</h2><button type="button" onClick={() => setSourcePanel(false)} aria-label="關閉"><X size={18} /></button></div>
            <SourcePanel />
          </aside>
        )}
        <div className="result-actions">
          <button type="button" className="secondary-button" onClick={() => setSourcePanel(true)}>查看審閱摘要</button>
          <Button variant="default" onClick={onContinue}>
            {kind === 'worksheet' ? '完成示範流程' : '繼續下一工具'} <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="generator-layout">
      <div className="generator-header">
        <span className="generator-icon">{kind === 'lesson' ? <LayoutList /> : kind === 'material' ? <BookOpen /> : kind === 'quiz' ? <ClipboardCheck /> : <FileText />}</span>
        <div><span className="section-kicker">ENGLISH · {level}</span><h1>{title}</h1><p>使用教育局英文科示範材料建立課堂內容。</p></div>
      </div>

      <div className="generator-grid">
        <section className="generator-form">
          <h2>課堂設定</h2>
          <label className="field">
            <span>科目</span>
            <select value="English"><option>English</option></select>
          </label>
          <label className="field">
            <span>年級 / 學習階段</span>
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              {levels.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>學習重點</span>
            <select value={objective} onChange={(event) => setObjective(event.target.value)}>
              <option>辨識主題及支持細節</option>
              <option>從文本證據作推論</option>
              <option>按語境理解詞彙</option>
            </select>
          </label>

          {kind !== 'lesson' && (
            <label className="field">
              <span>{kind === 'material' ? '篇章主題' : '課堂內容主題'}</span>
              <input value="A Community Park in Our Neighbourhood" readOnly />
            </label>
          )}

          {kind === 'lesson' && (
            <label className="field">
              <span>課堂長度</span>
              <select defaultValue="40 minutes"><option>40 minutes</option><option>80 minutes</option></select>
            </label>
          )}

          {(kind === 'quiz' || kind === 'worksheet') && (
            <>
              <fieldset className="type-options">
                <legend>題型</legend>
                <label><input type="checkbox" defaultChecked /> 多項選擇</label>
                <label><input type="checkbox" defaultChecked /> 配對</label>
                <label><input type="checkbox" /> 填充</label>
              </fieldset>
              <label className="field">
                <span>題數上限</span>
                <select defaultValue="10"><option>5</option><option>10</option><option>15</option></select>
              </label>
            </>
          )}

          {kind === 'material' && (
            <div className="format-note"><FileText size={16} /><span>將加入行號；理解題將準確對應篇章行段。</span></div>
          )}

          <Button variant="default" size="lg" onClick={onGenerate}><Sparkles size={17} /> 生成{title}</Button>
        </section>

        <aside className="context-card">
          <h2>本課堂脈絡</h2>
          <dl>
            <div><dt>Year / Form</dt><dd>{level}</dd></div>
            <div><dt>Learning focus</dt><dd>{objective}</dd></div>
            <div><dt>Difficulty</dt><dd>SECG / KS3 with support</dd></div>
          </dl>
          <div className="alignment-summary">
            <span><Check size={14} /> Illustration only</span>
            <p>此 PoC 使用示意性來源標記，實際文件仍有待教育局確認。</p>
          </div>
        </aside>
      </div>
    </div>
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
          <li>What is the main idea of paragraph 1? <span>Lines 1–2</span></li>
          <li>Name two ways the park is used at weekends. <span>Lines 3–4</span></li>
          <li>How do the recycling bins and native plants support environmental responsibility? <span>Lines 5–6</span></li>
          <li>Why does the writer describe the festival activities as evidence of community connection? <span>Lines 7–8</span></li>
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
        <p>Use two details from lines 3–8 to explain how the park supports community life.</p>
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
      <div className="demo-warning"><b>示意性來源標記</b><p>Actual EDB source documents have not been supplied to this demo. No external resource is inferred.</p></div>
      <section><span>課程對齊</span><h3>SECG / KS3</h3><p>Reading comprehension, evidence use and written response.</p></section>
      <section><span>官方用語</span><h3>British English</h3><p>Use British spelling and Hong Kong English teaching terminology.</p></section>
      <section><span>資源類別</span><h3>English learning resources</h3><p>Illustrative reference only — pending EDB resource-list confirmation.</p></section>
      <section><span>難度參考</span><h3>KS3 / LPF</h3><p>Scaffolded for S2, with explicit modelling and evidence-based practice.</p></section>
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
