// The topics as shots (Sascha 15.11.2026): Training → Wissen → Chippen opens on "Schläge" – the lie chart first,
// then the shots; a shot has Ansprache · Bewegung · Worauf achten · Üben, every tab with a picture, the set-up with
// ball position, stance, weight and club; "Üben" has the drills; back from a drill returns to the same tab.
//   node qa/shots.mjs [url] [screenshot dir]
import { webkit, devices } from 'playwright';
import { mockNet } from './netmock.mjs';

const url = process.argv[2] ?? 'http://localhost:5173/';
const shots = process.argv[3];
const b = await webkit.launch();
const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'de-DE' });
await mockNet(ctx);
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => !/(localhost:\d+|api\.open-meteo\.com|owsproxy\.lgl-bw\.de)\/\S* due to access control/.test(e.message) && errs.push(e.message));
let bad = 0;
const ok = (cond, what) => {
  if (!cond) bad++;
  console.log(`${cond ? '✓' : '✗'} ${what}`);
};
const shot = async (n) => shots && p.screenshot({ path: `${shots}/shots-${n}.png`, fullPage: true });
const back = () => p.locator('.topbar .icon-btn').first().click();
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

await p.goto(url, { timeout: 120000 });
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
await p.locator('.module-card').filter({ hasText: 'Training' }).click();
// Training opens on "Mein Training" since 12.12.2026 – the topics are under "Wissen"
await p.locator('.tabbar button').filter({ hasText: 'Wissen' }).first().click({ timeout: 20000 });
await p.getByRole('heading', { name: 'Wissen' }).waitFor({ timeout: 20000 }).catch(() => {});
await p.locator('.tr-cat').filter({ hasText: 'Chippen' }).first().click();
await p.waitForTimeout(400);

// the topic opens on its shots
const parts = await viewNames();
ok((await viewNow()) === 'Schläge' && parts[0] === 'Schläge' && parts.includes('Übungen') && parts.includes('Grundlagen'), `Chippen opens on "Schläge": ${parts.join(' · ')}`);
const lie = p.locator('.tr-lie');
ok(await lie.isVisible(), 'the lie chart "Lage und Gras → Ballposition und Schläger" first');
ok((await lie.locator('.tr-lie-row').count()) === 5 && (await lie.locator('.tr-lie-row svg').count()) === 10, 'five lies, each with its lie and the stance from above');
ok(/Kahlstelle/.test(await lie.innerText()) && /PW oder Eisen 9/.test(await lie.innerText()), 'the bare patch: PW or 9-iron');
const list = p.locator('.tr-shots .list-item');
const names = await list.locator('.title').allInnerTexts();
ok(names.length === 7 && names[0] === 'Der Standard-Chip' && names.includes('Chip bergauf') && names.includes('Ball unter den Füßen') && names.includes('Tief im Gras'), `the shots: ${names.join(' · ')}`);
ok((await list.locator('.tr-thumb, svg').count()) >= 7, 'every shot in the list with its picture');
await shot('1-topic');

// a shot: the four tabs, every one with a picture
await list.filter({ hasText: 'Chip bergab' }).click();
await p.waitForTimeout(300);
ok((await p.locator('.topbar h1').innerText()) === 'Chip bergab', 'the shot page');
const tabs = await viewNames();
ok(tabs.join('|') === 'Ansprache|Bewegung|Worauf achten|Üben' && (await viewNow()) === 'Ansprache', `the tabs: ${tabs.join(' · ')}`);
const rows = await p.locator('.tr-shot-rows dt').allInnerTexts();
ok(['Ballposition', 'Stand', 'Gewicht', 'Schläger'].every((x) => rows.includes(x)), `set-up rows: ${rows.join(' · ')}`);
ok(/Hinter der Mitte/.test(await p.locator('.tr-shot-rows').innerText()) && /Mehr Loft/.test(await p.locator('.tr-shot-rows').innerText()), 'downhill: ball back, more loft');
ok((await p.locator('main .tr-sketch svg').count()) >= 1, 'Ansprache with a picture');
await shot('2-setup');
for (const t of ['Bewegung', 'Worauf achten']) {
  await view(t);
  ok((await p.locator('main .tr-sketch svg').count()) >= 1 && (await p.locator('main .tr-section').count()) >= 1, `${t}: picture and text`);
  await shot(`3-${t === 'Bewegung' ? 'move' : 'watch'}`);
}
await view('Üben');
const drills = p.locator('.tr-drill-row');
ok((await drills.count()) >= 2, 'Üben: the drills for it');
ok(await p.getByRole('button', { name: 'Diese Übungen jetzt üben' }).isVisible(), 'Üben: start them as a session');
await shot('4-practise');
await drills.first().locator('.list-item').click();
await p.waitForTimeout(300);
await back();
await p.waitForTimeout(300);
ok((await viewNow()) === 'Üben', 'back from a drill: the same tab of the shot');

// the standard chip shows the set-up picture and the moving stroke with its phase pictures (no 3D since 17.11.2026)
await back();
await p.waitForTimeout(300);
await p.locator('.tr-shots .list-item').filter({ hasText: 'Der Standard-Chip' }).click();
await p.waitForTimeout(300);
ok((await p.locator('main .tr-sketch svg').count()) >= 1, 'standard chip: the set-up picture');
await view('Bewegung');
// since 22.11.2026 the stroke as the photo series C1–C4 (qa/chipfotos.mjs checks it in detail)
ok((await p.locator('.tr-seq').count()) === 1 && (await p.locator('.tr-seq img').count()) >= 1, 'standard chip: the stroke as photos C1–C4');
await view('Üben');
// Sascha 15.11.2026: "Die Videos können wir vorerst aus allen Übungen entfernen" – no videos at the drills and shots
ok((await p.locator('.tr-video-thumb img, .tr-video').count()) === 0, 'standard chip: no videos in Üben for now (Sascha 15.11.2026)');
await p.locator('.tr-drill-row .list-item').first().click();
await p.waitForTimeout(300);
ok(!(await viewNames()).includes('Videos'), 'a drill has no Videos tab for now');
await back();
await p.waitForTimeout(300);
await back();
await p.waitForTimeout(300);

// the basics keep only what is not a shot
await view('Grundlagen');
const secs = (await p.locator('.tr-coll-head').allInnerTexts()).filter((x) => !/Quellen/.test(x));
ok(secs.length === 1 && /So übst du/.test(secs[0]), `basics: only "So übst du" left (${secs.join(' · ')})`);
// Sascha 16.11.2026 "Ja, alle Videos raus": no video in the basics either, and no topic tab "Videos"
const sec = p.locator('.tr-coll').filter({ hasText: 'So übst du' }).first();
if (!(await sec.locator('.tr-coll-body').count())) await sec.locator('.tr-coll-head').click();
ok((await p.locator('iframe, .tr-video-cover, .tr-video-thumb').count()) === 0, 'basics: no video (Sascha 16.11.2026)');
ok(!(await viewNames()).includes('Videos'), 'the topic has no tab "Videos" (Sascha 16.11.2026)');
// a topic without shots still opens on its drills
await back();
await p.waitForTimeout(300);
await p.locator('.tr-cat').filter({ has: p.locator('strong', { hasText: /^Grün lesen$/ }) }).first().click();
await p.waitForTimeout(300);
ok((await viewNow()).startsWith('Übungen'), 'Grün lesen (no shots) still opens on the drills');
await back();
await p.waitForTimeout(300);

// every topic Sascha named: every shot, every tab with its picture (and the pictures for a contact sheet)
const TOPICS = [
  ['Pitchen', 4],
  ['Lob Shot', 2],
  ['Spinkontrolle', 2], // the low spinner is out (Chris 15.11.2026)
  ['Bunker', 6],
  ['Hanglagen', 4],
  ['Schwierige Lagen', 5],
  ['Hoch & flach', 3], // + the stinger (Sascha 12.12.2026)
  ['Low Point', 4],
  ['Putten', 6],
  ['Eisen', 3],
  ['Fairwayhölzer', 3],
  ['Driver', 3],
];
let pics = 0;
for (const [topic, n] of TOPICS) {
  await p.locator('.tr-cat').filter({ has: p.locator('strong', { hasText: new RegExp(`^${topic.replace('&', '\\&')}`) }) }).first().click();
  await p.waitForTimeout(300);
  const count = await p.locator('.tr-shots .list-item').count();
  ok((await viewNow()) === 'Schläge' && count === n, `${topic}: opens on ${n} shots (${count})`);
  const topicParts = await viewNames();
  for (let i = 0; i < count; i++) {
    await p.locator('.tr-shots .list-item').nth(i).click();
    await p.waitForTimeout(250);
    const name = await p.locator('.topbar h1').innerText();
    if (i === 0) {
      // the topic row under a shot names what the topic really holds (night run 15./16.11.2026)
      const holds = await p.locator('.tr-topic-row .muted').innerText();
      ok(/Übungen/.test(holds) && /Grundlagen/.test(holds) === topicParts.includes('Grundlagen') && /Videos/.test(holds) === topicParts.includes('Videos') && /Fehler/.test(holds) === topicParts.includes('Fehler'), `${topic}: the topic row "${holds}" fits its parts (${topicParts.join(' · ')})`);
    }
    for (const tab of ['Ansprache', 'Bewegung', 'Worauf achten']) {
      if (tab !== 'Ansprache') await view(tab);
      const fig = p.locator('main figure.tr-sketch').first();
      const has = (await fig.count()) > 0 && (await fig.locator('svg').count()) > 0;
      ok(has, `${topic} › ${name} › ${tab}: a picture`);
      if (has && shots) {
        pics++;
        await fig.screenshot({ path: `${shots}/pic-${String(pics).padStart(3, '0')}.png` });
      }
    }
    await view('Üben');
    ok((await p.locator('.tr-drill-row').count()) >= 1, `${topic} › ${name} › Üben: drills`);
    await view('Ansprache');
    await back();
    await p.waitForTimeout(250);
  }
  await back();
  await p.waitForTimeout(250);
}

// linked (night run 15./16.11.2026): the search finds shots, a fault and a drill lead to their shot
await p.locator('.tr-search input').fill('Spiegelei');
await p.locator('.tr-search input').press('Enter');
await p.waitForTimeout(400);
// one ranked list since 12.12.2026: the guide (Anleitung) first
const found = p.locator('.tr-hits .list-item').first();
ok((await found.count()) === 1 && /Anleitung/i.test(await found.innerText()) && /Eingebohrter Ball/.test(await found.innerText()), 'search "Spiegelei": the shot first, as a guide');
await found.click();
await p.waitForTimeout(300);
ok((await p.locator('.topbar h1').innerText()) === 'Eingebohrter Ball (Spiegelei)', 'it opens the shot');
await back();
await back();
await p.waitForTimeout(300);
await p.locator('.tr-cat').filter({ has: p.locator('strong', { hasText: /^Chippen$/ }) }).first().click();
await p.waitForTimeout(300);
await view('Fehler');
await p.locator('.list .list-item').filter({ hasText: 'Fetter Chip' }).first().click();
await p.waitForTimeout(300);
const faultShot = p.locator('.tr-shot-links');
ok((await faultShot.count()) === 1 && /Der Schlag dazu/i.test(await faultShot.innerText()) && /Der Standard-Chip/.test(await faultShot.innerText()), 'the fault "Fetter Chip" leads to the standard chip');
await back();
await p.waitForTimeout(300);
await view('Übungen');
await p.locator('.tr-drill-row .list-item').filter({ hasText: 'Landering' }).first().click();
await p.waitForTimeout(300);
ok(/Gehört zum Schlag/i.test(await p.locator('.tr-shot-links').innerText().catch(() => '')) && /Der Standard-Chip/.test(await p.locator('.tr-shot-links').innerText().catch(() => '')), 'the drill names its shot');
await back();
await back();
await p.waitForTimeout(300);

ok(errs.length === 0, `no page errors ${errs.join(' | ')}`);
await b.close();
console.log(bad ? `${bad} check(s) failed` : 'all checks passed');
process.exit(bad ? 1 : 0);
