import { useEffect, useState } from 'react';
import GlowSlider from './components/construct/GlowSlider';

const GLOW_SCALE = [
  { level: 1, hex: '#fff4d6', label: 'Drained' },
  { level: 2, hex: '#ffe9a8', label: '' },
  { level: 3, hex: '#ffdc75', label: '' },
  { level: 4, hex: '#ffcd47', label: 'Steady' },
  { level: 5, hex: '#ffc229', label: '' },
  { level: 6, hex: '#ffb81c', label: '' },
  { level: 7, hex: '#ffb81c', label: 'Fully rested' },
] as const;

function computeSlot(morning: number, afternoon: number) {
  const diff = morning - afternoon;
  if (diff >= 0.5) {
    return {
      slot: '09:00 – 12:00',
      badge: 'Morning peak',
      accent: 'var(--sodium)',
      reason: `Based on your check-ins: morning mind averages ${morning}.0 against ${afternoon}.0 in the afternoon.`,
    };
  }
  if (diff <= -0.5) {
    return {
      slot: '14:00 – 17:00',
      badge: 'Afternoon peak',
      accent: 'var(--potassium)',
      reason: `Based on your check-ins: afternoon mind averages ${afternoon}.0 against ${morning}.0 in the morning.`,
    };
  }
  return {
    slot: '09:00 – 12:00',
    badge: 'Even energy',
    accent: 'var(--barium)',
    reason: `Both windows average ${morning}.0, so morning stays open for your hardest task while the day is quiet.`,
  };
}

export function CheckInDemo() {
  const [morning, setMorning] = useState(6);
  const [afternoon, setAfternoon] = useState(4);
  const [tileSize, setTileSize] = useState(1.66);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 380) setTileSize(1.42);
      else if (w < 460) setTileSize(1.56);
      else setTileSize(1.66);
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  const rec = computeSlot(morning, afternoon);
  const activeLevel = Math.max(morning, afternoon);

  return (
    <div className="demo-grid">
      <div className="demo-sliders" aria-label="Interactive energy sliders">
        <div className="demo-slider-wrap">
          <GlowSlider
            label="Morning mind"
            note="10:00 check-in · 1 to 7"
            min={1}
            max={7}
            step={1}
            value={morning}
            hot="#b86900"
            size={tileSize}
            autoplay={false}
            sound={false}
            onChange={setMorning}
          />
        </div>
        <div className="demo-slider-wrap">
          <GlowSlider
            label="Afternoon mind"
            note="16:00 check-in · 1 to 7"
            min={1}
            max={7}
            step={1}
            value={afternoon}
            hot="#b86900"
            size={tileSize}
            autoplay={false}
            sound={false}
            onChange={setAfternoon}
          />
        </div>
      </div>

      <div className="demo-result" aria-live="polite">
        <div className="demo-result-top">
          <span className="demo-tag">
            <span className="demo-dot" style={{ background: rec.accent }} aria-hidden="true" />
            {rec.badge}
          </span>
          <span className="demo-rule-note">Rule-based, no AI</span>
        </div>

        <p className="demo-slot-label">Today&apos;s recommended slot</p>
        <p className="demo-slot-time">{rec.slot}</p>
        <p className="demo-slot-reason">{rec.reason}</p>

        <div className="demo-bars" aria-hidden="true">
          <div className="demo-bar-row">
            <span className="demo-bar-name">Morning</span>
            <span className="demo-bar-track">
              <span
                className="demo-bar-fill demo-bar-fill--morning"
                style={{ width: `${(morning / 7) * 100}%` }}
              />
            </span>
            <span className="demo-bar-num">{morning} / 7</span>
          </div>
          <div className="demo-bar-row">
            <span className="demo-bar-name">Afternoon</span>
            <span className="demo-bar-track">
              <span
                className="demo-bar-fill demo-bar-fill--afternoon"
                style={{ width: `${(afternoon / 7) * 100}%` }}
              />
            </span>
            <span className="demo-bar-num">{afternoon} / 7</span>
          </div>
        </div>

        <div className="demo-scale" aria-label="Energy glow scale from 1 Drained to 7 Fully rested">
          <div className="demo-scale-dots">
            {GLOW_SCALE.map((item) => (
              <span
                key={item.level}
                className={`demo-scale-chip${item.level === activeLevel ? ' is-peak' : ''}`}
                style={{ background: item.hex }}
              >
                {item.level}
              </span>
            ))}
          </div>
          <div className="demo-scale-ends">
            <span>1 · Drained</span>
            <span>Low energy is never red</span>
            <span>7 · Fully rested</span>
          </div>
        </div>
      </div>
    </div>
  );
}
