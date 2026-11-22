// Mounts the ray-traced ionie mark into every element with `data-glass-logo`.
// Data attributes let the icon renderer (design/brand/logo/render.mjs) reuse this bundle:
//   data-background  page colour behind the lit card ("#rrggbb" or "transparent")
//   data-intro       "false" skips the entrance (stills)
//   data-scale       logo size as a share of the box
//   data-slabs       number of glass discs across the mark
import { createRoot } from 'react-dom/client';
import { GlassSlabLogo } from './components/glass-slab-logo/glass-slab-logo';

// The approved palette (22 Nov 2026): cool glass from xenon blue to potassium lilac.
const colors = ['#a8ecff', '#62c6ff', '#3f8cff', '#5a5cff', '#9a6bff'];

for (const el of document.querySelectorAll<HTMLElement>('[data-glass-logo]')) {
  const { background, intro, scale, slabs } = el.dataset;
  createRoot(el).render(
    <GlassSlabLogo
      logo={el.dataset.glassLogo || '/logo.svg'}
      colors={colors}
      backgroundColor={background}
      lightColor="#ffffff"
      intro={intro !== 'false'}
      logoScale={scale ? Number(scale) : undefined}
      slabs={slabs ? Number(slabs) : 40}
      aria-label="ionie"
      onReady={() => el.setAttribute('data-ready', '')}
      style={{ height: '100%' }}
    />,
  );
}
