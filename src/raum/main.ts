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
