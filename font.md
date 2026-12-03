# Animated font style guide

## Core style

The font is an uppercase, sans-serif, outlined block font. Letters are always
capitals. Numbers use the same visual language.

Punctuation may use a different historical style when explicitly requested.
The apostrophe is a deliberate serif exception, but it remains a closed,
outlined block contour rather than a centreline stroke.

In phrase text, `æ` and `Æ` are authoring markers for an A whose crossbar
travels in from the left edge of its wrapped row. They render as an A rather
than as the Æ ligature. A plain `A` uses the standard declarative contour
animation. Marked As animate one at a time from left to right within a row;
each row runs its own sequence simultaneously.

Each visible stem, arm, bar, bowl, or diagonal has thickness. Canvas strokes
trace the boundaries of that thick shape; they do not represent a thin line
through its centre. This is sometimes called an outline font, block font, or
contour font.

User descriptions such as "two vertical lines", "a diagonal", or "a curve"
describe the major parts of the glyph's silhouette. They must not be
implemented as isolated one-pixel or `ctx.lineWidth`-wide centreline strokes.

## Contour rules

- Every final glyph must have a fully closed perimeter. The last point of a
  contour must connect to its first point with no gaps.
- Open-looking characters such as C, 3, and S still have a closed boundary:
  trace the outside edge, cross the terminal cap, return along the inside
  edge, and close the other terminal cap.
- Enclosed counters in characters such as B, D, O, P, Q, R, and 0 have their
  own closed inner contours.
- Thick joined forms such as M, N, V, W, X, Y, and Z must be drawn as closed
  polygons around their arms and joins, not as intersecting centre lines.
- Adjacent contour segments must share exact endpoints. Do not rely on line
  caps, antialiasing, or visual overlap to hide a gap.
- Contours must not cross, overlap, or continue through another contour unless
  the user explicitly requests crossing lines. At a join, trim the incoming
  contours and merge their boundaries into one continuous outline with no
  internal seam. For example, a Q tail replaces the intersected portions of
  the inner and outer bowl contours instead of being drawn over complete
  circles.
- Keep stroke thickness visually consistent with existing outlined glyphs.
  Use B, C, E, O, and S in `src/glyphs.ts` as reference geometry.
- The finished contour is the authority. Animation may progressively reveal
  it or morph into it, but the final frame must obey all of these rules.

## Geometry and implementation

Define reusable geometry in normalized glyph coordinates, where `[0, 0]` is
the top-left and `[1, 1]` is the bottom-right of the glyph box.

Prefer `GlyphDefinition` and ordered declarative strokes. Order each contour
so it can be followed continuously around the shape. Use separate ordered
contours for holes. Custom animation classes are appropriate when the user
specifically requests moving geometry, but their final geometry must still be
a closed outlined shape.

When the user asks for an adjustable angle, width, or proportion, expose one
clearly named constant and derive all related coordinates from it.

Every glyph definition must include a pixel contract:

- `required` points cover outer edges, inner edges, joins, and terminal caps.
- `forbidden` points cover counters, openings, and nearby empty space.
- Include points that would expose a missing closure or an accidental
  centreline implementation.

Before handing off a glyph change, run the repository's typecheck, lint, and
build checks. Run browser tests only when the task calls for them or when the
change needs browser-level visual evidence.

## Alternative font styles

### Core-Grey-Outline

Core-Grey-Outline uses Core's glyph shapes and outline animation. The outline
is always `#808080`. The fill uses Core's outline colours. The whole fill fades
uniformly from transparent to opaque as the glyph animates. Counters remain
transparent. D's fill blends its Core stem and curve colours.

Choose **Core-Grey-Outline** in the Font selector or use
`tda.html?font=core-grey-outline`.

`src/fonts/index.ts` registers the fonts. Each font provides a `FontRenderer`
defined in `src/fonts/core-renderer.ts`. The animations draw to its `context`.
`reset` receives the glyph layout and line width. `drawFrame` calls the glyph's
drawing callback, which returns its normalized progress.
Core draws directly to the display canvas. `src/fonts/core-grey-outline.ts`
uses a separate outline canvas and repaints the fill at its current opacity on
each frame.
`src/fonts/core-geometry.ts` defines the shared finished contours and custom
glyph proportions. Implement new rendering styles through `FontRenderer`.
Keep font-name conditions out of Core's animation classes.

### lined / dashed Capitals
Each Letter is the same shape as the core style. All letters are uppercase. However, they are all made of horizontal lines only.
For Example the capital T would have say 3 horizontal longer lines for the top bar, and then say 7 shorter horizontal lines for the stick.
Initially these can be eacy of a solid colour and we'll set it up so that all the horizontal lines for each letter are animated, by them being
drawn from left to rigth, all at the same time initially. and all at the same speed, so that the longer lines take longer to finish than
the shorter lines. 
Initial colour can be the same luminous green used on the dice.

### 7 segment style
Old fashioned 7 segment font.
exmaple font here, installed in windows. https://www.dafont.com/seven-segment.font
