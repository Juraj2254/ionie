// Mounts the ray-traced glass logo and the three Construct Design islands on ionie.io.
// Progressive enhancement: every section already ships real HTML in public/index.html.
import { useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  GlassSlabLogo,
  type GlassSlabLogoHandle,
} from './components/glass-slab-logo/glass-slab-logo';
import PowderLight from './components/construct/PowderLight';
import ReadingLight from './components/construct/ReadingLight';
import { CheckInDemo } from './CheckInDemo';

// Approved ionie glass palette (ADR 0013): cool xenon blue to potassium lilac.
const LOGO_COLORS = ['#a8ecff', '#62c6ff', '#3f8cff', '#5a5cff', '#9a6bff'];

const READING_TEXT =
  "Push an atom's electrons to a higher level and they fall back giving off [one exact colour of light]. Sodium burns yellow at 589 nanometres. Potassium burns lilac. Those two ions are what [your brain moves] every time you think. Most planners treat every hour as equal. ionie reads [when your mind peaks] and saves your hardest task for that light.";

function InteractiveGlassLogo({
  logo,
  background,
  intro,
  scale,
  slabs,
  elevation,
  onReady,
}: {
  logo: string;
  background?: string;
  intro: boolean;
  scale?: number;
  slabs: number;
  elevation: number;
  onReady: () => void;
}) {
  const logoRef = useRef<GlassSlabLogoHandle>(null);

  const replay = () => {
    logoRef.current?.replay();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="ionie glass logo, press to replay animation"
      onClick={replay}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          replay();
        }
      }}
      style={{ width: '100%', height: '100%', cursor: 'pointer', borderRadius: 24 }}
    >
      <GlassSlabLogo
        ref={logoRef}
        logo={logo}
        elevation={elevation}
        colors={LOGO_COLORS}
        backgroundColor={background}
        lightColor="#ffffff"
        intro={intro}
        logoScale={scale}
        slabs={slabs}
        aria-label="ionie glass logo"
        onReady={onReady}
        style={{ height: '100%' }}
      />
    </div>
  );
}

for (const el of document.querySelectorAll<HTMLElement>('[data-glass-logo]')) {
  const { background, intro, scale, slabs, elevation } = el.dataset;
  createRoot(el).render(
    <InteractiveGlassLogo
      logo={el.dataset.glassLogo || '/logo.svg'}
      background={background}
      intro={intro !== 'false'}
      scale={scale ? Number(scale) : undefined}
      slabs={slabs ? Number(slabs) : 40}
      elevation={elevation ? Number(elevation) : 60}
      onReady={() => el.setAttribute('data-ready', '')}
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
