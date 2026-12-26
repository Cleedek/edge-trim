// The picture in the large preview: the trimmed result alone, or the original and the result at the same
// scale and in the same place, with a divider to drag between them. Used by popup.js.
//
// createCompare(el, { slider, zoomIn, zoomOut }) returns show(picture, { split, room }).
// picture: { key, before: { w, h, url }, after: { url, size }, box, pad, spots }, as EdgeTrim.trimBlob gives them.
// room: empty space kept at the sides, for the arrows.
function createCompare(el, { slider, zoomIn, zoomOut }) {
  const STEP = 1.5, EDGE = 14;
  const add = (parent, cls, tag = 'span') => Object.assign(parent.appendChild(document.createElement(tag)), { className: cls });
  const afterLayer = add(el, 'lens-layer'), beforeLayer = add(el, 'lens-layer');
  const afterPic = add(afterLayer, 'lens-pic', 'img'), trimLine = add(afterLayer, 'lens-trim');
  const beforePic = add(beforeLayer, 'lens-pic', 'img');
  afterPic.alt = beforePic.alt = '';
  afterPic.draggable = beforePic.draggable = false;

  let pic = null, split = false, room = EDGE;
  let at = 50; // the divider, in % of the preview's width
  let zoom = 1, centre = null; // centre: the point of the picture in the middle of the preview, once zoomed in

  // What has to fit: the file alone, or the original together with the file (padding may reach past it).
  function extent() {
    const { before, box, pad } = pic;
    const file = { x0: box.x - pad, y0: box.y - pad, x1: box.x + box.w + pad, y1: box.y + box.h + pad };
    if (!split) return file;
    return { x0: Math.min(0, file.x0), y0: Math.min(0, file.y0), x1: Math.max(before.w, file.x1), y1: Math.max(before.h, file.y1) };
  }
  function fit({ x0, y0, x1, y1 }) {
    return Math.min(8, Math.max(1, el.clientWidth - 2 * room) / (x1 - x0), Math.max(1, el.clientHeight - 2 * EDGE) / (y1 - y0));
  }
  // Close enough to see single pixels, also in a very large picture.
  const maxZoom = () => Math.max(8, 4 / fit(extent()));

  // The picture never leaves the preview: it stops at its own edge, or stays in the middle while it fits.
  function clamp(c, from, to, view) {
    return to - from <= view ? (from + to) / 2 : Math.min(to - view / 2, Math.max(from + view / 2, c));
  }

  function draw() {
    if (!pic || !el.clientWidth) return;
    const { before, after, box, pad, spots = [] } = pic, e = extent(), k = fit(e) * zoom;
    const w = el.clientWidth, h = el.clientHeight;
    centre = {
      x: clamp(centre ? centre.x : 0, e.x0, e.x1, (w - 2 * EDGE) / k),
      y: clamp(centre ? centre.y : 0, e.y0, e.y1, (h - 2 * EDGE) / k),
    };
    const place = (node, x, y, pw, ph) => Object.assign(node.style, {
      left: `${w / 2 + (x - centre.x) * k}px`, top: `${h / 2 + (y - centre.y) * k}px`, width: `${pw * k}px`, height: `${ph * k}px`,
    });
    place(afterPic, box.x - pad, box.y - pad, after.size.w, after.size.h);
    place(trimLine, box.x, box.y, box.w, box.h);
    place(beforePic, 0, 0, before.w, before.h);
    trimLine.hidden = !pad;
    // Stray spots are circled in the original: too small to see otherwise.
    beforeLayer.querySelectorAll('.spot').forEach((s) => s.remove());
    for (const s of spots) place(add(beforeLayer, 'spot'), s.x + s.w / 2, s.y + s.h / 2, 0, 0);
    beforeLayer.querySelectorAll('.spot').forEach((s) => { s.style.width = s.style.height = ''; });

    beforeLayer.hidden = !split;
    beforeLayer.style.clipPath = `inset(0 ${100 - at}% 0 0)`;
    afterLayer.style.clipPath = split ? `inset(0 0 0 ${at}%)` : '';
    slider.style.left = `${at}%`;
    slider.setAttribute('aria-valuenow', Math.round(at));
    zoomIn.disabled = zoom >= maxZoom() - 0.001;
    zoomOut.disabled = zoom <= 1.001;
    el.classList.toggle('zoomed', split && zoom > 1.001);
  }

  // Zooms around a point of the preview (its middle for the buttons), which stays where it is.
  function zoomTo(next, px = el.clientWidth / 2, py = el.clientHeight / 2) {
    if (!pic || !centre) return;
    const base = fit(extent()), dx = px - el.clientWidth / 2, dy = py - el.clientHeight / 2, from = base * zoom;
    zoom = Math.min(maxZoom(), Math.max(1, next));
    const to = base * zoom;
    centre = { x: centre.x + dx / from - dx / to, y: centre.y + dy / from - dy / to };
    draw();
  }

  function slideTo(value) {
    at = Math.min(100, Math.max(0, value));
    draw();
  }

  // Dragging the divider compares. Zoomed in, dragging anywhere else moves the picture, like a map.
  let drag = null;
  const pointAt = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  el.addEventListener('pointerdown', (e) => {
    if (!split || !pic || e.button) return;
    const p = pointAt(e), divider = at / 100 * el.clientWidth;
    const slides = zoom <= 1.001 || Math.abs(p.x - divider) < 20;
    // Taken by its handle, the divider doesn't jump to the pointer.
    drag = { slides, last: p, grip: slides && Math.abs(p.x - divider) < 20 ? divider - p.x : 0 };
    el.setPointerCapture(e.pointerId);
    el.classList.toggle('panning', !slides);
    if (slides) slideTo((p.x + drag.grip) / el.clientWidth * 100);
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = pointAt(e);
    if (drag.slides) return slideTo((p.x + drag.grip) / el.clientWidth * 100);
    const k = fit(extent()) * zoom;
    centre = { x: centre.x - (p.x - drag.last.x) / k, y: centre.y - (p.y - drag.last.y) / k };
    drag.last = p;
    draw();
  });
  for (const type of ['pointerup', 'pointercancel']) el.addEventListener(type, () => { drag = null; el.classList.remove('panning'); });
  // A pinch on the trackpad arrives as a wheel with Ctrl; plain scrolling still scrolls the popup.
  el.addEventListener('wheel', (e) => {
    if (!split || !e.ctrlKey) return;
    e.preventDefault();
    const p = pointAt(e);
    zoomTo(zoom * Math.exp(-e.deltaY * 0.01), p.x, p.y);
  }, { passive: false });
  slider.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2, Home: -100, End: 100 }[e.key];
    if (!step) return;
    e.preventDefault();
    slideTo(at + step);
  });
  zoomIn.addEventListener('click', () => zoomTo(zoom * STEP));
  zoomOut.addEventListener('click', () => zoomTo(zoom / STEP));
  new ResizeObserver(draw).observe(el);

  return function show(picture, options) {
    // Another picture or view starts whole again; new padding keeps the zoom.
    if (picture.key !== pic?.key || options.split !== split) { zoom = 1; centre = null; }
    pic = picture;
    split = options.split;
    room = Math.max(EDGE, options.room || 0);
    for (const [img, { url }] of [[afterPic, pic.after], [beforePic, pic.before]]) if (img.src !== url) img.src = url;
    draw();
  };
}
