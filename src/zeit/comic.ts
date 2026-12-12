import { radiationGlow, starLightDensity } from '../core/cosmology';
import { ERAS, TIME_EVENTS, type Era } from '../data/time';
import { buildNarrator, lookAt, node, type Mood, type Narrator } from '../ui/figures';

/** Which mood and which line Tick has for each era. The lines stay honest about models. */
const SCRIPT: Record<Era, { mood: Mood; say: string }> = {
  geburt: { mood: 'shock', say: 'Uff! Alles ist glühend heiß – und es geht SO schnell!' },
  struktur: { mood: 'wait', say: 'Noch stockdunkel hier. Wir warten auf das erste Licht …' },
  sterne: { mood: 'cheer', say: 'Licht an! Jetzt gehen überall die Sterne auf!' },
  heimat: { mood: 'wave', say: 'Da ist unsere Ecke! Winke, winke – und „Heute“ ist gleich da vorn.' },
  ende: { mood: 'worry', say: 'Laut Modellen sieht es für die Sonne nicht gut aus …' },
  dunkelheit: { mood: 'sleep', say: 'Gähn … wer macht eigentlich das Licht aus?' },
};

const eras = [...TIME_EVENTS].sort((a, b) => a.log - b.log);
const eraLabel = new Map(ERAS.map((era, index) => [era.id, `Kapitel ${index + 1} · ${era.label}`]));

export function eraAt(center: number): Era {
  let current: Era = eras[0].era;
  for (const event of eras) {
    if (event.log <= center) current = event.era;
    else break;
  }
  return current;
}

/** deterministic scatter, so the sky looks the same on every visit */
function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The comic layer of the time app: a burst for the first minutes, sparkle stars
 * that light up one by one as starlight rises and go out one by one as it fades,
 * Tick the alarm clock reacting to the era, and a chapter card at every border.
 * All of it is read off the same numbers as the sky – nothing here is a timeline
 * of its own.
 */
export function startComic(): (center: number) => void {
  const burst = document.getElementById('burst');
  const stars = document.getElementById('stars') as SVGSVGElement | null;
  const wrap = document.getElementById('narrator');
  const say = document.getElementById('narrator-say');
  const card = document.getElementById('era-card');
  if (!burst || !stars || !wrap || !say || !card) return () => undefined;

  const random = rng(7);
  const sparkles = Array.from({ length: 70 }, () => {
    const x = random() * 100;
    const y = 4 + random() * 58;
    const size = 4 + random() * 6;
    const el = node(stars, 'path', {
      class: 'sparkle',
      d: 'M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1 Z',
    });
    el.style.setProperty('--x', `${x.toFixed(2)}%`);
    el.style.setProperty('--y', `${y.toFixed(2)}%`);
    el.style.setProperty("--s", size.toFixed(1));
    el.style.setProperty('--d', `${(random() * 4).toFixed(2)}s`);
    return { el, threshold: 0.04 + random() * 0.9 };
  });

  const tick: Narrator = buildNarrator();
  wrap.insertBefore(tick.el, wrap.firstChild);
  let pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.3 };
  window.addEventListener('pointermove', (event) => {
    pointer = { x: event.clientX, y: event.clientY };
    const box = tick.el.getBoundingClientRect();
    lookAt(tick.pupils, (pointer.x - (box.left + box.width / 2)) / 3, (pointer.y - (box.top + box.height / 2)) / 3);
  });

  let lastEra: Era | null = null;
  let cardTimer = 0;

  return (center) => {
    // the burst is the early universe itself: strongest while radiation is the light source
    burst.style.setProperty('--burst', radiationGlow(center).toFixed(3));

    const density = starLightDensity(center);
    for (const sparkle of sparkles) {
      sparkle.el.classList.toggle('on', density * 0.95 > sparkle.threshold);
    }

    const era = eraAt(center);
    if (era === lastEra) return;
    const first = lastEra === null;
    lastEra = era;
    const line = SCRIPT[era];
    tick.setMood(line.mood);
    say.textContent = line.say;
    say.classList.remove('say-in');
    void say.offsetWidth;
    say.classList.add('say-in');
    if (first) return;
    card.textContent = eraLabel.get(era) ?? '';
    card.classList.remove('show');
    void card.offsetWidth;
    card.classList.add('show');
    window.clearTimeout(cardTimer);
    cardTimer = window.setTimeout(() => card.classList.remove('show'), 2400);
  };
}
