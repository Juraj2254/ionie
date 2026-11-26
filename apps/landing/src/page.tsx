// Mounts the ray-traced glass logo and the three Construct Design islands on ionie.io.
// Progressive enhancement: every section already ships real HTML in public/index.html.
import { createRoot } from 'react-dom/client';
import { GlassSlabLogo } from './components/glass-slab-logo/glass-slab-logo';
import PowderLight from './components/construct/PowderLight';
import ReadingLight from './components/construct/ReadingLight';
import { CheckInDemo } from './CheckInDemo';

// Approved landing hero glass palette (26 Nov 2026): warm solar yellow through sodium amber to magenta, elevation 60.
const LOGO_COLORS = ['#ffe45c', '#ffc23c', '#ff8a3d', '#ff5a5a', '#ff4fa3'];

const READING_TEXT =
  "Push an atom's electrons to a higher level and they fall back giving off [one exact colour of light]. Sodium burns yellow at 589 nanometres. Potassium burns lilac. Those two ions are what [your brain moves] every time you think. Most planners treat every hour as equal. ionie reads [when your mind peaks] and saves your hardest task for that light.";

for (const el of document.querySelectorAll<HTMLElement>('[data-glass-logo]')) {
  const { background, intro, scale, slabs, elevation } = el.dataset;
  createRoot(el).render(
    <GlassSlabLogo
      logo={el.dataset.glassLogo || '/logo.svg'}
      elevation={elevation ? Number(elevation) : 60}
      colors={LOGO_COLORS}
      backgroundColor={background}
      lightColor="#ffffff"
      intro={intro !== 'false'}
      logoScale={scale ? Number(scale) : undefined}
      slabs={slabs ? Number(slabs) : undefined}
      aria-label="ionie glass logo"
      onReady={() => el.setAttribute('data-ready', '')}
      style={{ height: '100%' }}
    />,
  );
}

const demoMount = document.querySelector<HTMLElement>('[data-island="checkin-demo"]');
if (demoMount) {
  createRoot(demoMount).render(<CheckInDemo />);
}

const readingMount = document.querySelector<HTMLElement>('[data-island="reading-light"]');
if (readingMount) {
  createRoot(readingMount).render(
    <ReadingLight
      text={READING_TEXT}
      label="Energy levels"
      note="Why ionie works this way"
      accent="#ffdc75"
      spread={6}
      autoplay={true}
      sound={false}
    />,
  );
}

const powderMount = document.querySelector<HTMLElement>('[data-island="powder-light"]');
if (powderMount) {
  createRoot(powderMount).render(
    <PowderLight
      tone="#ffb81c"
      ground="#1d130b"
      grain={0.55}
      speed={0.85}
    />,
  );
}
