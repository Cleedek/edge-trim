// "What's new": a card shown after an update has really been installed.
//
// When releasing a version with news: raise "version" in manifest.json and add an entry at the top of
// the list, with 1 to 4 short highlights in English, plus their translations. A version without an entry
// shows nothing. New installs never see the card. Example:
//   { version: '1.1', items: ['Add a shadow after trimming.', 'Trim pictures as they download.'] },
const WHATS_NEW = [
  { version: '1.1.1', items: [
    'Remove background: cuts the subject out of a photo, on your computer',
    'Compare: drag the slider between before and after, and zoom in',
  ] },
  { version: '1.1', items: [
    'Padding: adds the same empty space back on every side, in pixels or percent',
    '"Before" and "After" show the picture at the same scale, so you see what changed',
    'Ignore stray spots: tiny spots far from the picture no longer keep empty space around it',
  ] },
];

const versionParts = (v) => String(v).split('.').map(Number);
function versionIsNewer(a, b, numbers = 3) {
  const [x, y] = [versionParts(a), versionParts(b)];
  for (let i = 0; i < numbers; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

// Background worker: note which version the person came from. If they skip the card and another
// update arrives, the first version is kept, so they see everything they missed.
function rememberUpdate({ reason, previousVersion }) {
  if (reason !== 'update' || !previousVersion) return;
  if (!versionIsNewer(chrome.runtime.getManifest().version, previousVersion)) return;
  chrome.storage.local.get('whatsNewFrom').then(({ whatsNewFrom }) => {
    if (!whatsNewFrom) chrome.storage.local.set({ whatsNewFrom: previousVersion });
  });
}

// Popup: the card while it's unread, then a quiet link in the footer. Returns whether the card shows.
async function setupWhatsNew({ slug, i18n }) {
  const $ = (id) => document.getElementById(id);
  const t = i18n.t;
  const current = chrome.runtime.getManifest().version;
  // utm_source: the same fixed label for everyone, so the website's stats can tell a visit came from here.
  const url = `https://cleedek.com/${i18n.lang === 'cs' ? 'cs/' : ''}work/${slug}?utm_source=${slug}.changelog#changelog`;
  $('newsMore').href = url;
  $('newsLink').href = url;

  const showLink = () => {
    const entry = WHATS_NEW.find((n) => !versionIsNewer(n.version, current) && !versionIsNewer(current, n.version, 2)); // a bug-fix release keeps the last link
    if (!entry) return;
    $('newsLinkText').textContent = t("What's new in version {version}", { version: entry.version });
    $('newsLink').hidden = false;
  };

  const { whatsNewFrom: from } = await chrome.storage.local.get('whatsNewFrom').catch(() => ({}));
  const unread = from ? WHATS_NEW.filter((n) => versionIsNewer(n.version, from) && !versionIsNewer(n.version, current)) : [];
  if (!unread.length) {
    if (from) chrome.storage.local.remove('whatsNewFrom').catch(() => {});
    showLink();
    return false;
  }

  $('newsVersion').textContent = t('in version {version}', { version: unread[0].version });
  $('newsList').replaceChildren(...unread.flatMap((n) => n.items).slice(0, 4).map((text) => {
    const li = document.createElement('li');
    li.textContent = t(text);
    return li;
  }));
  $('whatsNew').hidden = false;
  document.body.classList.add('has-news');
  $('newsClose').addEventListener('click', () => {
    $('whatsNew').hidden = true;
    document.body.classList.remove('has-news');
    chrome.storage.local.remove('whatsNewFrom').catch(() => {});
    showLink();
  });
  return true;
}
