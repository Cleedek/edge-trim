// Edge Trim: the data for removing backgrounds. Too big for the package, so it's downloaded only when
// someone asks for it, once, and kept in the extension's own storage. It's nothing but numbers: all the
// code, and the steps the numbers go through, are in the package. Each part has to match its checksum.
// Shared by the popup (reading, state) and the background worker (downloading).
(function (root) {
  'use strict';

  const BASE = 'https://data.cleedek.com/edge-trim/';
  const PARTS = root.CUTOUT_FILES; // lib/cutout-files.js
  const sum = (list, key) => list.reduce((n, p) => n + p[key], 0);
  const PACKED = sum(PARTS, 'packed'), SIZE = sum(PARTS, 'size'); // to download, on the disk
  const STALL = 30000; // no data for this long: the connection is gone

  const folder = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('cutout', { create: true });
  // The name is the checksum, so parts of an older version are never mistaken for the current ones.
  const nameOf = (part) => part.sha.slice(0, 16);

  async function saved(dir, part) {
    try {
      const file = await (await dir.getFileHandle(nameOf(part))).getFile();
      return file.size === part.size ? file : null;
    } catch (e) { return null; }
  }

  // How much of the download is already here, in bytes; all of it is PACKED.
  async function done() {
    const dir = await folder();
    const have = await Promise.all(PARTS.map((p) => saved(dir, p)));
    return sum(PARTS.filter((p, i) => have[i]), 'packed');
  }

  // Goes on where an interrupted download ended. Throws 'no-space', 'no-connection' or an AbortError.
  async function download(signal, onProgress) {
    const dir = await folder();
    const known = new Set(PARTS.map(nameOf));
    for await (const name of dir.keys()) if (!known.has(name)) await dir.removeEntry(name);
    let ready = await done();
    onProgress(ready);
    const { quota, usage } = await navigator.storage.estimate();
    if (quota - usage < SIZE * (1 - ready / PACKED) * 1.1) throw new Error('no-space');
    for (const part of PARTS) {
      if (await saved(dir, part)) continue;
      const bytes = await fetchPart(part, signal, (n) => onProgress(ready + n));
      signal.throwIfAborted();
      try {
        // The file appears under its name only once it's closed, so a half-written one never counts.
        const out = await (await dir.getFileHandle(nameOf(part), { create: true })).createWritable();
        await out.write(bytes);
        await out.close();
      } catch (e) { throw e.name === 'QuotaExceededError' ? new Error('no-space') : e; }
      ready += part.packed;
      onProgress(ready);
    }
    // Asks Chrome not to clear it when the disk gets full. If it does, the download is offered again.
    await navigator.storage.persist?.().catch(() => {});
  }

  async function fetchPart(part, signal, onProgress) {
    for (let attempt = 1; ; attempt++) {
      try { return await tryPart(part, signal, onProgress); }
      catch (e) {
        signal.throwIfAborted();
        if (attempt === 3) throw new Error('no-connection', { cause: e });
        await new Promise((r) => setTimeout(r, 1000 * attempt));
      }
    }
  }

  async function tryPart(part, signal, onProgress) {
    const stalled = new AbortController();
    let timer;
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => stalled.abort(), STALL); };
    alive();
    try {
      const res = await fetch(`${BASE}${nameOf(part)}.bin.gz`, { signal: AbortSignal.any([signal, stalled.signal]), credentials: 'omit', cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const chunks = [];
      let n = 0;
      for await (const chunk of res.body) {
        chunks.push(chunk);
        n += chunk.length;
        if (n > part.packed) throw new Error('too long');
        alive();
        onProgress(n);
      }
      const bytes = await new Response(new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (sha !== part.sha) throw new Error('damaged');
      return bytes;
    } finally { clearTimeout(timer); }
  }

  async function remove() {
    const all = await navigator.storage.getDirectory();
    await all.removeEntry('cutout', { recursive: true }).catch((e) => { if (e.name !== 'NotFoundError') throw e; });
  }

  // All the numbers in one piece.
  async function read() {
    const dir = await folder(), all = new Uint8Array(SIZE);
    let at = 0;
    for (const part of PARTS) {
      const file = await saved(dir, part);
      if (!file) throw new Error('no-data');
      all.set(new Uint8Array(await file.arrayBuffer()), at);
      at += part.size;
    }
    return all;
  }

  // Whether this computer can do it at all, asked before anyone downloads anything.
  // The numbers have 16 bits, which the graphics chip has to know too.
  async function usable() {
    const gpu = await navigator.gpu?.requestAdapter().catch(() => null);
    return !!gpu && !gpu.info?.isFallbackAdapter && gpu.features.has('shader-f16');
  }

  root.CutoutStore = { PACKED, SIZE, done, download, remove, read, usable };
})(globalThis);
