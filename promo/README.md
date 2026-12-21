# Promo video

A 71-second launch video for Cheatsheet Workbench (in Chinese), made in code with [Remotion](https://www.remotion.dev). Every screen in it is the real workbench with its Chinese interface: a script drives it in Chrome and records each step.

| Time | Scene | Shows |
|---|---|---|
| 0–6 s | Hook | 「还在担心 cheatsheet」 + a slot-machine line: 不知道怎么写？→ 不知道删什么？→ 塞不进一页？; the product name lands on the drum drop |
| 6–14 s | Claude drafts | the repo's prompt kit (CLAUDE.md, one prompt per stage in prompts/, the writing guide) as a file tree; each file lights up as Claude runs that stage, ending at the workbench at 1.03 / 1 页 |
| 14–47 s | Workbench, one continuous take | the red meter and the spill → drag and 划掉 → 双击 and 扩大选区 to a whole problem → 加字: click a spot, type a note in → 高亮, 字色, 加粗 → 预览删后 → 0.99, 刚好一页 |
| 47–53 s | Hand-off | 复制清单 → Claude applies the marks with prompts/05-apply-marks.md; 对不上的标记：0 |
| 53–58 s | Export | the real one-page PDF, with prompts/06-export.md |
| 58–65 s | Showcase | 成品范例展示: a real finished two-page exam cheatsheet (Letter, front and back); the camera pushes into one corner so the detail is readable |
| 65–71 s | Outro | name, one line, the repo URL |

## Make it

```bash
cd promo
npm install
sh capture/build-demo.sh      # the English demo content at 5.85pt with the Chinese UI, so it starts 0.03 page over
npm run capture               # drives the workbench, writes public/shots/ and src/shots.json
pdftoppm -r 400 -jpeg your-cheatsheet.pdf public/final/page   # the two pages for the Showcase scene (not in the repo)
npm run music                 # synthesises the 70.8 s music bed, public/music/bed.wav (needs numpy)
npm run studio                # preview and tweak in Remotion Studio
npm run render                # out/promo.mp4
```

The capture uses your installed Google Chrome (`CHROME=/path/to/chrome` to change it).

If rendering fails with `Target closed` and `icudtl.dat not found in bundle`, Remotion's bundled Chrome can't start on your Mac. Render with another headless shell, for example Playwright's:

```bash
REMOTION_BROWSER=~/Library/Caches/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-mac-arm64/chrome-headless-shell npm run render
```

## Where to change things

- **Timing**: `src/scenes/Edit.tsx` has the frame numbers for every click (30 fps) in `T`, the events, and the camera keyframes. Every other scene has a `*_LEN` and its own timings.
- **Words**: the captions are `<Caption>` lines in each scene; wrap a word in `*stars*` to colour it. The labels next to the cursor are the `tag` field of each event (`icon: true` puts the real button, cut out of the screenshot, inside the label).
- **Language**: `--lang zh` in `capture/build-demo.sh` sets the workbench UI; switch it to `en` and re-capture for English footage (the captions then need translating too).
- **What gets clicked**: `capture/capture.mjs` (`STRIKES`, `GROW_CUTS`, `HIGHLIGHT`, `COLOUR`). Re-run the capture after changing it.
- **Look**: `src/theme.ts` (fonts, colours, the one easing curve; Chinese falls back to PingFang SC). The window, camera, cursor and click ripples are in `src/components/Screen.tsx`.

## Editing choices

- Open on the promise, not a logo; one story (too long → cut → fits → print), not a tour of every button.
- Hard cuts only, and every scene is a whole number of beats (18 frames at 100 BPM), so each cut lands on the music. The workbench part is one continuous take, so the camera moves instead of cutting.
- The camera eases with one curve, settles before each caption, and keeps the subject above the caption area. Deep zoom only for the meter.
- Every click gets a label next to the cursor naming what was pressed; when the button is off-frame, the label stays at the frame edge.
- Captions stay up at least 0.6 s per word. The result ("It fits.") is held longer than the build-up.
- Sound: soft clicks on clicks, one ding when the meter turns green, and a quiet lo-fi bed (about −26 dBFS in the mix). The music is synthesised by `music/make_music.py` (no samples), so there is nothing to license; drums and bass come in on the frame the product name appears.
- The cursor is drawn at screen size, so it does not balloon when the camera zooms in.

Sound effects in `public/sfx/` are from Remotion's sample library (remotion.media). Remotion is free for individuals; companies may need a [license](https://www.remotion.dev/license).
