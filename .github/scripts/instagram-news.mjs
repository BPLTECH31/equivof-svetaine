// Nauji @equivof_ Instagram įrašai -> content/news.json (naujienos svetainėje).
// Įrašus duoda Behold.so JSON srautas, jo adresas yra .github/instagram.json lauke "feed".
// Įrašas importuojamas vieną kartą: ištrynus ar pakeitus naujieną redaktoriuje, ji negrįš.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const STATE = '.github/instagram.json', NEWS = 'content/news.json', DIR = 'img/uploads';
const GB = '\u{1F1EC}\u{1F1E7}', US = '\u{1F1FA}\u{1F1F8}', LT = '\u{1F1F1}\u{1F1F9}';

export const clean = s => {
  const lines = String(s || '')
    .replace(/[\u2012-\u2015]/g, '-')
    .replace(/[\u{1F1E6}-\u{1F1FF}\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u200D\uFE0F\u20E3]/gu, ' ')
    .split(/\r?\n/)
    .map(l => l.replace(/(^|\s)#[\p{L}\p{N}_]+/gu, ' ').replace(/^\s*[•·*-]\s+/, '').replace(/\s+/g, ' ').trim())
    .filter(l => /[\p{L}\p{N}]/u.test(l));
  return lines;
};

const cut = (s, max) => {
  if (s.length <= max) return s;
  const part = s.slice(0, max);
  return part.slice(0, Math.max(part.lastIndexOf(' '), max / 2)).replace(/[\s,.;:!?-]+$/, '') + '...';
};

export const toCard = raw => {
  const lines = clean(raw);
  if (!lines.length) return null;
  const first = lines[0].match(/^.{8,}?[.!?](?=\s|$)/)?.[0] ?? lines[0];
  const whole = first.length <= 80;
  const rest = whole ? [lines[0].slice(first.length).trim(), ...lines.slice(1)] : lines;
  const text = rest.filter(Boolean).map(l => /[\p{L}\p{N}]$/u.test(l) ? l + '.' : l).join(' ');
  return { title: whole ? first.replace(/\.$/, '') : cut(first, 70), text: cut(text, 280) };
};

// Dvikalbiuose įrašuose angliška dalis prasideda vėliava 🇬🇧, lietuviška 🇱🇹 (arba yra be vėliavos).
export const split = caption => {
  const marks = [...caption.matchAll(new RegExp(`${GB}|${US}|${LT}`, 'gu'))];
  const enAt = marks.find(m => m[0] !== LT);
  if (!enAt) return { lt: caption, en: '' };
  const ltAfter = marks.find(m => m[0] === LT && m.index > enAt.index);
  const en = caption.slice(enAt.index, ltAfter?.index);
  const lt = ltAfter ? caption.slice(ltAfter.index) : caption.slice(0, enAt.index);
  return clean(lt).length && clean(en).length ? { lt, en } : { lt: caption, en: '' };
};

export const toNews = (post, image) => {
  const { lt, en } = split(post.caption || '');
  const a = toCard(lt) || { title: 'Naujas įrašas Instagram', text: '' };
  const b = (en && toCard(en)) || { title: a.title === 'Naujas įrašas Instagram' ? 'New Instagram post' : '', text: '' };
  return {
    date: new Date(post.timestamp).toLocaleDateString('sv-SE', { timeZone: 'Europe/Vilnius' }),
    image,
    title: { lt: a.title, en: b.title },
    text: { lt: a.text, en: b.text },
    link: post.permalink,
    linkText: { lt: 'Instagram', en: 'Instagram' }
  };
};

const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const saveImage = async post => {
  const s = post.sizes || {};
  const url = s.large?.mediaUrl || s.full?.mediaUrl || s.medium?.mediaUrl || post.thumbnailUrl
    || (post.mediaType !== 'VIDEO' && post.mediaUrl);
  if (!url || !/^https:/.test(url)) return '';
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const ext = EXT[(r.headers.get('content-type') || '').split(';')[0]];
  if (!r.ok || !ext) throw new Error(`nuotrauka neatsisiuntė (${r.status})`);
  const file = `${DIR}/instagram-${String(post.id).replace(/\W/g, '')}.${ext}`;
  await mkdir(DIR, { recursive: true });
  await writeFile(file, Buffer.from(await r.arrayBuffer()));
  return file;
};

export const run = async (now = new Date()) => {
  const state = JSON.parse(await readFile(STATE, 'utf8'));
  if (!state.feed) return console.log('Instagram dar neprijungtas: .github/instagram.json laukas "feed" tuščias.');
  // Kiekvienas atnaujinimas kainuoja Netlify kreditų, todėl importuojama ne dažniau kaip kas kelias dienas.
  if (state.lastImport && now - new Date(state.lastImport) < state.minDaysBetweenImports * 864e5 - 36e5)
    return console.log('Neseniai importuota, laukiama kitos dienos.');

  const r = await fetch(state.feed, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`Behold srautas neatsako: ${r.status}`);
  const { posts } = await r.json();
  if (!Array.isArray(posts)) throw new Error('Behold sraute nėra lauko posts');

  const fresh = posts.filter(p => p.id && !state.seen.includes(String(p.id))
    && /^https:\/\/www\.instagram\.com\//.test(p.permalink || '')
    && new Date(p.timestamp) >= new Date(state.since));
  const news = JSON.parse(await readFile(NEWS, 'utf8'));
  let added = 0, failed = 0;
  for (const p of fresh) {
    try {
      news.items.push(toNews(p, await saveImage(p)));
      state.seen.push(String(p.id));
      added++;
    } catch (e) { failed++; console.error(`${p.permalink}: ${e.message}`); }
  }
  if (added) {
    news.items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    state.lastImport = now.toISOString();
    await writeFile(NEWS, JSON.stringify(news, null, 2) + '\n');
    await writeFile(STATE, JSON.stringify(state, null, 2) + '\n');
  }
  console.log(`Nauji įrašai: ${added}, nepavyko: ${failed}`);
  if (failed && !added) process.exitCode = 1;
};

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await run();
