// The Training module (15.10.2026): module choice, library, category, drill with a result, favourite, plan →
// session (next, pause, continue, finish – no timer since 16.10.2026), progress, search, own plan, shop → cart → checkout (simulated),
// delete a session with undo, English. Usage: node training.mjs <app url> [shots dir]
import { webkit, devices } from 'playwright';
import { mockNet } from './netmock.mjs';

const url = process.argv[2] ?? 'http://localhost:5173/';
const shots = process.argv[3];
const b = await webkit.launch();
const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'de-DE' });
await mockNet(ctx);
const p = await ctx.newPage();
const errs = [];
// WebKit reports an aborted cross-origin load (the weather of the home screen, open-meteo) as a page error on
// navigation – the app catches it; not an error of the page
p.on('pageerror', (e) => !/(localhost:\d+|api\.open-meteo\.com|owsproxy\.lgl-bw\.de)\/\S* due to access control/.test(e.message) && errs.push(e.message));
let bad = 0;
const ok = (cond, what) => {
  if (!cond) bad++;
  console.log(`${cond ? '✓' : '✗'} ${what}`);
};
const shot = async (n) => shots && p.screenshot({ path: `${shots}/flow-${n}.png`, fullPage: true });
const tab = (name) => p.locator('.tabbar button').filter({ hasText: name }).click();
const back = () => p.locator('.topbar .icon-btn').first().click();
// the parts of a topic / a drill: the switch "‹ Übungen ›" (Facelift 11.11.2026, tr1) – picked from its list
const viewNow = async () => ((await p.getByRole('button', { name: /^Ansicht: / }).getAttribute('aria-label')) ?? '').replace('Ansicht: ', '');
const viewNames = async () => {
  await p.getByRole('button', { name: /^Ansicht: / }).click();
  const names = await p.getByRole('dialog', { name: 'Ansicht' }).locator('.pick-option strong').allInnerTexts();
  await p.getByRole('dialog', { name: 'Ansicht' }).getByRole('button', { name: 'Schließen' }).click();
  return names;
};
const view = async (name) => {
  await p.getByRole('button', { name: /^Ansicht: / }).click();
  await p.getByRole('dialog', { name: 'Ansicht' }).locator('.pick-option').filter({ has: p.locator('strong', { hasText: new RegExp(`^${name}$`) }) }).click();
  await p.waitForTimeout(150);
};
const eyebrow = (text) => p.locator('.eyebrow').filter({ hasText: new RegExp(`^${text}$`, 'i') });
const block = (text) => p.locator('.tr-block').filter({ has: eyebrow(text) });
// swiped left as a mail (SwipeRow): the red bin shows, a tap on it deletes
const swipeDelete = async (front) => {
  await front.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(200);
  const bb = await front.boundingBox();
  const y = bb.y + bb.height / 2;
  await p.mouse.move(bb.x + bb.width - 30, y);
  await p.mouse.down();
  for (let i = 1; i <= 8; i++) await p.mouse.move(bb.x + bb.width - 30 - (100 * i) / 8, y);
  await p.mouse.up();
  await p.waitForTimeout(250);
  const bin = p.locator('.swipe-bin').first();
  const box = await bin.boundingBox();
  await bin.click({ position: { x: box.width - 40, y: box.height / 2 } });
  await p.waitForTimeout(400);
};

await p.goto(url);
await p.waitForTimeout(1500);
await p.evaluate(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('golfos.intro.v1', '1');
  localStorage.setItem('golfos.lang.v1', 'de');
  localStorage.setItem('golfos.profile.v1', JSON.stringify({ firstName: 'Sascha', lastName: 'Möscheit', hcpIndex: '12,4', homeClub: '' }));
});
await p.reload();
await p.waitForTimeout(800);
ok((await p.locator('.module-card').count()) === 5, 'five modules on the start page (Tournaments since 03.11.2026)');
await p.locator('.module-card').filter({ hasText: 'Training' }).click();
await p.waitForTimeout(800);
// two tasks, two tabs (Sascha 12.12.2026, variant D): Training opens on "Mein Training", the library is "Wissen"
await p.getByRole('heading', { name: 'Mein Training' }).waitFor({ timeout: 20000 }).catch(() => {});
ok(await p.getByRole('heading', { name: 'Mein Training' }).isVisible(), 'Training opens on "Mein Training"');
const tabs = await p.locator('.tabbar button').allInnerTexts();
ok(tabs.map((x) => x.trim()).join('|') === 'Mein Training|Wissen|Verlauf|Profil', `menu: ${tabs.join(' · ')} – no Üben, no Shop`);
ok(await eyebrow('Was dich Schläge kostet').isVisible() && (await p.getByText('Spiele und signiere Runden').count()) === 1, 'no rounds yet: "Was dich Schläge kostet" says to play and sign rounds');
ok(await p.locator('.tr-today').isVisible(), 'drill of the day (no plan from the rounds yet)');
ok((await p.getByText('So funktioniert').count()) === 0, 'no intro card (Sascha 16.10.2026)');
await tab('Wissen');
await p.getByRole('heading', { name: 'Wissen' }).waitFor({ timeout: 10000 }).catch(() => {});
ok((await eyebrow('Welcher Schlag\\?').count()) === 1 && (await eyebrow('Welche Lage\\?').count()) === 1 && (await p.locator('.tr-group').count()) >= 10, 'Wissen: "Welcher Schlag?" and "Welche Lage?" as tiles');
ok((await eyebrow('Für dich').count()) === 0 && (await eyebrow('Etwas klappt nicht\\?').count()) === 1, 'Wissen: no "Für dich" (that is Mein Training now), "Etwas klappt nicht?" with the faults');
const cats = await p.locator('.tr-cat').count();
ok(cats >= 17, `${cats} topics`);
// a group: its guides – the stinger (12.12.2026: the search found nothing) among the heights
await p.locator('.tr-group').filter({ hasText: 'Stinger' }).click();
await p.waitForTimeout(300);
ok((await p.locator('.topbar h1').innerText()).includes('Stinger') && (await p.locator('.tr-shot-links .list-item').filter({ hasText: 'Der Stinger' }).count()) === 1, 'group "Hoch, flach, Stinger": the stinger is there');
await p.locator('.tr-shot-links .list-item').filter({ hasText: 'Der Stinger' }).click();
await p.waitForTimeout(300);
ok((await p.locator('.topbar h1').innerText()) === 'Der Stinger' && (await viewNow()) === 'Ansprache' && (await p.locator('.tr-shot-rows dt').count()) >= 4, 'the stinger: Ansprache with its rows');
await back();
await back();
await p.reload();
// (the app needs about a second to boot after a reload in the dev server – wait for the heading, not a fixed time)
await p.locator('.tabbar').first().waitFor({ timeout: 10000 }).catch(() => {});
ok((await p.getByRole('heading', { name: /^(Mein Training|Wissen)$/ }).count()) === 1, 'a reload stays in Training');
await tab('Wissen');
await p.getByRole('heading', { name: 'Wissen' }).waitFor({ timeout: 10000 }).catch(() => {});

// category and drill
await p.locator('.tr-cat').filter({ hasText: 'Chippen' }).first().click();
await p.waitForTimeout(300);
ok((await p.locator('.topbar h1').innerText()) === 'Chippen', 'category page');
// the topic as shots (Sascha 15.11.2026): Chippen opens on its shots (qa/shots.mjs checks them), the drills one tab on
ok((await viewNow()) === 'Schläge', 'Chippen opens on its shots');
await view('Übungen');
ok((await p.locator('.tr-drill-row').count()) >= 10, 'chipping has its drills');
await p.locator('button.chip').filter({ hasText: 'Könner' }).click();
const adv = await p.locator('.tr-drill-row').count();
await p.locator('button.chip').filter({ hasText: /^alle$/ }).first().click();
ok(adv > 0 && adv < (await p.locator('.tr-drill-row').count()), 'level filter works');
// the topic page is split into tabs, products are not listed there (Sascha 16.10.2026)
const topicTabs = await viewNames();
ok((await p.locator('.tr-tabs, .segmented').count()) === 0 && topicTabs.length === 4 && topicTabs[0] === 'Schläge' && topicTabs[1].startsWith('Übungen') && topicTabs[2] === 'Grundlagen' && (await viewNow()) === 'Übungen', `topic parts as the switch "‹ Übungen ›", no block of tabs: ${topicTabs.join(' · ')}`);
ok((await p.locator('.tr-gear-row, .tr-product').count()) === 0, 'no product list on the topic page');
await view('Grundlagen');
ok((await p.locator('.tr-intro-text').count()) === 0 && (await p.locator('.tr-coll').count()) > 0 && (await p.locator('.tr-drill-row').count()) === 0, 'basics show only the knowledge – no intro paragraph (tr2)');
const firstSection = p.locator('.tr-coll').first();
ok((await firstSection.locator('.tr-sketch svg').count()) >= 1 && (await firstSection.locator('.tr-section-drill').count()) === 1, 'a basics section has a picture and its drill');
ok((await p.locator('.tr-video-thumb, .tr-video-cover, iframe').count()) === 0, 'no videos in the basics (Sascha 16.11.2026: "alle Videos raus")');
// moving pictures: the chip stroke drawn (Sascha 17.10.2026) – no 3D since 17.11.2026 ("die 3D-Animationen sind nicht
// gut", "alles mit Bildern"): the movement as phase pictures under the picture; the drawn movement still plays. The
// standard chip shows photos since 22.11.2026 (qa/chipfotos.mjs) – the chip uphill keeps the drawn stroke
await view('Schläge');
await p.locator('.tr-shots .list-item').filter({ hasText: 'Chip bergauf' }).click();
await p.waitForTimeout(300);
await view('Bewegung');
const stroke = p.locator('main figure.tr-sketch').first();
const btnPlay = stroke.locator('.tr-motion-btn');
ok((await btnPlay.getAttribute('aria-label')) === 'Bewegung abspielen' && (await btnPlay.innerText()).trim() === '', 'the chip stroke plays its drawn movement – a symbol in the picture, no text button (Sascha 17.10.2026)');
const pic = await stroke.locator('.tr-sketch-pic').boundingBox();
const bb = await btnPlay.boundingBox();
ok(pic && bb && bb.x + bb.width > pic.x + pic.width - 20 && bb.y + bb.height > pic.y + pic.height - 20, 'the play symbol sits in the bottom right corner of the picture');
ok(bb && bb.height >= 44, 'the play symbol is big enough to tap');
const phaseTexts = (await stroke.locator('.tr-phases .tr-phase-text').allInnerTexts()).map((t) => t.trim());
ok((await stroke.locator('.tr-phases .tr-phase').count()) === 4 && (await stroke.locator('.tr-phases .tr-phase svg').count()) === 4 && phaseTexts[0] === 'Ansprache' && /Finish/.test(phaseTexts[3]), `the movement as 4 phase pictures, numbered: ${phaseTexts.join(' · ')} (17.11.2026)`);
const still = await stroke.locator('.tr-sketch-pic > svg').innerHTML();
await btnPlay.click();
await p.waitForTimeout(700);
ok((await stroke.locator('.tr-sketch-pic > svg').innerHTML()) !== still && (await stroke.locator('.tr-3d, canvas').count()) === 0, 'the drawn movement plays – no 3D');
await btnPlay.click();
await back();
await p.waitForTimeout(300);
await view('Fehler');
await p.locator('.list .list-item').first().click();
await p.waitForTimeout(200);
// the fault picture: the fault and the right way side by side, drawn – no 3D video any more (17.11.2026)
const faultFig = p.locator('figure.tr-sketch').first();
ok((await faultFig.locator('.tr-sketch-pic svg').count()) >= 1 && (await p.locator('[aria-label="3D-Video abspielen"], .tr-3d').count()) === 0, 'the fault picture is drawn, without a 3D video');
ok((await p.locator('.tr-fault dt').count()) === 3 && (await p.locator('.tr-drill-row').count()) >= 1, 'a fault leads to cause, cure and drills');
await back();
ok((await viewNow()) === 'Fehler', 'back returns to the same part');
await view('Übungen');
// Chips in einen Korb (chip-towel-home) is out (Chris 15.11.2026) – the moving top view is checked on the towel drill of Pitchen
const topics = async () => { for (let i = 0; i < 6 && !(await p.locator('.tr-cat').first().isVisible()); i++) { await back(); await p.waitForTimeout(300); } };
await topics();
await p.locator('.tr-cat').filter({ has: p.locator('strong', { hasText: /^Pitchen &/ }) }).first().click();
await p.waitForTimeout(300);
await view('Übungen');
await p.locator('.tr-drill-row .list-item').filter({ hasText: 'Handtuch als Landezone' }).click();
await p.waitForTimeout(300);
ok(await p.locator('.tr-sketch svg').first().isVisible(), 'drill shows its sketch');
// the ball moves on the top view: it flies onto the ring and rolls to the hole
const topFig = p.locator('figure.tr-sketch').first();
const topStill = await topFig.locator('svg[role="img"]').innerHTML();
await topFig.locator('.tr-motion-btn').click();
await p.waitForTimeout(700);
ok((await topFig.locator('svg[role="img"]').innerHTML()) !== topStill, 'the ball flies and rolls on the top view');
await topFig.locator('.tr-motion-btn').click();
ok((await topFig.locator('svg[role="img"]').innerHTML()) === topStill, 'Stopp brings back the still top view');
ok(await p.locator('.tabbar').isVisible(), 'the menu stays at the bottom on the drill page (Sascha 16.10.2026)');
// Landering: its drawing with the ring and the hole; the checks below go on with it
await topics();
await p.locator('.tr-cat').filter({ hasText: 'Chippen' }).first().click();
await p.waitForTimeout(300);
await view('Übungen');
await p.locator('.tr-drill-row .list-item').filter({ hasText: 'Landering' }).click();
await p.waitForTimeout(300);
ok((await p.locator('figure.tr-sketch').first().locator('svg').count()) >= 1 && (await p.locator('[aria-label="3D-Video abspielen"], .tr-3d').count()) === 0, 'Landering shows its drawing – no 3D video (17.11.2026)');
// the drill page in tabs (Sascha 17.10.2026: no one-pager)
// Sascha 15.11.2026: no videos at the drills for now (the topics keep theirs – qa/shots.mjs plays one)
ok((await viewNames()).join('|') === 'Anleitung|Ergebnis|Zubehör', 'drill page parts: Anleitung · Ergebnis · Zubehör (no videos for now)');
ok((await p.locator('.tr-steps li').count()) >= 2 && (await p.locator('.tr-log').count()) === 0, 'Anleitung shows the steps, not the result part');
ok((await eyebrow('Aufbau').count()) === 1 && (await eyebrow('Ablauf').count()) === 1 && (await p.locator('main h2').count()) === 0 && (await p.getByText('So geht’s').count()) === 0, 'Anleitung: eyebrows AUFBAU · ABLAUF above plain blocks, no heading in a card (tr2)');
await p.locator('.tr-fav').click();
await view('Ergebnis');
ok((await p.locator('.tr-targets .mine').innerText()).includes('Hcp 11–20'), 'target of the player’s band is highlighted (hcp 12.4)');
for (let i = 0; i < 11; i++) await p.locator('.tr-result button').nth(1).click();
// a new result: the round green tick bottom right (tr3), no "Ergebnis speichern" button in the card
ok((await p.locator('.tr-log button.btn-primary').count()) === 0, 'no save button in the result card');
await p.getByRole('button', { name: 'Ergebnis speichern' }).click();
ok(/Gespeichert/.test(await p.locator('.tr-save-note').innerText()) && (await p.locator('.fab-save').isDisabled()), 'result saved – a quiet line, the tick rests until the value changes');
ok((await p.locator('.tr-history li').count()) === 1, 'result in the list');
// removing a result: swiped away (tr4) – can be undone (like deleting a round)
ok((await p.locator('.tr-history .tr-hist-remove').count()) === 0, 'no ✕ per history row');
await swipeDelete(p.locator('.tr-history .swipe-front').first());
ok((await p.locator('.tr-history li').count()) === 0 && (await p.locator('.undo-toast').isVisible()), 'removing a result shows Undo');
await p.locator('.undo-toast button').click();
ok((await p.locator('.tr-history li').count()) === 1, 'Undo brings the result back');
await shot('drill');
// gear belongs to the drill
await view('Zubehör');
const gearRows = p.locator('.tr-gear-row');
ok((await gearRows.count()) >= 1 && (await gearRows.first().innerText()).includes('EyeLine'), 'the drill shows its own gear');
await gearRows.first().locator('.chip').click();
ok((await gearRows.first().locator('.chip').innerText()).includes('Im Korb'), 'gear into the cart from the drill');
await gearRows.first().locator('.tr-gear-row-main').click();
await p.waitForTimeout(300);
ok(await p.getByText('Im Warenkorb').isVisible(), 'gear page knows it is in the cart');
await back();
ok((await viewNow()) === 'Zubehör', 'back from the gear page: the same part of the drill');
await back();
await back();
await p.waitForTimeout(300);
// the favourites are drills to practise – on Mein Training since 12.12.2026
await tab('Mein Training');
await p.waitForTimeout(300);
ok(await eyebrow('Deine Favoriten').isVisible(), 'favourite on Mein Training');
await tab('Wissen');
await p.waitForTimeout(300);
ok((await block('Zuletzt angesehen').locator('.tr-mini').first().innerText()).includes('Landering'), 'library: the drill opened last is offered again');

// fault finder
await p.locator('.chip').filter({ hasText: 'Slice' }).first().click();
ok((await p.locator('.tr-fault dt').count()) === 3 && (await p.locator('.tr-drill-row').count()) >= 2, 'fault finder: Slice shows cause, cure and drills (2 since Chris took out grip check and slice gate, 16.11.2026)');
await back();

// the built-in metronome on a distance drill (Sascha 16.10.2026)
await p.locator('.tr-search input').fill('Leiter-Übung');
await p.locator('.tr-search input').press('Enter');
await p.locator('.tr-hits .list-item').filter({ hasText: 'Leiter-Übung' }).first().click();
await p.waitForTimeout(300);
ok(await p.locator('.tr-metronome').isVisible(), 'the ladder drill has the metronome');
await p.locator('.tr-metronome').getByRole('button', { name: '+' }).click().catch(() => {});
await p.locator('.tr-metro-go').click();
await p.waitForTimeout(1600);
ok((await p.locator('.tr-metro-go').getAttribute('aria-pressed')) === 'true' && (await p.locator('.tr-metro-lights i.on').count()) <= 1, 'metronome runs');
let lit = 0;
for (let k = 0; k < 12; k++) {
  lit += await p.locator('.tr-metro-lights i.on').count();
  await p.waitForTimeout(100);
}
ok(lit > 0, 'metronome beat is shown');
await p.locator('.tr-metro-go').click();
ok((await p.locator('.tr-metro-go').getAttribute('aria-pressed')) === 'false', 'metronome stops');
await back();
await back();
// the full swing gets the tempo trainer 3 : 1 (Tour Tempo) – on the feet-together swing since Chris took out the 3:1 drill (16.11.2026)
await p.locator('.tr-search input').fill('geschlossenen Füßen');
await p.locator('.tr-search input').press('Enter');
await p.locator('.tr-hits .list-item').filter({ hasText: 'Schwung mit geschlossenen Füßen' }).first().click();
await p.waitForTimeout(300);
ok((await p.locator('.tr-metronome').innerText()).toLowerCase().includes('schwung-tempo 3 : 1') && (await p.locator('.tr-metro-lights i').count()) === 3, 'swing drill: tempo trainer 3 : 1 with three sounds');
await p.locator('.tr-metronome .chip').filter({ hasText: '21/7' }).click();
ok((await p.locator('.tr-metro-bpm').innerText()).includes('0,70'), 'tempo 21/7: back 0.70 s');
await back();
await back();

// search
await p.locator('.tr-search input').fill('Tiger');
await p.locator('.tr-search input').press('Enter');
await p.waitForTimeout(300);
ok((await p.locator('.tr-hits .list-item').first().innerText()).includes('Tiger-Woods-Tor'), 'search finds the Tiger drill – first, before "hastiger"');
ok((await p.locator('.tr-search-kinds .chip').first().innerText()).startsWith('Alle'), 'search: the chips by kind');
await p.locator('main input[type="search"]').fill('Slise');
await p.waitForTimeout(300);
ok(/Slice/.test(await p.locator('.tr-hits .list-item').first().innerText()), 'search forgives a typo: "Slise" finds the slice');
await p.locator('main input[type="search"]').fill('Stinger');
await p.waitForTimeout(300);
ok(/Anleitung[\s\S]*Der Stinger/i.test(await p.locator('.tr-hits .list-item').first().innerText()), 'search: "Stinger" – the guide first');
await back();

// plan → session
await tab('Mein Training');
await p.waitForTimeout(300);
ok((await p.locator('.tr-block .list-item').count()) >= 10, 'ready-made plans listed');
await p.locator('.list-item').filter({ hasText: 'Putten 30 Min: Startlinie' }).click();
// the plan's sweetspot gate is out (Chris 15.11.2026), the coin in its place (Chris 16.11.2026): coin, tiger gate, start line gate, clock
ok((await p.locator('.tr-plan-row .tr-thumb > svg').count()) === 4, 'every drill of the plan has a small picture (Sascha 16.10.2026)');
await p.getByRole('button', { name: 'Einheit starten' }).click();
await p.waitForTimeout(2300);
ok(await p.locator('.tr-now').isVisible(), 'session runs');
ok((await p.locator('.tr-timer, .tr-timer-time').count()) === 0, 'no timer in the session (Sascha 16.10.2026)');
await shot('session');
for (let i = 0; i < 14; i++) await p.locator('.tr-result button').nth(1).click();
await p.getByRole('button', { name: 'Fertig – nächste Übung' }).click();
ok((await p.locator('.tr-now-name').innerText()).includes('Tiger-Woods-Tor'), 'next drill after done');
// the arrow without a result opens the result sheet – like the score sheet on a hole
await p.locator('.hole-bar-arrow').last().click();
ok(await p.getByRole('dialog', { name: 'Dein Ergebnis' }).isVisible(), 'drill bar: the arrow without a result opens the result sheet');
await p.getByRole('button', { name: 'Überspringen – nächste Übung' }).click();
ok((await p.locator('.map-hole-no').innerText()) === '3', 'result sheet: skip goes on to the next drill');
// pause through the overview
await p.locator('.hole-bar .map-score').click();
ok((await p.locator('.drawer-row').count()) === 4, 'overview lists the 4 drills');
await p.locator('.drawer-action').filter({ hasText: 'Pausieren' }).click();
await p.waitForTimeout(300);
ok(await p.locator('.list-item').filter({ has: p.locator('.paused-mark') }).first().isVisible(), 'paused session: a row with the pause mark (like a paused round)');
ok((await p.getByText(/^(Weiter|Continue) ›$/).count()) === 0, 'no text link to continue');
// leave to the start page: the module card says a session is paused
await p.locator('.module-switch').click();
ok(await p.getByText('Eine Einheit ist pausiert').isVisible(), 'start page shows the paused session');
await p.locator('.module-card').filter({ hasText: 'Training' }).click();
await p.waitForTimeout(400);
ok(await p.locator('.tr-now').isVisible(), 'opening Training again continues the session');
await back();
// on the last drill its arrow is called the same – the button of the sheet
await p.locator('button.btn-primary').filter({ hasText: /^Einheit beenden$/ }).click();
await p.getByRole('button', { name: 'Speichern & beenden' }).click();
await p.waitForTimeout(300);
ok((await p.locator('.tile-num').first().innerText()).startsWith('1/4'), 'result page: 1 of 4 drills done');
await shot('result');
await back();
await p.waitForTimeout(200);
ok(await eyebrow('Deine Übungen').isVisible(), 'progress shows the best results');
ok((await p.locator('.tr-goals').innerText()).includes('Ziele für Hcp 11–20'), 'progress: the goals of the player’s handicap band');
ok((await p.locator('.tr-thumb').count()) >= 1, 'progress: bests with the drill picture');
ok(await eyebrow('Letzte Ergebnisse').isVisible(), 'progress: the latest results by day');
const sessionsBlock = () => block('Einheiten');
ok((await sessionsBlock().locator('.list-item').count()) === 1, 'finished session in the list');
// delete with undo
await sessionsBlock().locator('.list-item').first().click();
{ const acts = (await p.locator('.sc-actions:visible .sc-action').allTextContents()).map((x) => x.trim()).join('|'); ok(acts === 'Wiederholen|Löschen' && (await p.locator('.sc-actions:visible .sc-action').last().getAttribute('class')).includes('danger'), `session page: one action bar, Löschen red and last (${acts})`); }
await p.getByRole('button', { name: 'Einheit löschen' }).click();
await p.waitForTimeout(200);
ok(await p.getByText('Einheit gelöscht').isVisible(), 'undo toast after deleting');
await p.getByRole('button', { name: 'Rückgängig' }).click();
await p.waitForTimeout(300);
await tab('Mein Training');
await tab('Verlauf');
ok((await sessionsBlock().locator('.list-item').count()) === 1, 'session restored by undo');
// the tiles as on Rounds/Games (Sascha 02.11.2026): a mark on each, one filter at a time, "deleted" always there
const tile = (label) => p.locator('.tile-row .tile').filter({ has: p.getByText(label, { exact: true }) });
ok((await p.locator('.tile-row .tile .tile-mark svg').count()) === 4, 'progress: four tiles, each with its mark');
ok(await tile('gelöscht').isDisabled(), 'progress: "deleted" is there with 0 and cannot be tapped');
await tile('Einheiten').click();
ok((await sessionsBlock().isVisible()) && !(await eyebrow('Deine Übungen').isVisible()), 'tile "sessions" shows only the sessions');
await tile('Ergebnisse').click();
ok(!(await sessionsBlock().isVisible()) && (await eyebrow('Deine Übungen').isVisible()), 'tile "results" shows only the results – one tile at a time');
await tile('Ergebnisse').click();
ok((await sessionsBlock().isVisible()) && (await eyebrow('Deine Übungen').isVisible()), 'second tap: everything again');
await sessionsBlock().locator('.list-item').first().click();
await p.getByRole('button', { name: 'Einheit löschen' }).click();
await p.waitForTimeout(200);
await tab('Mein Training');
await tab('Verlauf');
await tile('gelöscht').click();
ok((await p.locator('.bin-title', { hasText: 'Gelöschte Einheiten' }).isVisible()) && !(await eyebrow('Deine Übungen').isVisible()), 'tile "deleted" shows only the bin');
await p.locator('.bin-item').first().click();
await p.getByRole('button', { name: 'Wiederherstellen', exact: true }).click();
await p.waitForTimeout(200);
ok((await sessionsBlock().locator('.list-item').count()) === 1 && (await eyebrow('Deine Übungen').isVisible()), 'restored from the bin: the whole page again');

// favourites as a session needs two favourites: add the Tiger drill too
await tab('Wissen');
await p.locator('.tr-search input').fill('Tiger');
await p.locator('.tr-search input').press('Enter');
await p.locator('.tr-hits .list-item').filter({ hasText: 'Tiger' }).first().click();
await p.locator('.tr-fav').click();
// one usability (Sascha 03.11.2026): the TopBar keeps no tool but the pen, the drill's actions are one bar
{ const acts = (await p.locator('.sc-actions:visible .sc-action').allTextContents()).map((x) => x.trim()).join('|'); const tools = await p.locator('.topbar:visible .icon-btn').count(); ok(tools === 1 && acts === 'Favorit|Zur Einheit', `drill page: no tool in the TopBar but back, actions bar Favorit · Zur Einheit (${tools} · ${acts})`); }
await p.getByRole('button', { name: 'Zu meiner eigenen Einheit hinzufügen' }).click();
ok((await p.locator('.tr-own-list li').count()) === 1, 'drill page adds the drill to an own session');
await tab('Mein Training');
ok(await p.getByRole('button', { name: /Favoriten üben/ }).isVisible(), 'favourites can be practised as a session');

// own plan
await tab('Mein Training');
// something new: the round green "+" bottom right (tr7), the drills ticked (tr5)
ok((await p.getByRole('button', { name: /Eigene Einheit zusammenstellen/ }).count()) === 0, 'no text button "+ Eigene Einheit zusammenstellen"');
await p.locator('.fab-plus').click();
await p.locator('.tick-row').nth(0).click();
await p.locator('.tick-row').nth(3).click();
await p.getByRole('button', { name: 'Plan speichern' }).click();
await p.waitForTimeout(200);
ok((await block('Meine Pläne').locator('.list-item').count()) === 1, 'own plan saved');
await block('Meine Pläne').locator('.list-item').first().click();
await p.waitForTimeout(200);
{ const pens = await p.locator('.topbar:visible .edit-btn, .fab-pen').count(); const del = await p.locator('.sc-actions:visible .sc-action.danger').allTextContents(); del.forEach((x, k) => (del[k] = x.trim())); ok(pens === 1 && del.join() === 'Löschen', `own plan: the green pen to edit, Löschen in the bar (${pens} · ${del})`); }
// changed afterwards: saved by itself, no "Plan speichern" (Sascha 11.11.2026)
await p.locator('.fab-pen').click();
await p.waitForTimeout(200);
ok((await p.getByRole('button', { name: 'Plan speichern' }).count()) === 0 && !/gespeichert|Speichert|übernommen/i.test(await p.locator('.autosave-note').innerText().catch(() => '')), 'own plan changed: no "Plan speichern", no "gespeichert" line');
await p.fill('#tr-plan-name', 'Mein Plan B');
await back();
await p.waitForTimeout(200);
await back();
await p.waitForTimeout(200);
ok(/Mein Plan B/.test(await block('Meine Pläne').innerText()), 'own plan changed: the new name kept without a save button');

// shop: no tab of its own since 12.12.2026 – Wissen › Zubehör
await tab('Wissen');
await p.locator('.tr-shop-row').click();
await p.waitForTimeout(800);
ok((await p.locator('.topbar h1').innerText()) === 'Zubehör', 'Wissen › Zubehör opens the shop');
const products = await p.locator('.tr-product').count();
ok(products >= 40, `${products} products`);
await p.getByRole('button', { name: 'Preis', exact: true }).click();
const firstPrice = await p.locator('.tr-price').first().innerText();
ok(/≈ (8|9)/.test(firstPrice), `sorted by price: cheapest first (${firstPrice})`);
await p.locator('button.chip').filter({ hasText: 'Nach Thema' }).click();
await p.locator('.tr-product').nth(0).locator('.chip').click();
await shot('shop');
await p.locator('.tr-cart-btn').click();
ok((await p.locator('.tr-cart-line').count()) === 2, 'two products in the cart');
await p.getByRole('button', { name: 'Zur Kasse' }).click();
ok((await p.locator('#co-name').inputValue()) === 'Sascha Möscheit', 'checkout takes the name from the profile');
await p.getByRole('button', { name: 'Jetzt bestellen (simuliert)' }).click();
await p.waitForTimeout(300);
ok(await p.getByText('Bestellung aufgenommen – nur im Prototyp').isVisible(), 'order is only simulated');
await p.getByRole('button', { name: 'Zurück zum Shop' }).click();
ok((await p.locator('.tr-cart-btn .count-badge').count()) === 0, 'cart is empty after the order');
await p.waitForTimeout(1500);
const imgs = await p.locator('img.tr-gear-img').count();
ok(imgs >= 30, `${imgs} manufacturer pictures loaded`);

// Rounds functions named in a drill open with a tap (Sascha 16.10.2026)
await tab('Wissen');
await p.locator('.tr-search input').fill('Gapping');
await p.locator('.tr-search input').press('Enter');
await p.locator('.tr-hits .list-item').filter({ hasText: 'Übung' }).first().click();
await p.waitForTimeout(300);
await p.locator('.tr-rounds-links .list-item').filter({ hasText: 'Mein Bag' }).click();
await p.waitForTimeout(500);
ok((await p.locator('.topbar h1').innerText()).includes('Mein Bag'), 'drill: "In Rounds öffnen · Mein Bag" opens My bag');
await back();
await p.waitForTimeout(500);
ok((await p.locator('.topbar h1').innerText()).includes('Gapping'), 'back from My bag returns to the drill');
await back();
await back();

// review mode for the golf pro (Sascha 16.10.2026) – only on a device that opened the review link (17.11.2026)
await p.evaluate(() => localStorage.setItem('golfos.training.reviewer.v1', '1'));
await tab('Mein Training');
await tab('Wissen');
await p.locator('.tr-review-entry').click();
ok((await p.locator('.tr-reviewbar').count()) === 0, 'no review bars while the review mode is off');
await p.getByRole('button', { name: 'Prüfmodus einschalten' }).click();
await p.getByRole('button', { name: 'Nächste ungeprüfte Übung prüfen' }).click();
await p.waitForTimeout(300);
const firstReview = await p.locator('.topbar h1').innerText();
await p.locator('.tr-reviewbar').getByRole('button', { name: 'Ändern' }).click();
await p.locator('.tr-reviewbar textarea').fill('Abstände in Metern angeben');
await p.locator('.tr-reviewbar textarea').blur();
await p.getByRole('button', { name: 'Nächste ungeprüfte Übung', exact: true }).click();
await p.waitForTimeout(300);
ok((await p.locator('.topbar h1').innerText()) !== firstReview, 'review goes on to the next drill');
await p.locator('.tr-reviewbar').getByRole('button', { name: 'Streichen' }).click();
await back();
await back();
await p.waitForTimeout(300);
ok((await p.locator('.tile-num').first().innerText()).startsWith('2/'), 'review overview counts 2 marks');
ok((await p.locator('.tr-review-topics').last().innerText()).includes('Abstände in Metern angeben'), 'the change note is listed');
const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Als Datei speichern (.md)' }).click()]);
ok(/golfos-training-pruefung-.*\.md/.test(dl.suggestedFilename()), `review list saved as ${dl.suggestedFilename()}`);
await p.getByRole('button', { name: 'Prüfmodus ist an – ausschalten' }).click();
await back();

// the rules that belong to a topic: the rule book opens at the rule, back leads to Training again (18.10.2026)
await tab('Wissen');
// by its name – "Bunker" also stands in the line of other topics (Lob Shot: "über einen Bunker")
await p.locator('.tr-cat').filter({ has: p.locator('strong', { hasText: /^Bunker$/ }) }).first().click();
await view('Grundlagen');
const ruleRow = p.locator('.tr-rules .list-item').first();
ok((await ruleRow.innerText().catch(() => '')).includes('12.2'), 'topic › Grundlagen: „Die Regeln dazu“ names rule 12.2');
await ruleRow.scrollIntoViewIfNeeded();
await ruleRow.click();
await p.waitForTimeout(500);
ok((await p.locator('.rules-book .rule-section.hit').first().innerText().catch(() => '')).includes('Ball im Bunker spielen'), 'the rule book opens at 12.2, marked');
await p.locator('.rules-book .topbar .icon-btn').first().click();
await p.waitForTimeout(300);
ok((await p.locator('.rules-book').count()) === 0 && (await p.locator('.tr-rules').count()) === 1, 'back from the rule: Training again');
await back();

// English
await p.evaluate(() => localStorage.setItem('golfos.lang.v1', 'en'));
await p.reload();
await p.waitForTimeout(800);
await tab('Library');
ok(await p.getByRole('heading', { name: 'Library' }).isVisible(), 'English library');
await p.locator('.tr-cat').filter({ hasText: 'Uneven lies' }).click();
ok((await p.locator('.topbar h1').innerText()) === 'Uneven lies', 'English category');

console.log(errs.length ? `✗ page errors:\n${errs.join('\n')}` : '✓ no page errors');
await b.close();
process.exit(bad || errs.length ? 1 : 0);
