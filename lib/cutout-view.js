// Remove background: offered as a download with its progress, then a switch.
// The same block of controls is in the popup and on the welcome page, so a download started
// in one shows its progress in the other. Returns whether this computer can do it at all.
async function setupCutout({ i18n, onChange = () => {} }) {
  const $ = (id) => document.getElementById(id);
  const t = i18n.t;
  let cutout = false;
  const MB = (n) => `${Math.round(n / 1e6)} MB`, { PACKED, SIZE } = CutoutStore;
  const usable = await CutoutStore.usable();
  let newest = 0;
  // Shows where the download is; the background worker runs it, so it goes on when the popup closes.
  async function show() {
    const mine = ++newest;
    const [here, { cutoutLoad: load }, { cutout: on }] = await Promise.all([
      CutoutStore.done(), chrome.storage.session.get('cutoutLoad'), chrome.storage.local.get({ cutout: false })]);
    if (mine !== newest) return;
    const ready = usable && here === PACKED;
    // No word from the worker for a while: Chrome or the computer was stopped in the middle.
    const loading = !ready && load?.state === 'loading' && Date.now() - load.at < 15000;
    const failed = !ready && load?.state === 'failed' && load.why;
    $('cutoutToggle').hidden = $('cutoutRemove').hidden = !ready;
    $('cutoutGet').hidden = !usable || ready || loading;
    $('cutoutCancel').hidden = $('cutoutBar').hidden = !loading;
    $('cutoutGet').textContent = here ? t('Continue ({size} left)', { size: MB(PACKED - here) }) : t('Download ({size})', { size: MB(PACKED) });
    $('cutoutRemove').textContent = t('Remove the download (frees {size})', { size: MB(SIZE) });
    if (loading) $('cutoutBar').value = load.done / PACKED;
    $('cutoutHint').textContent = !usable ? t('Removing the background needs a graphics chip this browser can’t use.')
      : loading ? t('{done} of {size}. You can close this window, the download goes on.', { done: MB(load.done), size: MB(PACKED) })
      : failed === 'no-space' ? t('There isn’t enough free space on this computer. It takes {size}.', { size: MB(SIZE) })
      : failed ? t('The download stopped. Check your connection and continue.')
      : ready ? t('Cuts the subject out of a photo, then trims it. Done on this computer, nothing is uploaded.')
      : t('Cuts the subject out of a photo. Needs a one-time download, which takes {size} on this computer. Your pictures are never uploaded.', { size: MB(SIZE) });
    $('cutoutHint').classList.toggle('error', !!failed);
    if (cutout === (ready && on)) return;
    cutout = $('cutout').checked = ready && on;
    onChange(cutout);
  }
  $('cutout').addEventListener('change', () => chrome.storage.local.set({ cutout: $('cutout').checked }));
  $('cutoutGet').addEventListener('click', () => chrome.runtime.sendMessage({ type: 'cutout-download' }));
  for (const id of ['cutoutCancel', 'cutoutRemove']) $(id).addEventListener('click', () => chrome.runtime.sendMessage({ type: 'cutout-remove' }));
  chrome.storage.onChanged.addListener((c) => { if (c.cutoutLoad || c.cutout) show(); });
  setInterval(() => { if (!$('cutoutBar').hidden) show(); }, 5000); // notices a worker that went silent
  await show();
  return usable;
}
