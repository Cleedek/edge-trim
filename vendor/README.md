Background removal (lib/cutout.js). `tools/convert-model.py` makes the model's files.

- `ben3/ben3.onnx`: what the model (BEN3 by Prama LLC) computes, without its numbers. `ben3/LICENSE.txt` (MIT + Meta's DINOv3 License) has to stay with it, here and on the server.
- `onnxruntime/`: ONNX Runtime Web, unmodified (see VERSIONS.txt).
- The numbers (199 MB, `dist/cutout-data/`, not in git) are on data.cleedek.com (`tools/wrangler.jsonc`). People download them on request (lib/cutout-store.js), and each part has to match its checksum in lib/cutout-files.js.

Not used: ISNet. Its weights have no licence (checked 2026-12-25, github.com/xuebinqin/DIS issue 150).

Before a release:
- Add `vendor` to the packaging command in CHROMEWEBSTORE.md, and mention the optional download in the listing and privacy texts.
- Translate the new texts (only English and Czech so far).
