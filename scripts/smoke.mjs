// Smoke test in a real browser: does the axis render, does it answer to wheel,
// drag, list clicks and the tour – and how many frames does it manage?
//
//   npm run smoke
//
// Uses the installed Chrome (channel: 'chrome'), no browser download needed.
// Screenshots land in /tmp/space-and-time/.

import { build, preview } from 'vite';
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const shots = '/tmp/space-and-time';
mkdirSync(shots, { recursive: true });

const problems = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FEHLT'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) problems.push(name);
};

console.log('Baue …');
await build({ logLevel: 'error' });
const server = await preview({ logLevel: 'error', preview: { port: 0 } });
const base = server.resolvedUrls.local[0];

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
page.on('console', (message) => {
  // the preview server has no favicon in every build – not a defect of the app
  if (message.type() === 'error' && !/favicon/i.test(message.text())) errors.push(message.text());
});

const readout = () => page.locator('#value').innerText();
const position = () => page.locator('#position').innerText();

/** average x of the decade labels: the linear warp pulls it to the left */
const labelMean = async () => {
  const xs = await page.locator('#axis .tick-label').evaluateAll((els) => els.map((el) => Number(el.getAttribute('x'))));
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
};

const openList = () =>
  page.locator('#list').evaluate((el) => {
    el.closest('details').open = true;
  });

// ---------------------------------------------------------------- raum.html
await page.goto(`${base}raum.html`, { waitUntil: 'load' });
await page.waitForSelector('#axis .tick', { state: 'attached' });

const tickCount = await page.locator('#axis .tick').count();
const bodyCount = await page.locator('#axis .body').count();
check('Raum: Achsen-Ticks gezeichnet', tickCount > 3, `${tickCount} Ticks`);
check('Raum: Objekte als Scheiben sichtbar', bodyCount > 0, `${bodyCount} Scheiben`);
check('Raum: Größenangabe lesbar', /[0-9]/.test(await readout()), await readout());
check('Raum: Liste vorhanden', (await page.locator('#list button').count()) > 20);

// zooming exactly at the centre must not move the centre: that is the anchor feature
await page.mouse.move(640, 400);
const centreBefore = await readout();
await page.mouse.wheel(0, -500);
await page.waitForTimeout(150);
check('Raum: Zoom in der Mitte hält die Mitte', centreBefore === (await readout()), centreBefore);

await page.mouse.move(1050, 400);
const sideBefore = await readout();
await page.mouse.wheel(0, -500);
await page.waitForTimeout(150);
const sideAfter = await readout();
check('Raum: Zoom am Rand verschiebt die Mitte', sideBefore !== sideAfter, `${sideBefore} → ${sideAfter}`);

const beforeDrag = await position();
await page.mouse.move(640, 450);
await page.mouse.down();
await page.mouse.move(400, 450, { steps: 14 });
await page.mouse.up();
await page.waitForTimeout(150);
check('Raum: Ziehen schiebt die Achse', beforeDrag !== (await position()), `${beforeDrag} → ${await position()}`);

await openList();
const listBefore = await readout();
await page.locator('#list button', { hasText: 'Erde' }).first().click();
await page.waitForTimeout(150);
const earthValue = await readout();
check('Raum: Klick in die Liste springt zur Erde', /km/.test(earthValue) && earthValue !== listBefore, `${listBefore} → ${earthValue}`);

// truth test for the one promise the app makes: ratios must stay exact, no clipping
await page.goto(`${base}raum.html?s=7.105`, { waitUntil: 'load' });
await page.waitForSelector('#axis .body-group', { state: 'attached' });
const discs = await page.$$eval('#axis .body-group', (groups) =>
  groups
    .filter((g) => g.style.display !== 'none')
    .map((g) => ({
      label: g.querySelector('text')?.textContent ?? '',
      r: Number(g.querySelector('circle').getAttribute('r')),
    })),
);
const radius = (name) => discs.find((d) => d.label === name)?.r ?? 0;
const earth = radius('Erde');
const jupiter = radius('Jupiter');
// Jupiter / Earth = 10^(8.145 - 7.105) = 11,05 – a clipped disc would show ~1,1
check('Raum: Verhältnis Jupiter zu Erde stimmt auf dem Bildschirm', earth > 0 && Math.abs(jupiter / earth - 11.05) < 1.2, `r Erde ${earth.toFixed(0)} px, r Jupiter ${jupiter.toFixed(0)} px → Faktor ${(jupiter / earth).toFixed(1)}`);

const frame = await page.locator('#axis .ref-frame').getAttribute('width');
check('Raum: Referenzrahmen = Größe des mittleren Objekts', Math.abs(Number(frame) - 2 * earth) < 1.5, `Rahmen ${frame} px, Erde-Durchmesser ${(2 * earth).toFixed(1)} px`);

await page.evaluate(() => {
  window.__frames = 0;
  const tick = () => {
    window.__frames++;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
await page.mouse.move(600, 450);
await page.mouse.down();
for (let i = 0; i < 12; i++) {
  await page.mouse.move(600 + i * 24, 450);
  await page.waitForTimeout(80);
}
await page.mouse.up();
const frames = await page.evaluate(() => window.__frames);
// headless Chrome throttles vsync, so this is a lower bound for responsiveness
check('Raum: Ziehen läuft flüssig nach', frames > 30, `${frames} Frames in ~1 s (headless gedrosselt)`);

await page.screenshot({ path: `${shots}/raum.png` });

// ---------------------------------------------------------------- zeit.html
await page.goto(`${base}zeit.html`, { waitUntil: 'load' });
await page.waitForSelector('#axis .tick', { state: 'attached' });
check('Zeit: Dekade-von-150-Zähler', /Dekade \d+ von 150/.test(await position()), await position());
check(
  'Zeit: Himmelsfarbe kommt aus T(t)',
  (await page.locator('#sky').evaluate((el) => getComputedStyle(el).backgroundImage)).includes('gradient'),
);

const nowText = await readout();
check('Zeit: heute = 13,8 Milliarden Jahre', nowText === '13,8 Milliarden Jahre', nowText);

// the densest part of the axis: Sonne, Erde, Leben, Menschheit within 0,2 decades
const dense = await page
  .locator('#axis .body-label')
  .evaluateAll((els) =>
    els
      .filter((el) => el.style.display !== 'none')
      .map((el) => Number(el.getAttribute('x')))
      .sort((a, b) => a - b),
  );
const gaps = dense.slice(1).map((x, i) => x - dense[i]);
check(
  'Zeit: Beschriftungen drängen sich nicht',
  dense.length <= 14 && (gaps.length === 0 || Math.min(...gaps) >= 60),
  `${dense.length} Labels, kleinster Abstand ${gaps.length ? Math.min(...gaps).toFixed(0) : '-'} px`,
);

await openList();
await page.locator('#list button', { hasText: 'Erste Galaxien' }).first().click();
await page.waitForTimeout(150);
const galaxyValue = await readout();
check('Zeit: Sprung zu den ersten Galaxien', /Millionen Jahre/.test(galaxyValue), galaxyValue);

await page.locator('#tour').click();
await page.waitForTimeout(200);
const tourLabel = await page.locator('#tour').innerText();
const tourStart = await position();
await page.waitForTimeout(1300);
const tourLater = await position();
check('Zeit: Tour Knopf startet und läuft', tourLabel === 'Stopp' && tourStart !== tourLater, `${tourLabel} · ${tourStart} → ${tourLater}`);
await page.locator('#tour').click();

const meanBefore = await labelMean();
await page.locator('#scale').click();
await page.waitForTimeout(200);
const meanAfter = await labelMean();
const pressed = await page.locator('#scale').getAttribute('aria-pressed');
check('Zeit: linear-Umschalter drückt die Skala nach links', pressed === 'true' && meanBefore - meanAfter > 4, `Mittelwert ${meanBefore.toFixed(0)} → ${meanAfter.toFixed(0)}`);
await page.screenshot({ path: `${shots}/zeit-linear.png` });

await page.locator('#scale').click();
await page.waitForTimeout(150);
check('Zeit: zurückschalten auf logarithmisch', (await page.locator('#scale').getAttribute('aria-pressed')) === 'false');

// the early universe must glow: it is the light source, long before any star
await page.locator('#list button', { hasText: 'Leichte Atomkerne' }).first().click();
await page.waitForTimeout(200);
const early = await page.locator('#sky').evaluate((el) => getComputedStyle(el).backgroundImage);
check('Zeit: die erste Minute leuchtet', /rgb\((1[5-9]\d|2\d\d), /.test(early), early.slice(0, 58));
await page.screenshot({ path: `${shots}/zeit-frueh.png` });

await page.locator('#list button', { hasText: 'Gipfel der Sternentstehung' }).first().click();
await page.waitForTimeout(200);
await page.waitForTimeout(900);
await page.screenshot({ path: `${shots}/zeit.png` });

// comic layer: Tick reacts to the era, stars light up at the peak, figures carry the sun
const mood = await page.locator('.narrator').getAttribute('data-mood');
check('Zeit: Tick zeigt zur Sternenära Jubel', mood === 'cheer', `Stimmung ${mood}`);
const litStars = await page.locator('#stars .sparkle.on').count();
check('Zeit: am Gipfel leuchten die Sterne', litStars > 40, `${litStars} von 70`);
await page.locator('#list button', { hasText: 'Die Sonne zündet' }).first().click();
await page.waitForTimeout(400);
const quip = await page.locator('#axis .bubble-text').textContent();
check('Zeit: Sonne hat Figur und Sprechblase', /Sonnenbrille/.test(quip ?? ''), quip ?? '');
await page.locator('#list button', { hasText: 'Leichte Atomkerne' }).first().click();
await page.waitForTimeout(300);
const burst = await page.locator('#burst').evaluate((el) => Number(getComputedStyle(el).opacity));
const starsEarly = await page.locator('#stars .sparkle.on').count();
check('Zeit: in der ersten Minute strahlt der Burst, keine Sterne', burst > 0.3 && starsEarly === 0, `Burst ${burst.toFixed(2)}, ${starsEarly} Sterne`);

check('Keine Konsolen- oder Laufzeitfehler', errors.length === 0, errors.slice(0, 2).join(' | '));

await browser.close();
await new Promise((resolve) => server.httpServer.close(resolve));

console.log(problems.length ? `\n${problems.length} Punkte fehlgeschlagen: ${problems.join(', ')}` : '\nAlle Punkte bestanden.');
process.exit(problems.length ? 1 : 0);
