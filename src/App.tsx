import { useEffect, useState } from 'react'
import { LineageView } from './components/LineageView'
import { ModelDetailDrawer } from './components/ModelDetailDrawer'
import { Sidebar } from './components/Sidebar'
import { SourcesView } from './components/SourcesView'
import { TimelineMap } from './components/TimelineMap'
import { TopBar } from './components/TopBar'
import { MODEL_NODES, TECHNICAL_CHAPTERS } from './data/models'
import type { ChapterId, ModelNode, ViewMode } from './types/model'

function parseHashState(): {
  view: ViewMode
  chapter: ChapterId
  modelId: string | null
} {
  const raw = window.location.hash.replace(/^#/, '')
  const [pathPart, queryPart] = raw.split('?')
  const view: ViewMode =
    pathPart === 'lineage' || pathPart === 'sources' ? pathPart : 'overview'
  const params = new URLSearchParams(queryPart ?? '')
  const chapterParam = params.get('chapter') as ChapterId | null
  const validChapter =
    chapterParam && TECHNICAL_CHAPTERS.some((c) => c.id === chapterParam)
      ? chapterParam
      : 'all'
  const modelParam = params.get('model')
  const validModel =
    modelParam && MODEL_NODES.some((m) => m.id === modelParam) ? modelParam : null

  return { view, chapter: validChapter, modelId: validModel }
}

export function App() {
  const initial = parseHashState()
  const [activeView, setActiveView] = useState<ViewMode>(initial.view)
  const [activeChapter, setActiveChapter] = useState<ChapterId>(initial.chapter)
  const [selectedModelId, setSelectedModelId] = useState<string | null>(initial.modelId)
  const [tourOpen, setTourOpen] = useState<boolean>(initial.chapter !== 'all')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = window.localStorage.getItem('atlas-theme')
    return saved === 'dark' ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('atlas-theme', theme)
  }, [theme])

  useEffect(() => {
    const params = new URLSearchParams()
    if (activeChapter !== 'all') params.set('chapter', activeChapter)
    if (selectedModelId) params.set('model', selectedModelId)
    const qs = params.toString()
    const nextHash = `#${activeView}${qs ? `?${qs}` : ''}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
  }, [activeView, activeChapter, selectedModelId])

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashState()
      setActiveView(next.view)
      setActiveChapter(next.chapter)
      setSelectedModelId(next.modelId)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const selectedModel: ModelNode | null =
    selectedModelId ? MODEL_NODES.find((m) => m.id === selectedModelId) ?? null : null

  const handleStartTour = () => {
    setActiveView('overview')
    setTourOpen(true)
    if (activeChapter === 'all') {
      setActiveChapter('dense-origin')
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar
        activeView={activeView}
        onSelectView={(v) => setActiveView(v)}
        onStartTour={handleStartTour}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeView={activeView}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          onSelectModel={(node) => setSelectedModelId(node.id)}
        />

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-6xl w-full mx-auto">
          {activeView === 'overview' && (
            <TimelineMap
              activeChapter={activeChapter}
              onChangeChapter={(c) => setActiveChapter(c)}
              selectedModelId={selectedModelId}
              onSelectModel={(node) => setSelectedModelId(node.id)}
              tourOpen={tourOpen}
              onToggleTour={(open) => setTourOpen(open)}
              onSwitchToSources={() => setActiveView('sources')}
            />
          )}

          {activeView === 'lineage' && (
            <LineageView onSelectModel={(node) => setSelectedModelId(node.id)} />
          )}

          {activeView === 'sources' && <SourcesView />}
        </main>
      </div>

      <ModelDetailDrawer
        node={selectedModel}
        onClose={() => setSelectedModelId(null)}
        onSelectNode={(node) => setSelectedModelId(node.id)}
      />
    </div>
  )
}

export default App
