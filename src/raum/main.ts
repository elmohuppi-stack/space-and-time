import { LogAxis } from '../core/LogAxis';
import { fade } from '../core/axis-view';
import { formatLogLength } from '../core/format';
import { SPACE_AXIS, SPACE_OBJECTS } from '../data/space';
import { boot } from '../ui/boot';
import { mixTones, skyGradient } from '../ui/tone';

const axis = new LogAxis(SPACE_AXIS.min, SPACE_AXIS.max, 'm');
const byId = new Map(SPACE_OBJECTS.map((object) => [object.id, object]));
const sky = document.getElementById('sky');

boot({
  axis,
  items: SPACE_OBJECTS.map((object) => ({
    id: object.id,
    log: object.log,
    label: object.label,
    tone: object.tone,
  })),
  initial: { center: Math.log10(1.75), half: 2 },
  limits: { minHalf: 0.4, maxHalf: axis.decades / 2 },
  format: (log) => formatLogLength(log, 'de'),
  bodies: true,
  tourRate: 2.5,
  queryKey: 's',
  markerLabel: 'Mensch',
  speak: (item) => {
    const me = byId.get(item.id);
    if (!me) return null;
    const bigger = SPACE_OBJECTS.filter((o) => o.metres > me.metres * 1.5).sort((a, b) => a.metres - b.metres)[0];
    if (!bigger) return 'Ich bin der Größte hier!';
    const times = bigger.metres / me.metres;
    return `Da drüben: ${bigger.label}, ${formatTimes(times)}-mal so groß wie ich!`;
  },
  describe: (item) => {
    if (!item) return null;
    const object = byId.get(item.id);
    if (!object) return null;
    return { tag: object.evidence, text: `${object.label} – ${object.note ?? 'Größenvergleich über die Achse.'}` };
  },
  decorate: (window) => {
    if (!sky) return;
    const weights = SPACE_OBJECTS.map((object) => ({
      tone: object.tone,
      weight: fade(object.log - window.center),
    }));
    const light = weights.reduce((sum, entry) => sum + entry.weight, 0) / 2;
    sky.style.background = skyGradient(mixTones(weights, [16, 20, 38], 0.8), Math.min(1, light));
  },
});

/** 5 → "5", 22.3 → "22", 3e5 → "300.000": two significant figures, spoken in German */
function formatTimes(times: number): string {
  if (times < 10) return String(Math.round(times * 10) / 10).replace('.', ',');
  const digits = Math.floor(Math.log10(times)) - 1;
  const rounded = Math.round(times / 10 ** digits) * 10 ** digits;
  return rounded >= 1e7 ? `10^${Math.round(Math.log10(times))}` : rounded.toLocaleString('de-DE');
}
