import { LogAxis } from '../core/LogAxis';
import { cmbKelvin, epochColor, skyGlow, starLightDensity } from '../core/cosmology';
import { formatLogYears } from '../core/format';
import { ERAS, NOW_LOG, TIME_AXIS, TIME_EVENTS } from '../data/time';
import { boot } from '../ui/boot';
import { skyGradient } from '../ui/tone';
import { startComic } from './comic';

const axis = new LogAxis(TIME_AXIS.min, TIME_AXIS.max, 'Jahre');
const byId = new Map(TIME_EVENTS.map((event) => [event.id, event]));
const sky = document.getElementById('sky');
const eraLabel = new Map(ERAS.map((era) => [era.id, era.label]));
const comic = startComic();

/** short lines for the events that have a figure; the evidence stamp stays in the readout */
const QUIPS: Record<string, string> = {
  'erste-sterne': 'Licht an! (Gesehen hat uns noch keiner – das ist Simulation.)',
  sonne: 'Ich zünde – zack, Sonnenbrille auf!',
  erde: 'Erst bin ich nur ein heißer Klumpen.',
  'erstes-leben': 'Hallo Welt! Ich bin ganz, ganz klein.',
  'roter-riese': 'Ich werde groß. Sehr groß. Tut mir leid, Erde.',
};

boot({
  axis,
  items: TIME_EVENTS.map((event) => ({
    id: event.id,
    log: event.log,
    label: event.label,
    tone: event.tone,
  })),
  initial: { center: NOW_LOG, half: 2.4 },
  limits: { minHalf: 0.5, maxHalf: axis.decades / 2 },
  format: (log) => formatLogYears(log, 'de'),
  bodies: false,
  marks: true,
  dwell: 2.4,
  queryKey: 't',
  markerLabel: 'heute',
  speak: (item) => QUIPS[item.id] ?? null,
  describe: (item) => {
    if (!item) return null;
    const event = byId.get(item.id);
    if (!event) return null;
    const future = event.years > 1.38e10 ? 'Zukunft' : 'Vergangenheit';
    return {
      tag: `${eraLabel.get(event.era) ?? event.era} · ${event.evidence} · ${future}`,
      text: `${event.label} – ${event.note ?? ''}`.trim(),
    };
  },
  decorate: (window) => {
    if (!sky) return;
    const light = starLightDensity(window.center);
    // hue from the temperature of the universe, brightness from whichever source
    // is actually shining: the hot background in the first minutes, starlight later
    const glow = skyGlow(window.center);
    sky.style.background = skyGradient(epochColor(window.center, 0.25 + 0.75 * glow), glow);
    sky.style.setProperty('--kelvin', `${Math.round(cmbKelvin(window.center))} K`);
    sky.style.setProperty('--light', light.toFixed(3));
    comic(window.center);
  },
});
