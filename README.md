# Edge Trim

[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-7c3aed)](LICENSE)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/cleedek)

A Chrome extension (also Edge, Brave, Arc) that crops transparent pictures right to the edge of what's in them. Made for cut-out photos and logos exported with too much empty space around them, which makes consistent positioning painful.

The code is public so anyone can check what the extension does. It is plain JavaScript with no build step: what you read here is exactly what runs in your browser. Only *Remove background* uses anything else: ONNX Runtime and the BEN3 model, both in `vendor`. Same family as [Subtitle Overlay](https://github.com/Cleedek/subtitle-overlay).

## Use it

- **In the popup:** drop pictures, click to choose files, or paste a copied picture (⌘V / Ctrl+V). Each one gets Copy and Download; several at once get "Download all".
- **On a web page:** right-click a picture → *Trim and copy image* or *Trim and save image*. A small note at the bottom of the page says what happened.
- **On a download link:** right-click a site's "Download" link → *Trim and download linked image*. Handy when the picture on the page is a small or watermarked preview and the full one sits behind the link. The file keeps the name the site gives it. If the link leads to a page with a countdown first, there's no picture to trim yet: download as usual with *Trim downloaded pictures* on.
- **The preview** (popup, once there's a picture): one large picture with three views. *Result* is the trimmed file. *Compare* lays the original over it at the same scale, with a slider between before and after; + and − in the corner (or a pinch on the trackpad) zoom, and dragging outside the slider then moves the picture, like a map. *Shadow* adds a drop shadow. With several pictures, arrows go through them and the list under the preview picks one.
- **Shadow** (the third view, or *Add shadow* before there's a picture; the popup always opens on *Result*): a shadow made from each picture's own outline, also for a picture with nothing to trim. Until you add a picture, the looks are shown on a sample ball, lit from the side the shadow's light comes from. A picture with a background gets a shadow around its whole rectangle, unless *Remove background* is on. The picture shows large with its shadow (with several, arrows on it go through them); the dots on it switch the background it sits on (white, grey, black, transparent), only for looking, since the file is always transparent. Start from one of five looks (Soft, Strong, Floating, Above, Side), drawn on your picture or, with several, on the sample ball, and open *Advanced shadow settings* for the type (on a surface, floating, classic), where the light comes from, the colour (six to pick from, or a hex code), intensity, softness and distance. The previews follow every slider, and the large one stays in view while you scroll the settings. *Save to My shadows*, at the end of the settings, asks for a name and keeps the look as a tile under *My shadows* (up to five, each with a small x to remove it; the same name replaces it). Copy, Download and "Download all" then give the picture with its shadow, cropped to where the shadow ends; the large preview has its own *Download with shadow* and *Copy* under it, for the picture it shows. In *Result* and *Compare* they give the picture without the shadow. The look you picked is remembered. No AI: the shadow is drawn from the outline, on this computer.
- **Open in a tab** (popup link) for bigger batches.
- **Language** (popup, at the bottom): the interface comes in 51 languages, the same as Subtitle Overlay's: English, Czech, Slovak, German, French, Spanish, Vietnamese, Simplified and Traditional Chinese, Italian, Portuguese, Polish, Ukrainian, Russian, Bulgarian, Serbian, Slovenian, Lithuanian, Latvian, Estonian, Catalan, Hungarian, Dutch, Swedish, Danish, Norwegian, Finnish, Greek, Turkish, Romanian, Croatian, Japanese, Korean, Thai, Indonesian, Malay, Filipino, Hindi, Bengali, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Amharic, Swahili, Mongolian, Hebrew, Arabic and Persian (the last three right to left). It follows the browser unless you pick one. Each language is one file in `lib/locales`, keyed by the English text, and only the one in use is loaded.
- **Appearance** (popup, under the language): the same as the browser (default), dark, or light. The note on a web page doesn't follow it: it always takes the opposite look of the page under it, light on a dark page and dark on a light one, so it stands out.
- **Trim downloaded pictures** (popup switch, off by default): every PNG, WebP, AVIF or GIF you download from a website is replaced by a trimmed copy, with the "Nearly invisible pixels" and "Padding" settings you have chosen. It reacts to the finished download, not to the site's button, so it also works after a countdown or a captcha (which you still get through yourself). A note on the page says what happened.

The result is always a lossless PNG with the original name: `logo.png` stays `logo.png`, `photo.webp` becomes `photo.png`. If a file with that name is already in Downloads, the browser adds a number, for example `logo (1).png`.

**Fake transparency:** many stock and AI pictures have the grey-and-white checkerboard painted in as ordinary opaque pixels. When the picture's outer edge follows such a pattern, rows and columns holding nothing but the pattern are cut away too, with a 1 px safety margin. Pixels are never changed: the pattern left in the corners of the box stays.

## Fine-tune trimming

Rarely needed, so it's a closed row under *Trimming*. Closed, it says what differs from the default.

### Nearly invisible pixels

| Choice | Counts as empty | For |
| --- | --- | --- |
| Keep (default) | only fully transparent pixels | an exact edge |
| Trim haze | under ~2% opacity (alpha ≤ 5) | haze left by background removal |
| Trim more | under ~10% opacity (alpha ≤ 25) | soft shadows and glow; can eat into the object's own soft edge |
| Custom | under the opacity set on a slider, 1 to 50% | anything in between, checked in *After* |

### Ignore stray spots

A few forgotten pixels far from the picture keep all the space between them and it. This switch (off by default) leaves them out of the crop. A spot is stray only when it's all of these: over 4 to 6% of the picture's longer side away from everything else, under 0.1% of the main part's pixels, and no longer than 1.5% of the longer side. So a dot on an "i", a ™ beside a logo or a line of small text stays.

When spots make a picture noticeably bigger, *Before* circles them and the popup offers to ignore them, also with the switch off. It works in the popup and by right-click, but not for *Trim downloaded pictures*, where the original is replaced before you can check the result.

## Remove background

A switch under the drop area, off until you ask for it. It cuts the subject out of a photo (JPEG too), then trims it with the settings below.

- The first time, *Download* fetches the model's data (199 MB) from data.cleedek.com. It goes on when the popup closes, continues where it stopped, and can be deleted again in the popup. The welcome guide offers it too.
- The [BEN3](https://github.com/PramaLLC/BEN3) model runs on your graphics chip through ONNX Runtime. Pictures are never uploaded.
- It needs WebGPU with 16-bit numbers, and takes pictures up to 24 megapixels. A picture that already has a transparent background is only trimmed.
- It works in the popup and its tab, not by right-click or for *Trim downloaded pictures*.

## Padding

Empty (transparent) space added back around the trimmed picture, the same on all four sides, so a logo doesn't end up flush against the edge. Off by default ("None"). Pick a preset or *Custom* and type a number:

| Unit | Presets | Custom | Good for |
| --- | --- | --- | --- |
| px | 8, 16, 32 | up to 500 | an exact gap, the same on every picture |
| % of the picture's longer side | 2, 5, 10 | up to 50 | small and large pictures that should look alike |

Once there's a picture, the setting moves right under the preview, which shows it in all three views: the solid line is the edge of the file, the dashed one where the trim ended.

The setting is remembered and used everywhere: in the popup, for every picture in a batch, for right-click trimming and for *Trim downloaded pictures*. A picture with nothing to trim still gets its padding in the popup and by right-click, but a download like that stays as it was. With a shadow, the padding goes around the picture and its shadow.

## Limits

- SVG isn't supported (it's a vector), and animated GIF/WebP keep only the first frame.
- A shadow only knows the picture's outline, not the object's shape in 3D. "On a surface" puts the darkest part where the outline comes down lowest, which suits things photographed from the front; for something seen from above at an angle (a box from its corner) the contact with the ground is only approximate.
- JPEG has no transparency, so there's nothing to trim.
- The PNG is re-encoded by the browser, so embedded colour profiles and metadata are dropped.
- Copy from the right-click menu needs a secure (https) page; elsewhere the image is saved instead.
- **Trim downloaded pictures** has to load the picture once more from the same address (an extension can't read your Downloads folder). It only replaces the download when that second copy is byte for byte the same size as the file you got. Otherwise the download stays as it was, for example with links that work only once, or pictures a page hands over and then throws away right away. Animated pictures, JPEGs and pictures with nothing to trim stay as they are too. The trimmed copy always goes to the Downloads folder, even if you picked another folder for the original.

## Privacy

Everything is trimmed on this computer. Nothing is uploaded, no analytics, no accounts. The right-click menu downloads the picture from where the page already loads it, and "Trim downloaded pictures" loads a picture you just downloaded once more from the same address; that's why the extension asks for access to all sites (`<all_urls>`). The access is optional: right after install, a welcome page shows how Edge Trim works on sample photos, and its step 4 explains why the access helps and lets you allow it or leave it for now. With it off, the menu trims only pictures stored on the page's own site; for others, download the picture and drop it into the popup.

## Install while developing

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose this folder.
3. Pin the extension.

Icons: `icons/icon.svg` (128/48/32) and `icons/icon-small.svg` (16), rendered to PNG with headless Chrome.

Store images: templates in `store/src` (the real popup, with the cut-out photo from `store/src/photos`), saved as PNG to `store/images/<lang>` with `node store/render.mjs [lang]` (needs Google Chrome and puppeteer-core). The promo video: `store/video/render-all.sh` (needs ffmpeg too), from the scene in `store/src/video.html` and its timeline in `store/video/timeline.js`. What goes into the store form is in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md).

## Licence

[GPL-3.0](LICENSE). Made by [Cleedek](https://cleedek.com).
