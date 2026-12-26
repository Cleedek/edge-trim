// Edge Trim: the popup. Trims dropped, chosen or pasted pictures and holds the settings.

const $ = (id) => document.getElementById(id);
const t = TrimI18n.t;
let faint = 'exact'; // a level, or a number: everything under that opacity in %
let ignoreSpots = false;
let padding = EdgeTrim.NO_PADDING;
let cutout = false; // Remove background (lib/cutout.js, loaded only when it's on)
let cutoutReady = null; // while it's on: settled once it's known whether this computer can do it
// One entry per picture: the original file stays, so a new setting can trim it again.
const items = [];
// The large preview: "result", "compare" or "shadow". It always opens on Result; the look of the shadow is remembered.
let view = 'result';
let showPicture; // Result and Compare (lib/compare.js)
// on: the Shadow view, where the shadow is also in the files that are copied and saved.
// guess: no look chosen yet, so the first one comes from the first picture. saved: My shadows.
// shown: the picture in the large preview picked with its arrows or in the list (the first one otherwise).
const shadow = { on: false, look: null, guess: false, bg: 'white', saved: [], shown: null };

init();

async function init() {
  // The same page also opens in a tab, for bigger batches.
  if (await chrome.tabs.getCurrent()) document.documentElement.classList.add('page');
  await TrimI18n.load();
  TrimI18n.translatePage(document.body);
  const stored = await chrome.storage.local.get({ faint: 'exact', ignoreSpots, padding, autoTrim: false, shadowLook: null, shadowBg: 'white', shadowSaved: [], cutout: false });
  faint = stored.faint;
  ignoreSpots = stored.ignoreSpots;
  padding = stored.padding;
  // Read by the background worker, which trims finished downloads.
  // It needs access to all sites, asked for when it's turned on.
  const ALL_SITES = { origins: ['<all_urls>'] };
  const access = await chrome.permissions.contains(ALL_SITES);
  $('autoTrim').checked = stored.autoTrim && access;
  $('autoTrim').addEventListener('change', async () => {
    const on = $('autoTrim').checked && await askAccess();
    $('autoTrim').checked = on;
    chrome.storage.local.set({ autoTrim: on });
  });
  // Without access, a row offers it (right-click trimming then works for pictures stored elsewhere).
  // The welcome page explains it at length (its step 4); here the setting's hint is enough.
  async function askAccess() {
    const given = await chrome.permissions.request(ALL_SITES).catch(() => false);
    if (given) chrome.storage.local.set({ accessAnswer: 'allowed' });
    $('accessRow').hidden = given;
    return given;
  }
  $('allowAccess').addEventListener('click', askAccess);
  $('accessRow').hidden = access;

  setupFine();
  setupPadding();

  // Asking for the graphics chip can take a second, and pictures dropped meanwhile must not be lost: the popup
  // takes them at once, and only with Remove background on do they wait for it (trimItem).
  const ready = setupCutout({ i18n: TrimI18n, onChange: (on) => {
    cutout = on;
    for (const item of items) trimItem(item);
  } }).catch(() => {});
  if (stored.cutout) cutoutReady = ready;

  $('files').addEventListener('change', () => { addFiles($('files').files); $('files').value = ''; });
  setupPicking();
  const drop = $('drop');
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); addFiles(e.dataTransfer.files); });
  // A drop that misses the zone shouldn't open the picture in place of the popup.
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => e.preventDefault());
  document.addEventListener('paste', (e) => addFiles(e.clipboardData.files));

  $('clear').addEventListener('click', () => {
    for (const item of items.splice(0)) { revoke(item); forget(item); }
    $('results').replaceChildren();
    $('tip').hidden = true;
    setView('result');
  });
  // One after another: with a shadow, each file is first made at full size.
  $('downloadAll').addEventListener('click', async () => { for (const item of items) if (hasOutput(item)) await download(item); });
  $('openTab').addEventListener('click', () => chrome.tabs.create({ url: 'popup.html' }));
  $('guideOpen').addEventListener('click', () => chrome.tabs.create({ url: 'welcome.html' }));

  setupPreview();
  setupShadow(stored);
  if (location.hash === '#shadow') $('modeShadow').click(); // from setupPicking
  setupTips();
  setupSupport();
  setupFeedback({ ext: 'edge-trim', name: 'Edge Trim', i18n: TrimI18n });
  setupPrefsView(['uiLang', 'appearance']);
  setupWhatsNew({ slug: 'edge-trim', i18n: TrimI18n }).then((news) => setupAsk(news)).catch(() => {});
  setupUiLang();
  setupAppearance();
}

// ---------- choosing pictures ----------

// Some browsers (Cra) close the popup as soon as the dialog for choosing files opens, and the chosen
// pictures are lost with it. So the dialog opens in the popup only in browsers known to keep it open;
// elsewhere a click opens the page in a tab, to choose there. Should a known one close the popup too,
// the background worker notices (its "picking" port), opens the tab and remembers it for next time.
const KEEPS_POPUP = ['Google Chrome', 'Microsoft Edge', 'Brave', 'Opera', 'Vivaldi'];
async function setupPicking() {
  if (await chrome.tabs.getCurrent()) return; // a tab stays open
  const known = navigator.userAgentData?.brands.some((b) => KEEPS_POPUP.includes(b.brand));
  const { pickInTab } = await chrome.storage.local.get({ pickInTab: !known });
  let port = null;
  const over = () => { port?.postMessage('over'); port = null; };
  $('files').addEventListener('click', (e) => {
    const url = shadow.on ? 'popup.html#shadow' : 'popup.html';
    if (pickInTab) {
      e.preventDefault();
      chrome.tabs.create({ url });
      return;
    }
    over();
    port = chrome.runtime.connect({ name: 'picking' });
    port.postMessage({ url });
  });
  $('files').addEventListener('change', over);
  $('files').addEventListener('cancel', over);
}

// ---------- fine-tune trimming ----------

function setupFine() {
  let limit = typeof faint === 'number' ? faint : 5; // where Custom starts
  let sliding;

  function show() {
    const level = typeof faint === 'number' ? 'custom' : faint;
    check($('faint'), (b) => b.dataset.faint === level);
    document.querySelectorAll('.hint[data-for]').forEach((h) => { h.hidden = h.dataset.for !== level; });
    $('faintCustom').hidden = level !== 'custom';
    const slider = $('faintLimit');
    slider.value = limit;
    slider.style.setProperty('--fill', `${(limit - slider.min) / (slider.max - slider.min) * 100}%`);
    $('faintOut').textContent = slider.ariaValueText = t('{n}% opacity', { n: limit });
    $('ignoreSpots').checked = ignoreSpots;
    // The closed row says what is on; opened, the settings themselves do.
    const on = [{ light: t('Trim haze'), strong: t('Trim more'), custom: t('Under {n}%', { n: limit }) }[level], ignoreSpots && t('No stray spots')].filter(Boolean);
    $('fineNow').textContent = on.join(', ');
    $('fineReset').hidden = !on.length;
  }

  function set(change) {
    clearTimeout(sliding);
    ({ faint, ignoreSpots } = { faint, ignoreSpots, ...change });
    show();
    chrome.storage.local.set({ faint, ignoreSpots });
    for (const item of items) trimItem(item);
  }

  $('faint').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    set({ faint: b.dataset.faint === 'custom' ? limit : b.dataset.faint });
  }));
  // Pictures are trimmed again once the slider rests, not at every step.
  $('faintLimit').addEventListener('input', () => {
    faint = limit = $('faintLimit').valueAsNumber;
    show();
    clearTimeout(sliding);
    sliding = setTimeout(() => set({}), 120);
  });
  $('ignoreSpots').addEventListener('change', () => set({ ignoreSpots: $('ignoreSpots').checked }));
  $('spotIgnore').addEventListener('click', () => set({ ignoreSpots: true }));
  $('fineReset').addEventListener('click', () => {
    limit = 5;
    set({ faint: 'exact', ignoreSpots: false });
    $('fine').querySelector('summary').focus(); // the button just hid itself
  });
  // Only once it's open can the words be measured.
  $('fine').addEventListener('toggle', () => {
    const el = $('faint');
    el.classList.remove('wrap');
    el.classList.toggle('wrap', el.scrollWidth > el.clientWidth);
  });
  show();
}

// ---------- padding ----------

const PADS = { px: [0, 8, 16, 32], percent: [0, 2, 5, 10] };
const MAX_PAD = { px: 500, percent: 50 };

function setupPadding() {
  let custom = !PADS[padding.unit].includes(padding.value);
  let typing;

  function show() {
    const { unit, value } = padding;
    const suffix = unit === 'px' ? 'px' : '%';
    check($('padUnit'), (b) => b.dataset.unit === unit);
    $('padPresets').querySelectorAll('button').forEach((b) => {
      const preset = PADS[unit][b.dataset.pad];
      if (preset) b.textContent = unit === 'px' ? `${preset} px` : `${preset}%`;
      b.setAttribute('aria-checked', String(custom ? b.dataset.pad === 'custom' : preset === value));
    });
    $('padCustom').hidden = !custom;
    $('padSuffix').textContent = suffix;
    $('padValue').max = MAX_PAD[unit];
    $('padValue').step = unit === 'px' ? 1 : 'any';
    if (document.activeElement !== $('padValue')) $('padValue').value = value;
    document.querySelectorAll('[data-unit-hint]').forEach((h) => { h.hidden = h.dataset.unitHint !== unit; });
  }

  function set(change) {
    clearTimeout(typing);
    const before = padding;
    padding = { ...padding, ...change };
    show();
    if (padding.unit === before.unit && padding.value === before.value) return;
    chrome.storage.local.set({ padding });
    for (const item of items) trimItem(item);
  }

  // The number in the field, kept within the limits; null while it's empty or not a number.
  function typed() {
    const n = $('padValue').valueAsNumber;
    if (Number.isNaN(n)) return null;
    const value = Math.min(MAX_PAD[padding.unit], Math.max(0, n));
    return padding.unit === 'px' ? Math.round(value) : Math.round(value * 10) / 10;
  }

  // The same step in the other unit (16 px is 5%); a number of one's own becomes the middle one.
  $('padUnit').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    const { unit } = b.dataset;
    if (unit === padding.unit) return;
    const at = PADS[padding.unit].indexOf(padding.value);
    custom = false;
    set({ unit, value: PADS[unit][at < 0 ? 2 : at] });
  }));
  $('padPresets').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    custom = b.dataset.pad === 'custom';
    if (!custom) return set({ value: PADS[padding.unit][b.dataset.pad] });
    show();
    $('padValue').focus();
    $('padValue').select();
  }));
  // Pictures are trimmed again once the typing pauses, not at every digit.
  $('padValue').addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => { const value = typed(); if (value !== null) set({ value }); }, 250);
  });
  // Enter or leaving the field: used right away, and the field shows the number in use.
  $('padValue').addEventListener('change', () => {
    set({ value: typed() ?? padding.value });
    $('padValue').value = padding.value;
  });
  show();
}

// ---------- the large preview ----------

function setupPreview() {
  showPicture = createCompare($('lens'), { slider: $('divider'), zoomIn: $('zoomIn'), zoomOut: $('zoomOut') });
  $('views').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  $('toShadow').addEventListener('click', () => setView(shadow.on ? 'result' : 'shadow'));
  for (const [id, step] of [['stagePrev', -1], ['stageNext', 1]]) $(id).addEventListener('click', () => {
    const list = pictures();
    showOne(list[list.indexOf(shownItem()) + step]);
  });
  // The picture in the preview, so it's plain where the result comes from.
  $('stageSave').addEventListener('click', (e) => download(shownItem(), e.currentTarget));
  $('stageCopy').addEventListener('click', (e) => copy(shownItem(), e.currentTarget));
}

async function setView(next) {
  const changed = shadow.on !== (next === 'shadow');
  view = next;
  shadow.on = view === 'shadow';
  if (shadow.on && shadow.guess) await guessLook();
  showShadow();
  showBar();
  if (changed) for (const item of items) if (item.result) showItem(item); // one still being trimmed shows itself when done
}

const pictures = () => items.filter((i) => i.url);

// The picture in the preview: the one picked while it's still there, else the first.
function shownItem() {
  const list = pictures();
  return list.includes(shadow.shown) ? shadow.shown : list[0];
}

function showOne(item) {
  shadow.shown = item;
  showPreview();
  if (!shadow.on) return;
  if (item.preview) drawStage(item);
  else $('stage').width = 0; // drawn by showItem once it's ready
}

let original = { item: null, url: null }; // the picture as it came, for Compare
function showPreview() {
  const list = pictures(), item = shownItem(), at = list.indexOf(item);
  $('preview').hidden = !item && !shadow.on;
  $('preview').dataset.view = view;
  check($('views'), (b) => b.dataset.view === view);
  $('views').hidden = $('stageInfo').hidden = !item;
  $('stageActions').hidden = !item || !hasOutput(item);
  $('stageSaveText').textContent = t(shadow.on ? 'Download with shadow' : 'Download');
  $('toShadow').hidden = items.length > 0;
  $('toShadow').setAttribute('aria-pressed', String(shadow.on));
  $('shadowPanel').hidden = $('shadowMore').hidden = !shadow.on;
  $('sampleHint').hidden = !shadow.on || !!item;
  $('spotOffer').hidden = shadow.on || ignoreSpots || !item?.result.spots;
  showDrop();

  // Padding belongs to the picture above it; without one it's a setting like the others.
  const pad = $('padSetting'), home = item ? $('padSlot') : $('trimSettings');
  if (pad.parentElement !== home) home.prepend(pad);
  const n = padding.unit === 'percent' && !shadow.on && item?.result.pad;
  $('padEach').hidden = !n;
  // What the share comes to for this picture.
  if (n) $('padEach').textContent = t('{n} px on each side', { n });

  $('stageBox').classList.toggle('multi', list.length > 1);
  $('stageCount').textContent = `${at + 1} / ${list.length}`;
  $('stagePrev').disabled = at <= 0;
  $('stageNext').disabled = at >= list.length - 1;
  for (const i of items) i.el.classList.toggle('shown', i === item && items.length > 1);

  if (original.item !== item) {
    if (original.url) URL.revokeObjectURL(original.url);
    original = { item, url: item && URL.createObjectURL(item.file) };
  }
  if (!item) { if (shadow.on) drawSample(); return; }
  $('stageName').textContent = $('stageName').title = item.file.name || t('Pasted picture');
  showInfo(item);
  if (shadow.on) return;
  const { before, box, pad: edge, size, spots } = item.result;
  showPicture({ key: item, before: { ...before, url: original.url }, after: { url: item.url, size }, box, pad: edge, spots },
    { split: view === 'compare', room: list.length > 1 ? 44 : 0 });
}

// The size or a message in the picture's row, and under the preview when it's the one shown there.
function say(item, text, error = false) {
  const el = item.el.querySelector('.result-size');
  el.textContent = text;
  el.classList.toggle('error', error);
  if (item === shownItem()) showInfo(item);
}

function showInfo(item) {
  const from = item.el.querySelector('.result-size');
  $('stageSize').textContent = from.textContent;
  $('stageSize').className = from.className;
}

// Once there's a picture, the drop zone is a single line, so the preview fits under it.
function showDrop() {
  const more = items.length > 0;
  $('drop').classList.toggle('more', more);
  document.body.classList.toggle('has-pictures', more);
  $('drop').classList.toggle('shadow-on', shadow.on);
  // In the popup only pictures from a web page can be dragged in (it closes when a folder window is clicked); the tab takes both.
  const page = document.documentElement.classList.contains('page');
  $('dropTitle').textContent = t(more ? 'Add more pictures' : shadow.on
    ? (page ? 'Drop pictures for the shadow here or click to choose' : 'Drop pictures for the shadow from the web here or click to choose')
    : (page ? 'Drop pictures here or click to choose' : 'Drop pictures from the web here or click to choose'));
  $('dropHint').hidden = more;
  $('dropHint').textContent = t(shadow.on ? 'You can also paste a copied picture. A transparent background works best.' : 'You can also paste a copied picture. PNG, WebP, AVIF or GIF.');
}

// ---------- trimming ----------

// sample: the sushi from "Try a sample", left out of the trim count.
function addFiles(fileList, { sample = false } = {}) {
  const pictures = [...fileList].filter((f) => f.type.startsWith('image/'));
  if (pictures.length) tips.batch = Math.max(tips.batch, pictures.length);
  for (const file of pictures) {
    const el = $('resultTpl').content.firstElementChild.cloneNode(true);
    const item = { file, el, result: null, url: null, sample };
    el.querySelector('.result-name').textContent = file.name || t('Pasted picture');
    el.querySelector('.copy-img').title = el.querySelector('.copy-img').ariaLabel = t('Copy');
    el.querySelector('.save-img').title = el.querySelector('.save-img').ariaLabel = t('Download');
    el.querySelector('.copy-img').addEventListener('click', (e) => copy(item, e.currentTarget));
    el.querySelector('.save-img').addEventListener('click', () => download(item));
    const thumb = el.querySelector('.thumb');
    thumb.title = thumb.ariaLabel = t('Show larger');
    thumb.addEventListener('click', () => { showOne(item); $('preview').scrollIntoView({ block: 'nearest' }); });
    items.push(item);
    $('results').append(el);
    trimItem(item);
  }
  showBar();
}

async function trimItem(item) {
  const { el } = item;
  const run = item.run = (item.run || 0) + 1;
  say(item, t(cutout ? 'Removing background…' : 'Trimming…'));
  await cutoutReady;
  if (run !== item.run) return;
  let result;
  try {
    const cut = cutout ? await withoutBackground(item) : null;
    if (run !== item.run) return;
    result = await EdgeTrim.trimBlob(cut || item.file, faint, padding, ignoreSpots);
    // A subject that fills the whole picture has nothing to trim, but it's still a new picture.
    if (cut && result.status === 'tight') result = { ...result, status: 'trimmed', blob: result.blob || cut };
    if (cut && result.status === 'empty') result.status = 'nosubject';
  } catch (e) { result = { status: { 'no-gpu': 'nogpu', 'too-big': 'toobig', failed: 'failed' }[e.message] || 'unsupported' }; }
  if (run !== item.run) return; // a setting changed meanwhile; the newer run wins
  revoke(item);
  forget(item);
  item.result = result;
  // For the support card: each picture once, also when a setting trims it again.
  if (result.status === 'trimmed' && !item.counted && !item.sample) {
    item.counted = true;
    chrome.runtime.sendMessage({ type: 'count-trim', res: { before: result.before, box: result.box } }).catch(() => {});
  }
  // An untouched picture is still shown, so you can see what was checked.
  const shown = result.blob || (result.status === 'tight' ? item.file : null);
  item.url = shown ? URL.createObjectURL(shown) : null;
  el.querySelector('img').src = item.url || '';
  el.querySelector('.thumb').disabled = !item.url;
  showItem(item);
  if (result.status === 'trimmed') showTip();
}

// The picture without its background, made once and kept; null when it already has a transparent one.
function withoutBackground(item) {
  item.cut ||= (async () => {
    // Nothing to load for a file that isn't a picture Chrome can open.
    try { (await createImageBitmap(item.file)).close(); } catch (e) { throw new Error('unsupported'); }
    try { return await (await import('./lib/cutout.js')).cutout(item.file); }
    catch (e) { throw ['no-gpu', 'too-big'].includes(e.message) ? e : new Error('failed'); }
  })();
  item.cut.catch(() => { item.cut = null; }); // the next try starts anew
  return item.cut;
}

// What a row shows: the trimmed picture or, with "Add shadow" on, the picture with its shadow.
async function showItem(item) {
  const { el, result } = item;
  let withShadow = shadow.on && !!item.url;
  if (withShadow) {
    try { await preparePreview(item); } catch (e) { withShadow = false; }
    if (withShadow && shadow.guess) await guessLook(); // the first picture added in the Add shadow mode
    if (item.result !== result) return; // trimmed again meanwhile; that run shows it
    if (!shadow.on) withShadow = false;
    if (withShadow) {
      drawShadow(item);
      if (item === shownItem()) drawStage(item);
    }
  }
  el.querySelector('img').hidden = !item.url || withShadow;
  el.querySelector('canvas').hidden = !withShadow;

  const { before, box, pad } = result;
  // With a shadow, the size is the picture's own, without the shadow and the padding around it.
  const after = withShadow ? box : result.size;
  const size = before && after && `${before.w} × ${before.h} → ${after.w} × ${after.h} px`;
  const messages = {
    trimmed: withShadow ? t('{size}, with shadow', { size }) : size,
    tight: withShadow ? t('Nothing to trim, shadow added.') : t(pad ? 'Nothing to trim, padding added.' : 'Already tight, nothing to trim.'),
    empty: t('The picture is fully transparent, there’s nothing to keep.'),
    unsupported: t('This file type can’t be trimmed.'),
    nosubject: t('No clear subject found in this picture.'),
    nogpu: t('Removing the background needs a graphics chip this browser can’t use.'),
    toobig: t('This picture is too big for removing the background (over 24 megapixels).'),
    failed: t('Removing the background failed. Try it again.'),
  };
  say(item, messages[result.status], !['trimmed', 'tight'].includes(result.status));
  el.querySelector('.result-actions').hidden = !hasOutput(item);
  showBar();
}

// Something to copy or save: a trimmed or padded picture or, with a shadow, also one that had nothing to trim.
function hasOutput(item) {
  return !!item.result && (!!item.result.blob || (shadow.on && item.result.status === 'tight'));
}

function showBar() {
  const many = items.length > 1;
  $('resultsBar').hidden = !items.length;
  $('count').textContent = shadow.on || !many ? '' : t('{n} trimmed', { n: items.filter((i) => i.result?.status === 'trimmed').length });
  $('downloadAll').hidden = items.filter(hasOutput).length < 2;
  // A single picture is in the preview with its name and buttons; the list is for more, or for one that has nothing to show.
  $('results').hidden = !many && !!items[0]?.url;
  showPreview();
  if (shadow.on && presetSource() !== presetsFrom) drawPresets();
}

function revoke(item) {
  if (item.url) URL.revokeObjectURL(item.url);
  item.url = null;
}

// Chrome resolves with the download's id only once the download has started, so the ✓ is real.
// btn: the button that shows it, the row's own unless the large preview's was clicked.
async function download(item, btn = item.el.querySelector('.save-img')) {
  try {
    const url = shadow.on ? (await shadowFile(item)).url : item.url;
    const id = await chrome.downloads.download({ url, filename: EdgeTrim.outputName(item.file.name || 'image'), conflictAction: 'uniquify' });
    if (id === undefined) throw new Error('not started');
    flash(btn, '✓', t('Download'));
  } catch (e) {
    flash(btn, '!', t('Download'), t('Download failed'));
    say(item, t('Download failed'), true);
  }
}

async function copy(item, btn) {
  try {
    // A promise keeps the click's permission to copy while the file with a shadow is still being made.
    const png = shadow.on ? shadowFile(item).then((f) => f.blob) : item.result.blob;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
    flash(btn, '✓', t('Copy'));
  } catch (e) {
    flash(btn, '!', t('Copy'), t('Copy failed'));
  }
}

// Swaps an icon button for ✓ or ! for a moment, then puts its icon back. A button with words keeps them.
function flash(btn, mark, title, failTitle) {
  const icon = btn.querySelector('.btn-icon') || btn;
  clearTimeout(btn.flashTimer);
  if (!btn.icon) btn.icon = icon.innerHTML;
  icon.textContent = mark;
  btn.title = failTitle || title;
  btn.classList.toggle('ok', !failTitle);
  btn.classList.toggle('fail', !!failTitle);
  btn.flashTimer = setTimeout(() => { icon.innerHTML = btn.icon; btn.title = title; btn.classList.remove('ok', 'fail'); }, 1500);
}

// ---------- for someone new: one-time tips ----------

// One tip per opening of the popup, each shown once; the welcome page retires the ones its steps covered.
// batch: the most pictures added at once while the popup is open.
const tips = { batch: 0, done: false };
const TIPS = {
  multi: { text: 'Next time, drag in several pictures at once. Edge Trim trims them all.' },
  rightclick: { text: 'No need to bring pictures here. On any website, right-click a picture and choose {label}.', label: 'Trim and copy image' },
};

function setupTips() {
  $('tipClose').addEventListener('click', () => { $('tip').hidden = true; });
}

// After the first picture trimmed: the first tip not seen yet that still has something to say.
async function showTip() {
  if (tips.done) return;
  tips.done = true;
  const { tipsSeen = [] } = await chrome.storage.local.get('tipsSeen');
  const seen = new Set(tipsSeen);
  // Someone who already does it doesn't need the tip.
  if (tips.batch > 1) seen.add('multi');
  const key = Object.keys(TIPS).find((k) => !seen.has(k));
  if (key) {
    seen.add(key);
    const tip = TIPS[key];
    $('tipText').textContent = t(tip.text, tip.label && { label: t(tip.label) });
    $('tip').hidden = false;
  }
  if (seen.size > tipsSeen.length) chrome.storage.local.set({ tipsSeen: [...seen] });
}

// ---------- shadow (lib/shadow.js) ----------

const DISTANCE = { ground: 'Shadow length', float: 'Height above ground', drop: 'Distance' };
const MAX_SAVED = 5; // one row
let drawQueued = false;
let presetsFrom; // the picture the looks were last drawn on, null for the sample ball; undefined until they're first drawn
const balls = new Map();

function setupShadow(stored) {
  shadow.look = stored.shadowLook || { ...structuredClone(EdgeShadow.PRESETS.soft), color: '#000000' };
  shadow.guess = !stored.shadowLook;
  shadow.bg = stored.shadowBg;
  shadow.saved = stored.shadowSaved;

  document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    setLook({ ...structuredClone(EdgeShadow.PRESETS[b.dataset.preset]), color: shadow.look.color });
  }));
  $('shadowType').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    const { x, y } = shadow.look.light;
    // Light from below only makes sense for a flat drop shadow.
    setLook({ type: b.dataset.type, light: { x, y: b.dataset.type === 'drop' ? y : Math.min(0, y) } });
  }));
  $('light').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    setLook({ light: { x: Number(b.dataset.x), y: Number(b.dataset.y) } });
  }));
  $('swatches').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setLook({ color: b.dataset.color })));
  // The system colour picker opens a window of its own, which may close the popup; a hex code can't.
  $('shadowHex').addEventListener('input', () => {
    const hex = `#${$('shadowHex').value.trim().replace(/^#/, '')}`;
    if (/^#[0-9a-f]{6}$/i.test(hex)) setLook({ color: hex.toLowerCase() }, { typing: true });
  });
  $('shadowHex').addEventListener('blur', () => showShadow()); // back to the colour in use after a half-typed code
  for (const key of ['intensity', 'softness', 'distance']) {
    // Saved when the slider is let go, not at every step.
    $(key).addEventListener('input', () => setLook({ [key]: Number($(key).value) }, { save: false }));
    $(key).addEventListener('change', () => chrome.storage.local.set({ shadowLook: shadow.look }));
  }
  $('previewBg').querySelectorAll('button').forEach((b) => {
    b.title = b.ariaLabel = `${t('Preview background')}: ${t(b.dataset.name)}`;
    b.addEventListener('click', () => {
      shadow.bg = b.dataset.bg;
      chrome.storage.local.set({ shadowBg: shadow.bg });
      showShadow();
    });
  });
  $('lookNew').addEventListener('click', () => toggleSaveForm(true));
  $('lookCancel').addEventListener('click', () => toggleSaveForm(false));
  $('lookSave').addEventListener('click', saveLook);
  $('lookName').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveLook();
    if (e.key === 'Escape') { e.preventDefault(); toggleSaveForm(false); }
  });
  showMine();
  showShadow();
}

// My shadows: one tile per saved look, with its name and a small x to remove it. Hidden while there are none.
function showMine() {
  $('mine').replaceChildren();
  shadow.saved.forEach(({ name: saved, ...look }, i) => {
    const el = $('mineTpl').content.firstElementChild.cloneNode(true);
    const name = saved || t('My shadow {n}', { n: i + 1 });
    const pick = el.querySelector('.preset');
    pick.dataset.saved = i;
    pick.title = name;
    pick.querySelector('span').textContent = name;
    pick.addEventListener('click', () => setLook(structuredClone(look)));
    const remove = el.querySelector('.remove');
    remove.title = remove.ariaLabel = t('Remove {name}', { name });
    remove.addEventListener('click', () => {
      shadow.saved.splice(i, 1);
      saveMine();
    });
    $('mine').append(el);
  });
  $('mineBox').hidden = !shadow.saved.length;
}

function toggleSaveForm(open) {
  $('saveForm').hidden = !open;
  $('lookNew').hidden = open;
  if (open) {
    // A suggested name that isn't taken, so saving it doesn't replace another look.
    let n = shadow.saved.length + 1;
    while (shadow.saved.some((l) => l.name === t('My shadow {n}', { n }))) n++;
    $('lookName').value = t('My shadow {n}', { n });
    $('lookName').focus();
    $('lookName').select();
  }
}

// A name that's already there replaces that look.
function saveLook() {
  const name = $('lookName').value.trim();
  if (!name) return $('lookName').focus();
  shadow.saved = shadow.saved.filter((l) => l.name !== name);
  shadow.saved.push({ ...structuredClone(shadow.look), name });
  toggleSaveForm(false);
  saveMine();
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  $('mineBox').scrollIntoView({ behavior: motion, block: 'center' });
}

function saveMine() {
  chrome.storage.local.set({ shadowSaved: shadow.saved });
  showMine();
  showShadow();
  drawPresets();
}

function setLook(change, { save = true, typing = false } = {}) {
  shadow.look = { ...shadow.look, ...change };
  shadow.guess = false;
  // Files already made with the old look are thrown away.
  for (const item of items) dropShadowFile(item);
  showShadow({ typing });
  queueDraw();
  if (save) chrome.storage.local.set({ shadowLook: shadow.look });
}

// The first time, the look is guessed from the first picture: a flat graphic gets "Above", a photo "Soft".
async function guessLook() {
  const item = items.find((i) => i.url);
  if (!item) return;
  try { await preparePreview(item); } catch (e) { return; }
  if (item.small) setLook({ ...structuredClone(EdgeShadow.PRESETS[EdgeShadow.guess(item.small).preset]), color: shadow.look.color });
}

// The controls follow the look, and the pictures sit on the chosen preview background.
function showShadow({ typing = false } = {}) {
  const s = shadow.look;
  if (shadow.on) document.body.dataset.shadowBg = shadow.bg;
  else delete document.body.dataset.shadowBg;
  // A saved look is chosen only with its own colour; a built-in one with any colour, unless a saved one is.
  const savedAt = shadow.saved.findIndex((l) => sameLook(l, s) && l.color === s.color);
  document.querySelectorAll('[data-saved]').forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.saved) === savedAt)));
  document.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-checked', String(savedAt < 0 && sameLook(EdgeShadow.PRESETS[b.dataset.preset], s))));
  // Nothing to save when the look is already there, or when My shadows is full.
  const known = savedAt >= 0 || (s.color === '#000000' && Object.values(EdgeShadow.PRESETS).some((p) => sameLook(p, s)));
  const full = shadow.saved.length >= MAX_SAVED;
  $('lookNew').disabled = known || full;
  $('saveHint').hidden = !known && !full;
  $('saveHint').textContent = full ? t('My shadows is full: remove one to save another.') : t('You already have this look.');
  if (known || full) toggleSaveForm(false);
  check($('shadowType'), (b) => b.dataset.type === s.type);
  $('light').querySelectorAll('button').forEach((b) => {
    const x = Number(b.dataset.x), y = Number(b.dataset.y);
    b.setAttribute('aria-checked', String(x === s.light.x && y === s.light.y));
    b.disabled = s.type !== 'drop' && y > 0;
  });
  check($('swatches'), (b) => b.dataset.color === s.color);
  if (!typing) $('shadowHex').value = s.color;
  for (const key of ['intensity', 'softness', 'distance']) {
    $(key).value = s[key];
    $(key).style.setProperty('--fill', `${s[key]}%`);
    $(`${key}Out`).textContent = s[key];
  }
  $('distanceLabel').textContent = t(DISTANCE[s.type]);
  $('distance').disabled = s.type === 'ground' && !s.light.x && !s.light.y;
  $('lightHint').textContent = t(lightHint(s));
  check($('previewBg'), (b) => b.dataset.bg === shadow.bg);
}

function check(group, test) {
  group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(test(b))));
}

// A preset counts as chosen while nothing but the colour differs from it.
function sameLook(p, s) {
  return p.type === s.type && p.light.x === s.light.x && p.light.y === s.light.y
    && p.intensity === s.intensity && p.softness === s.softness && p.distance === s.distance;
}

// What the light does with this kind of shadow (the English text, translated where it's shown).
function lightHint({ type, light: { x, y }, distance }) {
  if (type === 'ground') {
    if (!x && !y) return 'Light from straight above: only a shadow at the base, nothing is cast.';
    if (!distance) return 'Raise Shadow length to cast a shadow.';
    return y < 0 ? 'Light from the front and above: the shadow falls back, behind the object.' : 'Low light from the side: a long shadow along the ground.';
  }
  if (type === 'float') return x ? 'The shadow moves away from the light.' : 'The shadow sits right under the object.';
  if (!x && !y) return 'The shadow spreads evenly all around.';
  return distance ? 'The shadow moves away from the light.' : 'Raise Distance to move the shadow away from the light.';
}

// The trimmed picture without its padding, which goes around the shadow instead.
function unpadded({ file, result: { blob, pad, box } }) {
  return blob ? createImageBitmap(blob, pad, pad, box.w, box.h) : createImageBitmap(file);
}

// The picture with its shadow, cropped to where the shadow ends, with the padding around it.
// scale: how much smaller the picture is than the real one.
function renderShadow(picture, scale = 1) {
  const r = EdgeShadow.render(picture, shadow.look, { trim: true });
  const pad = EdgeTrim.padPixels(r.canvas.width, r.canvas.height, padding, scale);
  if (!pad) return r;
  const canvas = new OffscreenCanvas(r.canvas.width + 2 * pad, r.canvas.height + 2 * pad);
  canvas.getContext('2d').drawImage(r.canvas, pad, pad);
  return { canvas, x: r.x + pad, y: r.y + pad };
}

// A smaller copy of the trimmed picture, redrawn while a slider moves, and a tiny one for the look previews.
// The full size is only loaded to make the file.
function preparePreview(item) {
  const { result } = item;
  item.preparing ||= (async () => {
    const full = await unpadded(item);
    const preview = await scaled(full, 640);
    if (preview !== full) full.close();
    const small = await scaled(preview, 160);
    if (item.result === result) Object.assign(item, { preview, small });
  })();
  return item.preparing;
}

async function scaled(bitmap, max) {
  const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  if (k === 1) return bitmap;
  return createImageBitmap(bitmap, { resizeWidth: Math.max(1, Math.round(bitmap.width * k)), resizeHeight: Math.max(1, Math.round(bitmap.height * k)), resizeQuality: 'high' });
}

// Drops what was made from the last trim: the smaller copies and the file with a shadow.
function forget(item) {
  item.preview?.close();
  item.small?.close();
  item.preview = item.small = item.preparing = null;
  dropShadowFile(item);
}

// With a shadow, the file is made at full size only when it's copied or saved, and kept until the look changes.
function shadowFile(item) {
  item.shadowed ||= (async () => {
    const full = await unpadded(item);
    const r = renderShadow(full);
    full.close();
    const blob = await r.canvas.convertToBlob({ type: 'image/png' });
    return { blob, url: URL.createObjectURL(blob) };
  })();
  return item.shadowed;
}

function dropShadowFile(item) {
  item.shadowed?.then((f) => URL.revokeObjectURL(f.url), () => {});
  item.shadowed = null;
}

// The picture with its shadow, cropped the way the file will be.
function drawShadow(item) {
  const r = renderShadow(item.preview, item.preview.width / item.result.box.w);
  const canvas = item.el.querySelector('canvas');
  canvas.width = r.canvas.width;
  canvas.height = r.canvas.height;
  canvas.getContext('2d').drawImage(r.canvas, 0, 0);
  item.at = { x: r.x, y: r.y }; // where the picture sits in it, for the large preview
}

// The large preview: the same drawing as the picture's row, which drawShadow has just made.
// It keeps the picture still while the look changes: the same room for the shadow on every side (enough for each
// of the five looks), so the picture keeps its size and stays in the middle. A longer shadow widens the room
// evenly, so the picture stays in the middle and no shadow is cut off.
const STAGE_ROOM = 0.3;
function drawStage(item) {
  paintStage(item.el.querySelector('canvas'), item.preview, item.at || { x: 0, y: 0 });
}

// With no picture yet, the large preview shows the current look on the sample ball.
function drawSample() {
  const ball = sampleBall(shadow.look.light, 480), r = EdgeShadow.render(ball, shadow.look, { trim: true });
  paintStage(r.canvas, ball, r);
}

function paintStage(from, { width: w, height: h }, { x, y }) {
  const canvas = $('stage'), room = STAGE_ROOM * Math.max(w, h);
  const rx = Math.max(room, x, from.width - x - w), ry = Math.max(room, y, from.height - y - h);
  canvas.width = Math.ceil(w + 2 * rx);
  canvas.height = Math.ceil(h + 2 * ry);
  canvas.getContext('2d').drawImage(from, Math.round(rx - x), Math.round(ry - y));
}

// The looks are drawn small on the only picture or, with none or several, on the sample ball (null here),
// so they show the shadow rather than one of the pictures.
function presetSource() {
  if (items.filter((i) => i.url).length > 1) return null;
  return items.find((i) => i.small)?.small || null;
}

// A concrete ball: matt, warm grey, fine grain, soft patches and small pores. Lit from where the
// look's light comes from, so its own shading agrees with its shadow. The texture is seeded, so the
// ball looks the same every time.
function sampleBall({ x, y }, size) {
  const key = `${x},${y},${size}`;
  if (balls.has(key)) return balls.get(key);
  const canvas = new OffscreenCanvas(size, size), ctx = canvas.getContext('2d', { willReadFrequently: true });
  const r = size / 2, len = Math.hypot(x, y);
  const dx = len ? x / len : 0, dy = len ? y / len : -1; // straight above: the top of the ball is the brightest
  const lit = ctx.createRadialGradient(r + dx * r * 0.5, r + dy * r * 0.5, 0, r + dx * r * 0.5, r + dy * r * 0.5, r * 1.55);
  lit.addColorStop(0, '#d9d6cf');
  lit.addColorStop(0.35, '#c4c0b8');
  lit.addColorStop(0.68, '#9d9890');
  lit.addColorStop(0.9, '#6f6b65');
  lit.addColorStop(1, '#5d5a55');
  ctx.fillStyle = lit;
  ctx.beginPath(); ctx.arc(r, r, r, 0, Math.PI * 2); ctx.fill();
  const bounce = ctx.createRadialGradient(r - dx * r * 0.95, r - dy * r * 0.95, 0, r - dx * r * 0.95, r - dy * r * 0.95, r * 0.6);
  bounce.addColorStop(0, 'rgba(255, 250, 240, .18)');
  bounce.addColorStop(1, 'rgba(255, 250, 240, 0)');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = bounce;
  ctx.fillRect(0, 0, size, size);

  // Grain and patches: each pixel a little lighter or darker. Patches come from a coarse random
  // grid, smoothed between its points.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cells = 9, grid = Array.from({ length: (cells + 1) ** 2 }, rand);
  const at = (gx, gy) => grid[gy * (cells + 1) + gx];
  const smooth = (t) => t * t * (3 - 2 * t);
  const img = ctx.getImageData(0, 0, size, size), d = img.data;
  for (let py = 0; py < size; py++) {
    const fy = (py / size) * cells, gy = Math.floor(fy), ty = smooth(fy - gy);
    for (let px = 0; px < size; px++) {
      const i = (py * size + px) * 4;
      if (!d[i + 3]) continue;
      const fx = (px / size) * cells, gx = Math.floor(fx), tx = smooth(fx - gx);
      const top = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * tx;
      const bottom = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * tx;
      const k = 1 + (top + (bottom - top) * ty - 0.5) * 0.12 + (rand() - 0.5) * 0.11;
      d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Small pores, a bit darker inside, more of them on a bigger ball.
  for (let n = Math.round(size * 0.22); n--;) {
    const a = rand() * Math.PI * 2, dist = Math.sqrt(rand()) * r * 0.94;
    const px = r + Math.cos(a) * dist, py = r + Math.sin(a) * dist;
    const pr = size * (0.002 + rand() * 0.006);
    ctx.fillStyle = `rgba(40, 36, 32, ${0.14 + rand() * 0.22})`;
    ctx.beginPath(); ctx.ellipse(px, py, pr, pr * (0.6 + rand() * 0.4), a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  balls.set(key, canvas);
  return canvas;
}

// Every look takes the same room, whatever its shadow adds.
// The built-in looks in the colour in use, the saved ones in their own.
function drawPresets() {
  const source = presetsFrom = presetSource();
  document.querySelectorAll('[data-preset], [data-saved]').forEach((b) => {
    const canvas = b.querySelector('canvas'), ctx = canvas.getContext('2d');
    const look = b.dataset.preset ? { ...EdgeShadow.PRESETS[b.dataset.preset], color: shadow.look.color } : shadow.saved[b.dataset.saved];
    const pic = source || sampleBall(look.light, 160);
    const r = EdgeShadow.render(pic, look);
    const k = Math.min(canvas.width * 0.5 / pic.width, canvas.height * 0.5 / pic.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(r.canvas, canvas.width / 2 - (r.x + pic.width / 2) * k, canvas.height * 0.45 - (r.y + pic.height / 2) * k, r.canvas.width * k, r.canvas.height * k);
  });
}

// While a slider moves, everything is redrawn at most once per frame.
function queueDraw() {
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(() => {
    drawQueued = false;
    if (!shadow.on) return;
    for (const item of items) if (item.preview && item.url) drawShadow(item);
    drawPresets();
    const shown = shownItem();
    if (shown?.preview) drawStage(shown);
    else if (!shown) drawSample();
  });
}

// ---------- interface language (same as Snap Translate) ----------

async function setupUiLang() {
  const { uiLang } = await chrome.storage.local.get('uiLang');
  $('uiLang').replaceChildren(...TrimI18n.LOCALES.map(([code, name]) => new Option(code === 'auto' ? t('Same as browser') : name, code)));
  $('uiLang').value = uiLang || 'auto';
  $('uiLang').addEventListener('change', async () => {
    await chrome.storage.local.set({ uiLang: $('uiLang').value });
    location.reload();
  });
}

// ---------- appearance: dark, light or same as browser (applied by theme.js) ----------

function setupAppearance() {
  $('appearance').value = document.querySelector('meta[name="color-scheme"]').content;
  $('appearance').addEventListener('change', () => {
    localStorage.setItem('colorScheme', $('appearance').value);
    applyScheme();
  });
}

// ---------- footer and the "support the creator" screen (same as Snap Translate) ----------

function setupSupport() {
  const author = Object.assign(document.createElement('a'), { href: 'https://cleedek.com/?utm_source=edge-trim.author', target: '_blank', rel: 'noopener', textContent: 'Cleedek' });
  // The name is a link, so the sentence is split around {name} instead of translated as page text.
  const [before, after] = t('Created with 💜 by {name} in Vietnam').split('{name}');
  $('credit').append(before, author, after || '');

  const showSupport = (on) => {
    document.body.classList.toggle('support', on);
    window.scrollTo(0, 0);
    (on ? $('supportBack') : $('supportOpen')).focus();
  };
  $('supportOpen').addEventListener('click', () => showSupport(true));
  $('supportBack').addEventListener('click', () => showSupport(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('support')) { e.preventDefault(); showSupport(false); }
  });

  const payTabs = document.querySelectorAll('#supportView .segmented [role=tab]');
  const selectPayTab = (tabBtn) => {
    for (const b of payTabs) {
      b.setAttribute('aria-selected', String(b === tabBtn));
      $(b.getAttribute('aria-controls')).hidden = b !== tabBtn;
    }
  };
  for (const tabBtn of payTabs) tabBtn.addEventListener('click', () => selectPayTab(tabBtn));

  // Which tabs show depends on language only, never location: the language picked in the extension,
  // then the browser's own. Ko-fi opens first, except a local bank QR for Czech and Vietnamese speakers.
  // Revolut only for European languages (the extension's own), where people are likely to have it.
  const browserLang = chrome.i18n.getUILanguage().toLowerCase().split('-')[0];
  const payLangs = [TrimI18n.lang, browserLang];
  const REVOLUT_LANGS = ['cs', 'en', 'de', 'fr', 'es', 'it', 'nl', 'pt', 'pl', 'sk', 'hu', 'ro', 'hr', 'el', 'da', 'sv', 'no', 'fi', 'sl', 'lt', 'lv', 'et', 'ca'];
  $('tabRevolut').hidden = !REVOLUT_LANGS.includes(TrimI18n.lang); // the extension's language alone: an English browser is too common to say anything
  const bankLang = payLangs.find((l) => l === 'cs' || l === 'vi');
  const localTab = { cs: $('tabBankCz'), vi: $('tabBankVn') }[bankLang];
  if (localTab) {
    localTab.hidden = false;
    selectPayTab(localTab);
  }
  // Alipay (Filip's Stripe link) for Chinese only (Simplified and Traditional): it comes first and opens first.
  if (TrimI18n.lang.startsWith('zh')) {
    $('tabAlipay').hidden = false;
    selectPayTab($('tabAlipay'));
  }

  for (const btn of document.querySelectorAll('.pay-card .copy')) {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = t('Copied'); }
      catch (e) { btn.textContent = t('Copy failed'); }
      setTimeout(() => { btn.textContent = label; }, 1500);
    });
  }
}

// ---------- the one-time support card (lib/support-ask.js) ----------

// Not on the same opening as "What's new". Any click on it ends it for good.
async function setupAsk(newsShown) {
  if (newsShown) return;
  const { trimStats, supportAsk } = await chrome.storage.local.get(['trimStats', 'supportAsk']);
  if (!SupportAsk.due(trimStats, supportAsk)) return;
  const card = $('askCard');
  $('askTitle').textContent = t('{n} pictures trimmed', { n: trimStats.pictures });
  $('askLines').textContent = t('That’s {count} empty pixels gone. Nice!', { n: trimStats.pixels, count: trimStats.pixels.toLocaleString(TrimI18n.lang) });
  $('askIntro').textContent = t('I make Edge Trim on my own, for free. Any support helps me keep giving it the care it deserves.');
  $('askLogos').replaceWith($(TrimI18n.lang.startsWith('zh') ? 'payAlipay' : 'payKofi').querySelector('.pay-logos').cloneNode(true));
  $('askReview').href = SupportAsk.STORE + '/reviews';
  $('askGithub').href = SupportAsk.GITHUB;
  card.hidden = false;
  chrome.runtime.sendMessage({ type: 'support-ask', shown: true }).catch(() => {});

  const end = () => chrome.runtime.sendMessage({ type: 'support-ask', done: true }).catch(() => {});
  const hide = () => { card.hidden = true; };
  $('askClose').addEventListener('click', () => { end(); hide(); });
  $('askReview').addEventListener('click', () => { end(); hide(); });
  $('askGithub').addEventListener('click', () => { end(); hide(); });
  // The support screen with every way to pay, as the footer button opens it.
  $('askDonate').addEventListener('click', () => { end(); hide(); $('supportOpen').click(); });
  $('askShare').addEventListener('click', async () => {
    end();
    try { await navigator.clipboard.writeText(SupportAsk.STORE); } catch (e) { $('askCopied').textContent = SupportAsk.STORE; }
    card.classList.add('thanked');
    $('askCopied').hidden = false;
    setTimeout(hide, 4000);
  });
}
