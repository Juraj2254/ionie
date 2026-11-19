import { convertToExcalidrawElements, Excalidraw, MainMenu } from '@excalidraw/excalidraw'
import '@excalidraw/excalidraw/index.css'
import { StrictMode, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { buildSkeleton } from './board.js'

const skeleton = buildSkeleton()
const specHash = String(
  [...JSON.stringify(skeleton)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7),
)
const storeKey = 'ionie-v1-screens'

function fromSpec() {
  return convertToExcalidrawElements(structuredClone(skeleton), { regenerateIds: false })
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) ?? 'null')
    if (saved?.specHash === specHash) return saved.elements
  } catch {}
  return fromSpec()
}

function App() {
  const api = useRef(null)
  const timer = useRef(0)
  const initialData = useMemo(
    () => ({ elements: load(), appState: { viewBackgroundColor: '#ffffff', currentItemFontFamily: 5 }, scrollToContent: true }),
    [],
  )
  const reset = () => {
    localStorage.removeItem(storeKey)
    api.current?.updateScene({ elements: fromSpec() })
    api.current?.scrollToContent(undefined, { fitToViewport: true })
  }
  return (
    <Excalidraw
      initialData={initialData}
      excalidrawAPI={(a) => {
        api.current = a
        window.__board = a
        setTimeout(() => a.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.95, animate: false }), 1000)
      }}
      onChange={(elements) => {
        clearTimeout(timer.current)
        timer.current = setTimeout(
          () => localStorage.setItem(storeKey, JSON.stringify({ specHash, elements })),
          500,
        )
      }}
    >
      <MainMenu>
        <MainMenu.Item onSelect={reset}>Reset from spec</MainMenu.Item>
        <MainMenu.DefaultItems.SaveAsImage />
        <MainMenu.DefaultItems.Export />
        <MainMenu.DefaultItems.SaveToActiveFile />
        <MainMenu.DefaultItems.LoadScene />
        <MainMenu.DefaultItems.ToggleTheme />
      </MainMenu>
    </Excalidraw>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
