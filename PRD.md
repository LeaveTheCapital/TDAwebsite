# Core-Grey-Outline font

## Goal

Add a selectable Core-Grey-Outline font with Core's finished glyph shapes and outline animation. Its outline stays grey. Its fill uses Core's outline colours and fades in uniformly across each glyph as that glyph animates.

## Task 1

- [x] Implement and verify the complete font.
- Dependencies: none.
- Preserve all supported Core letters, numbers, punctuation, counters, and travelling A markers.
- Keep the new font's rendering in its own module. Share Core geometry and timing through a renderer interface. Keep font-name branches out of Core animation code.
- Expose the font in the Font selector and through `?font=core-grey-outline`. Preserve existing Core and dashed selection and fallback behaviour.
- Fade the entire fill uniformly from transparent to opaque during animation. Repainting must not accumulate opacity or leave trails. Keep counters and openings transparent.
- Preserve restart, text editing, wrapping, stroke width, song timing, and completion behaviour.
- Verify representative straight, curved, countered, custom, and marked glyphs in the browser. Save visual evidence of intermediate and final frames.
- Run `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:unit`.
- Add focused tests that can verify fill, contour, or font registration behaviour. Use browser tests to capture visual evidence for review.

## Architecture checkpoint

Compare copying Core's animation classes with adding a renderer interface to the existing animations. Prefer the renderer interface so both fonts use Core's geometry and timing. Define its types and methods before implementation.

- Read `font.md`, trace custom glyphs and completion scheduling, and decide how the animations call the renderer before implementation.
- Assign font rendering and animation integration to one implementer. The parent agent reviews and verifies the result.
- Keep one writer for source changes. Keep each glyph's rendering state separate.
- Complete the font and selector together to avoid temporary font APIs and incomplete selector states.

## Delivery

Run this iteration in the current conversation. Keep `progress.txt` current. Do not commit, push, or publish.
