// Edge Trim: removes the background of a photo, on this computer. A model (BEN3) says how much of each
// pixel belongs to the subject, run by ONNX Runtime on the graphics chip.
// Pictures never go to the network. The model's numbers are downloaded once, on request (lib/cutout-store.js).
import * as ort from '../vendor/onnxruntime/ort.webgpu.bundle.min.mjs';

const SIZE = 1024; // the model looks at a square this big
const MAX_PIXELS = 24e6; // above this the page could run out of memory
const file = (p) => new URL(`../vendor/${p}`, import.meta.url).href;

let model = null; // loaded once, then reused

export function warm() {
  model = model || load().catch((e) => { model = null; throw e; });
  return model;
}

async function load() {
  if (!await CutoutStore.usable()) throw new Error('no-gpu');
  ort.env.wasm.wasmPaths = { wasm: file('onnxruntime/ort-wasm-simd-threaded.asyncify.wasm') };
  ort.env.wasm.numThreads = 1;
  ort.env.logLevel = 'error';
  // The steps come from the package, the numbers from the download.
  return ort.InferenceSession.create(new Uint8Array(await (await fetch(file('ben3/ben3.onnx'))).arrayBuffer()), {
    executionProviders: [{ name: 'webgpu', storageBufferCacheMode: 'lazyRelease' }], logSeverityLevel: 3,
    externalData: [{ path: 'ben3.bin', data: await CutoutStore.read() }],
  });
}

// One picture at a time: the runtime can't run two. After a failure the model loads anew.
let queue = Promise.resolve();
export function cutout(blob) {
  const job = queue.then(() => run(blob));
  queue = job.catch((e) => { if (e.message !== 'too-big') model = null; });
  return job;
}

// → a PNG as big as the picture, or null when the picture already has a transparent background
async function run(blob) {
  const bmp = await createImageBitmap(blob);
  try {
    const { width: w, height: h } = bmp;
    if (w * h > MAX_PIXELS) throw new Error('too-big');
    const g = sheet(w, h);
    g.drawImage(bmp, 0, 0);
    const img = g.getImageData(0, 0, w, h);
    let clear = 0;
    for (let i = 3; i < img.data.length; i += 4) clear += img.data[i] < 128;
    if (clear > 0.01 * w * h) return null;
    const alpha = await findAlpha(await warm(), bmp);
    cleanEdges(img.data, alpha, w, h);
    g.putImageData(img, 0, 0);
    return await g.canvas.convertToBlob({ type: 'image/png' });
  } finally { bmp.close(); }
}

const sheet = (w, h) => {
  const g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  return g;
};

// ---------- the mask ----------

// One look at the whole picture to find the subject, then a close one at just that part.
async function findAlpha(session, bmp) {
  const { width: w, height: h } = bmp;
  const alpha = await look(session, bmp, { x: 0, y: 0, w, h });
  const box = around(alpha, w, h);
  if (!box) return alpha;
  const fine = await look(session, bmp, box);
  alpha.fill(0);
  for (let y = 0; y < box.h; y++) alpha.set(fine.subarray(y * box.w, (y + 1) * box.w), (y + box.y) * w + box.x);
  return alpha;
}

// The box around the subject with some background left around it, or null when there is none.
function around(alpha, w, h) {
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) {
      if (alpha[i] < 25) continue;
      if (x < l) l = x;
      if (x > r) r = x;
      if (y < t) t = y;
      b = y;
    }
  }
  if (r < 0) return null;
  const pad = Math.round(0.08 * Math.max(r - l, b - t)) + 8;
  l = Math.max(0, l - pad); t = Math.max(0, t - pad);
  return { x: l, y: t, w: Math.min(w, r + pad) - l, h: Math.min(h, b + pad) - t };
}

// The mask (0 to 255) of one part of the picture, as big as that part.
async function look(session, bmp, { x, y, w, h }) {
  const g = sheet(SIZE, SIZE);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, SIZE, SIZE);
  g.drawImage(bmp, x, y, w, h, 0, 0, SIZE, SIZE);
  const px = g.getImageData(0, 0, SIZE, SIZE).data, n = SIZE * SIZE;
  const input = new Float32Array(3 * n);
  for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) input[c * n + i] = px[i * 4 + c] / 255;
  // It gives three possible masks and how sure it is of each.
  const { masks, scores } = await session.run({ images: new ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) });
  const all = await masks.getData(), marks = await scores.getData(); masks.dispose(); scores.dispose();
  const best = marks.indexOf(Math.max(...marks)) * n;
  for (let i = 0; i < n; i++) {
    const p = all[best + i];
    // The faintest haze and the last bit of see-through are the model's doubt, not the picture's.
    const a = (p - 0.02) / 0.96;
    px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = a * 255;
    px[i * 4 + 3] = 255;
  }
  g.putImageData(new ImageData(px, SIZE, SIZE), 0, 0);
  const full = sheet(w, h);
  full.drawImage(g.canvas, 0, 0, w, h);
  const big = full.getImageData(0, 0, w, h).data, alpha = new Uint8ClampedArray(w * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = big[i * 4];
  return alpha;
}

// ---------- the edges ----------

// A half-covered edge pixel still carries the old background's colour and would show as a pale or
// dark rim. Its own colour is worked out from the subject and the background nearby (Forte 2021,
// "Approximate Fast Foreground Colour Estimation"). Solid pixels keep theirs, and so does the mask.
function cleanEdges(px, alpha, w, h) {
  const STRIP = 512;
  // Read from a copy: the strips overlap, and each has to see the original colours.
  const src = px.slice();
  for (let y = 0; y < h; y += STRIP) {
    const pad = 2 * 24 + 2 * 4, y0 = Math.max(0, y - pad), y1 = Math.min(h, y + STRIP + pad), n = (y1 - y0) * w;
    const a = new Float32Array(n);
    let soft = false;
    for (let i = 0; i < n; i++) { const v = alpha[y0 * w + i]; a[i] = v / 255; soft = soft || (v > 0 && v < 255); }
    const from = (y - y0) * w, to = (Math.min(h, y + STRIP) - y0) * w, at = y0 * w * 4;
    const colours = soft ? [0, 1, 2].map((c) => {
      const image = new Float32Array(n);
      for (let i = 0; i < n; i++) image[i] = src[at + i * 4 + c];
      return subject(image, subject(image, null, a, w, 24), a, w, 4).F;
    }) : null;
    for (let i = from; i < to; i++) {
      const v = alpha[y0 * w + i], p = at + i * 4;
      if (!v) px[p] = px[p + 1] = px[p + 2] = 0;
      else if (v < 255) for (let c = 0; c < 3; c++) px[p + c] = colours[c][i];
      px[p + 3] = v;
    }
  }
}

function subject(image, guess, a, w, r) {
  const n = image.length, f = guess ? guess.F : image, b = guess ? guess.B : image;
  const fa = new Float32Array(n), ba = new Float32Array(n);
  for (let i = 0; i < n; i++) { fa[i] = f[i] * a[i]; ba[i] = b[i] * (1 - a[i]); }
  const near = blur(a, w, r), F = blur(fa, w, r), B = blur(ba, w, r);
  for (let i = 0; i < n; i++) {
    F[i] /= near[i] + 1e-5;
    B[i] /= 1 - near[i] + 1e-5;
    F[i] = Math.min(255, Math.max(0, F[i] + a[i] * (image[i] - a[i] * F[i] - (1 - a[i]) * B[i])));
  }
  return { F, B };
}

// The average of the (2r + 1)² pixels around each one; at the borders, of those that exist.
function blur(src, w, r) {
  const h = src.length / w, tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let sum = 0, count = 0;
    for (let x = 0; x < Math.min(r, w); x++) { sum += src[o + x]; count++; }
    for (let x = 0; x < w; x++) {
      if (x + r < w) { sum += src[o + x + r]; count++; }
      if (x - r > 0) { sum -= src[o + x - r - 1]; count--; }
      tmp[o + x] = sum / count;
    }
  }
  const sums = new Float64Array(w);
  let count = 0;
  for (let y = 0; y < Math.min(r, h); y++) { for (let x = 0; x < w; x++) sums[x] += tmp[y * w + x]; count++; }
  for (let y = 0; y < h; y++) {
    if (y + r < h) { for (let x = 0; x < w; x++) sums[x] += tmp[(y + r) * w + x]; count++; }
    if (y - r > 0) { for (let x = 0; x < w; x++) sums[x] -= tmp[(y - r - 1) * w + x]; count--; }
    for (let x = 0; x < w; x++) out[y * w + x] = sums[x] / count;
  }
  return out;
}
