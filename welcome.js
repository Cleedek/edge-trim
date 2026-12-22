// Edge Trim: the welcome page. A short hands-on guide on real sample photos, with the real trim
// (lib/trim.js) and shadow (lib/shadow.js). Each step opens the next; any can be skipped.
// It also asks for access to other sites (step 4), which right-clicking often needs.

const $ = (id) => document.getElementById(id);
const t = TrimI18n.t;
const ALL_SITES = { origins: ['<all_urls>'] };
const PHOTOS = { sushi: 'onboarding/sushi.webp', salmon: 'onboarding/salmon.webp', steak: 'onboarding/steak.webp' };
const done = new Set();

init();

async function init() {
  await TrimI18n.load();
  TrimI18n.translatePage(document.body);
  document.title = t('Welcome to Edge Trim');
  $('shadowNote').textContent = t('In the popup, click {label} under your trimmed pictures.', { label: t('Add shadow') });

  const photos = {};
  await Promise.all(Object.entries(PHOTOS).map(async ([name, src]) => {
    photos[name] = new File([await (await fetch(src)).blob()], src.split('/').pop(), { type: 'image/webp' });
  }));
  const first = await createImageBitmap(photos.sushi);
  $('sampleSize').textContent = `${first.width} × ${first.height}`;
  first.close();

  document.querySelectorAll('[data-skip]').forEach((b) => b.addEventListener('click', () => finish(+b.dataset.skip, { skipped: true })));
  $('skipAll').addEventListener('click', closeTab);
  $('finish').addEventListener('click', askFound);
  setupFound({ ext: 'edge-trim', i18n: TrimI18n, close: closeTab });

  setupTrim(photos);
  setupShadow();
  setupMany(photos);
  setupRightClick(photos);
  await setupAccess();
  setupPin();

  // Opened by a right-click that needed access: straight to that step.
  if (location.hash === '#access') {
    for (const n of [1, 2, 3]) finish(n, { skipped: true, quiet: true });
    $('accessBox').classList.add('ask');
    $('s4').scrollIntoView({ block: 'center' });
  }
}

// Marks a step done and opens the next one. A step really tried also retires its tip in the popup.
async function finish(n, { skipped = false, quiet = false } = {}) {
  if (done.has(n)) return;
  done.add(n);
  $('s' + n).classList.add('done');
  const next = $('s' + (n + 1));
  if (next) {
    next.classList.remove('locked');
    if (!quiet) setTimeout(() => { next.scrollIntoView({ behavior: 'smooth', block: 'center' }); next.classList.add('flash'); }, n === 1 && !skipped ? 1600 : 400);
  }
  if (n === 4) pinCheck();
  const tip = !skipped && { 2: 'shadow', 3: 'multi', 4: 'rightclick' }[n];
  if (tip) {
    const { tipsSeen = [] } = await chrome.storage.local.get('tipsSeen');
    if (!tipsSeen.includes(tip)) chrome.storage.local.set({ tipsSeen: [...tipsSeen, tip] });
  }
}

// Chrome lets a page close only a tab a script opened, so the tab is closed by its id.
async function closeTab() {
  const tab = await chrome.tabs.getCurrent();
  if (tab) chrome.tabs.remove(tab.id); else window.close();
}

// "Done" leads to one last, optional question (lib/found.js) in place of the guide. The guide can be opened
// again from the popup or by a right-click that needs access, so it's asked only the first time.
async function askFound() {
  const { foundAsked } = await chrome.storage.local.get('foundAsked');
  if (foundAsked || location.hash === '#access') return closeTab();
  chrome.storage.local.set({ foundAsked: true });
  document.querySelectorAll('.step, .lead, .privacy, #skipAll').forEach((e) => { e.hidden = true; });
  $('headTitle').textContent = t("You're all set");
  $('stepFound').hidden = false;
  scrollTo(0, 0);
}

// A zone that takes the sample being dragged (or clicked), or the person's own pictures.
function dropZone(zone, tag, onSample, onFiles) {
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('over');
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (files.length) onFiles(files);
    else if (e.dataTransfer.getData('text/plain') === tag) onSample();
  });
  zone.addEventListener('click', onSample);
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSample(); } });
}
function draggable(el, tag) {
  el.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', tag); e.dataTransfer.effectAllowed = 'copy'; });
}
// A drop that misses a zone shouldn't open the picture in place of the page.
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());

async function trim(file) {
  let res;
  try { res = await EdgeTrim.trimBlob(file, 'exact'); } catch (e) { res = { status: 'unsupported' }; }
  return res;
}
const sizeText = ({ before, box }) => `${before.w} × ${before.h} → ${box.w} × ${box.h}`;

// ---------- 1. trim: the frame closes in on the picture ----------

let cut = null; // the trimmed sushi (or the person's own picture), for the shadow step

function setupTrim(photos) {
  draggable($('sample'), 'edge-trim-sample');
  $('sample').addEventListener('click', () => trimOne(photos.sushi));
  dropZone($('drop1'), 'edge-trim-sample', () => trimOne(photos.sushi), (files) => trimOne(files[0]));
}

async function trimOne(file) {
  if ($('play1').classList.contains('busy')) return;
  $('play1').classList.add('busy');
  $('sample').classList.add('used');
  const res = await trim(file);
  const shown = await createImageBitmap(file).catch(() => null);
  $('play1').classList.add('trimmed');
  const stats = $('stats');
  stats.classList.remove('show');
  if (!shown || res.status === 'unsupported' || res.status === 'empty') {
    $('stage').hidden = true;
    stats.innerHTML = '<b></b>';
    stats.firstChild.textContent = t(res.status === 'empty' ? 'The picture is fully transparent, there’s nothing to keep.' : 'This file type can’t be trimmed.');
    requestAnimationFrame(() => stats.classList.add('show'));
    $('play1').classList.remove('busy', 'trimmed');
    return;
  }
  $('stage').hidden = false;
  const { width: w, height: h } = shown;
  const s = Math.min(360 / w, 300 / h, 1);
  const img = $('stageImg');
  if (img.src) URL.revokeObjectURL(img.src);
  img.src = URL.createObjectURL(file);
  img.width = Math.round(w * s);
  img.height = Math.round(h * s);
  const frame = $('frame');
  const place = (b) => Object.assign(frame.style, { left: b.x * s + 'px', top: b.y * s + 'px', width: b.w * s + 'px', height: b.h * s + 'px' });
  frame.classList.remove('cut');
  place({ x: 0, y: 0, w, h });
  stats.replaceChildren(el('b', ''), el('span', 'gone'));
  if (res.status === 'trimmed') {
    stats.firstChild.textContent = sizeText(res);
    const gone = w * h - res.box.w * res.box.h;
    stats.lastChild.textContent = t('Empty pixels gone: {count}', { count: gone.toLocaleString(TrimI18n.lang) });
    cut = await createImageBitmap(res.blob);
    shown.close();
  } else {
    stats.firstChild.textContent = t('This picture has no empty border to trim.');
    stats.lastChild.className = 'muted';
    stats.lastChild.textContent = t('Try another one, or the sample on the left.');
    cut = shown;
  }
  // Two frames, so the full size is drawn before the frame starts moving.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (res.box) place(res.box);
    frame.classList.add('cut');
    stats.classList.add('show');
  }));
  $('play1').classList.remove('busy');
  drawShadow();
  finish(1);
}

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

// ---------- 2. shadow: the popup's looks, on a smaller copy so the slider stays quick ----------

let look = 'hard';

function setupShadow() {
  document.querySelectorAll('[data-look]').forEach((b) => b.addEventListener('click', () => {
    look = b.dataset.look;
    drawShadow();
    finish(2);
  }));
  // One try is enough to open the next step: a look or the slider.
  $('intensity').addEventListener('input', drawShadow);
  $('intensity').addEventListener('change', () => finish(2));
  drawShadow();
}

function drawShadow() {
  document.querySelectorAll('[data-look]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.look === look)));
  $('intensity').disabled = look === 'none';
  $('intensityOut').textContent = $('intensity').value + ' %';
  // The track is coloured up to the middle of the thumb (14 px wide), whatever the slider's range.
  const r = $('intensity'), p = (r.value - r.min) / (r.max - r.min);
  r.style.setProperty('--fill', `calc(7px + (100% - 14px) * ${p})`);
  if (!cut) return;
  const k = Math.min(1, 420 / Math.max(cut.width, cut.height));
  const small = new OffscreenCanvas(Math.max(1, Math.round(cut.width * k)), Math.max(1, Math.round(cut.height * k)));
  small.getContext('2d').drawImage(cut, 0, 0, small.width, small.height);
  const out = look === 'none' ? small
    : EdgeShadow.render(small, { ...EdgeShadow.PRESETS[look], intensity: +$('intensity').value, color: '#000000' }, { trim: true }).canvas;
  const c = $('shadowCanvas');
  c.width = out.width;
  c.height = out.height;
  c.getContext('2d').drawImage(out, 0, 0);
}

// ---------- 3. several at once ----------

const many = [];

function setupMany(photos) {
  const pile = () => [photos.sushi, photos.salmon, photos.steak];
  draggable($('stack'), 'edge-trim-pile');
  // Chrome would show the whole button box while dragging; a copy of just the three pictures,
  // kept out of sight, is shown under the pointer instead.
  const ghost = document.createElement('div');
  ghost.className = 'stack stack-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  $('stack').querySelectorAll('.card').forEach((c) => ghost.append(c.cloneNode(true)));
  document.body.append(ghost);
  $('stack').addEventListener('dragstart', (e) => {
    const box = $('stack').getBoundingClientRect();
    e.dataTransfer.setDragImage(ghost, e.clientX - box.left, e.clientY - box.top);
  });
  $('stack').addEventListener('click', () => trimMany(pile()));
  dropZone($('drop3'), 'edge-trim-pile', () => trimMany(pile()), trimMany);
  $('downloadAll').addEventListener('click', async () => {
    for (const m of many) await save(m.blob, m.name).catch(() => {});
  });
}

async function trimMany(files) {
  $('drop3').parentElement.classList.add('trimmed');
  for (const m of many.splice(0)) URL.revokeObjectURL(m.url);
  const list = $('list3');
  list.replaceChildren();
  // The rows go in the order the pictures came, each filled in when its trim is done.
  await Promise.all(files.map(async (file, i) => {
    const li = el('li', 'result fresh');
    li.style.animationDelay = i * 140 + 'ms';
    const thumb = el('span', 'thumb check'), info = el('div', 'result-info');
    const name = el('span', 'result-name'), size = el('span', 'result-size');
    name.textContent = file.name || t('Pasted picture');
    info.append(name, size);
    li.append(thumb, info);
    list.append(li);
    const res = await trim(file);
    if (res.status === 'trimmed') {
      const m = { blob: res.blob, name: EdgeTrim.outputName(file.name), url: URL.createObjectURL(res.blob) };
      many[i] = m;
      const img = el('img');
      img.src = m.url;
      img.alt = '';
      thumb.append(img);
      size.textContent = sizeText(res);
    } else {
      size.textContent = t(res.status === 'tight' ? 'Already tight, nothing to trim.' : res.status === 'empty' ? 'The picture is fully transparent, there’s nothing to keep.' : 'This file type can’t be trimmed.');
    }
  }));
  for (let i = many.length - 1; i >= 0; i--) if (!many[i]) many.splice(i, 1);
  $('count3').textContent = t('{n} trimmed', { n: many.length });
  $('downloadAll').hidden = many.length < 2;
  finish(3);
}

function save(blob, filename) {
  const url = URL.createObjectURL(blob);
  return chrome.downloads.download({ url, filename, conflictAction: 'uniquify' })
    .finally(() => setTimeout(() => URL.revokeObjectURL(url), 60000));
}

// ---------- 4. right-click on a pretend web page ----------

function setupRightClick(photos) {
  const menu = $('menu');
  const close = () => { menu.hidden = true; };
  $('webImg').addEventListener('contextmenu', (e) => {
    e.preventDefault();
    menu.hidden = false;
    // Kept inside the window, like Chrome's own menu.
    const r = menu.getBoundingClientRect();
    menu.style.left = Math.min(e.clientX, innerWidth - r.width - 8) + 'px';
    menu.style.top = Math.min(e.clientY, innerHeight - r.height - 8) + 'px';
    menu.querySelector('.ext').focus();
  });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  addEventListener('scroll', close, { passive: true });

  menu.querySelectorAll('.ext').forEach((b) => b.addEventListener('click', async () => {
    close();
    const toast = $('rcToast');
    toast.classList.remove('error');
    try {
      // A promise keeps the click's permission to copy while the picture is still being trimmed.
      const png = trim(photos.sushi).then((r) => r.blob);
      if (b.dataset.act === 'copy') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
        toast.textContent = t('Done: the trimmed picture is on the clipboard. Paste it into Figma or Canva, for example.');
      } else {
        await save(await png, 'sushi.png');
        toast.textContent = t('Done: the trimmed picture is in your Downloads.');
      }
    } catch (e) {
      toast.classList.add('error');
      toast.textContent = t(b.dataset.act === 'copy' ? 'Copy failed' : 'Download failed');
    }
    $('rcHint').hidden = true;
    toast.hidden = false;
    finish(4);
  }));
}

// ---------- 4. access to other sites, and trimming downloads ----------

async function setupAccess() {
  const show = (state) => {
    $('accessAsk').hidden = !!state;
    $('accessYes').hidden = state !== 'allowed';
    $('accessNo').hidden = state !== 'declined';
    if (state) $('accessBox').classList.remove('ask');
  };
  const [has, stored] = await Promise.all([chrome.permissions.contains(ALL_SITES), chrome.storage.local.get({ autoTrim: false, accessAnswer: null })]);
  show(has ? 'allowed' : stored.accessAnswer === 'declined' ? 'declined' : null);

  async function ask() {
    const given = await chrome.permissions.request(ALL_SITES).catch(() => false);
    chrome.storage.local.set({ accessAnswer: given ? 'allowed' : 'declined' });
    show(given ? 'allowed' : 'declined');
    return given;
  }
  $('allowAccess').addEventListener('click', ask);
  $('denyAccess').addEventListener('click', () => { chrome.storage.local.set({ accessAnswer: 'declined' }); show('declined'); });

  // The same setting as in the popup. It needs access to all sites, asked for when it's turned on.
  $('autoTrim').checked = stored.autoTrim && has;
  $('autoTrim').addEventListener('change', async () => {
    const on = $('autoTrim').checked && ((await chrome.permissions.contains(ALL_SITES)) || await ask());
    $('autoTrim').checked = on;
    chrome.storage.local.set({ autoTrim: on });
    if (on) finish(4);
  });
}

// ---------- pin ----------

let pinTimer = 0;

function setupPin() {
  addEventListener('focus', pinCheck);
  document.addEventListener('visibilitychange', pinCheck);
}

// Chrome tells whether the icon is on the toolbar; while the last step is open, it's checked now and then.
async function pinCheck() {
  if (!chrome.action?.getUserSettings) return;
  const { isOnToolbar } = await chrome.action.getUserSettings();
  $('pinnedIcon').hidden = !isOnToolbar;
  $('pinSay').hidden = isOnToolbar;
  $('pinnedSay').hidden = !isOnToolbar;
  $('s5').classList.toggle('is-pinned', isOnToolbar);
  clearTimeout(pinTimer);
  if (!isOnToolbar && done.has(4)) pinTimer = setTimeout(pinCheck, 1500);
}
