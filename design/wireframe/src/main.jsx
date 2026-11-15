import { convertToExcalidrawElements, Excalidraw, MainMenu } from '@excalidraw/excalidraw'
import '@excalidraw/excalidraw/index.css'
import { StrictMode, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { buildSkeleton } from './board.js'

const skeleton = buildSkeleton()
const specHash = String(
  [...JSON.stringify(skeleton)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7),
)
const storeKey = 'ionie-plan-ploca'

function fromSpec() {
  return convertToExcalidrawElements(structuredClone(skeleton), { regenerateIds: false })
}

function saved() {
  try {
    const s = JSON.parse(localStorage.getItem(storeKey) ?? 'null')
    if (s?.specHash === specHash) return s.elements
  } catch {}
  return null
}

// Text widths are measured when elements are created. If the handwriting font (including the
// subset with Croatian diacritics) is not loaded yet, the fallback font is measured and the
// rendered text gets clipped. So the spec scene is rebuilt once the font is ready.
async function fontsReady() {
  try {
    await document.fonts.load('20px Excalifont', 'Aa ČčĆćŠšŽžĐđ → · …')
    await document.fonts.ready
  } catch {}
}

function App() {
  const api = useRef(null)
  const timer = useRef(0)
  const edited = useRef(saved())
  const initialData = useMemo(
    () => ({ elements: edited.current ?? fromSpec(), appState: { viewBackgroundColor: '#ffffff', currentItemFontFamily: 5 }, scrollToContent: true }),
    [],
  )
  const fit = (a) => a.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.95, animate: false })
  const reset = () => {
    localStorage.removeItem(storeKey)
    api.current?.updateScene({ elements: fromSpec() })
    if (api.current) fit(api.current)
  }
  return (
    <Excalidraw
      langCode="hr-HR"
      initialData={initialData}
      excalidrawAPI={(a) => {
        // StrictMode mounts twice: always keep the latest instance, act only on it.
        api.current = a
        window.__board = a
        fontsReady().then(() => {
          if (api.current !== a) return
          if (!edited.current) a.updateScene({ elements: fromSpec() })
          fit(a)
          window.__boardReady = true
        })
      }}
      onChange={(elements) => {
        if (!window.__boardReady) return
        clearTimeout(timer.current)
        timer.current = setTimeout(
          () => localStorage.setItem(storeKey, JSON.stringify({ specHash, elements })),
          500,
        )
      }}
    >
      <MainMenu>
        <MainMenu.Item onSelect={reset}>Ponovno iz specifikacije</MainMenu.Item>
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
