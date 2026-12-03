import { type DeclarativeStroke, type NormalizedPoint } from "../glyphs.ts";
import { coreProportions, getCoreDColours, getCoreGlyphDefinition } from "./core-geometry.ts";
import { type FontRenderer, type GlyphLayout } from "./core-renderer.ts";

export const coreGreyOutlineColour = "#808080";

function strokeEndpoint(stroke: DeclarativeStroke, end: boolean): NormalizedPoint {
  if (stroke.kind !== "arc") return end ? stroke.to : stroke.from;
  const angle = end ? stroke.endAngle : stroke.startAngle;
  return [
    stroke.centre[0] + Math.cos(angle) * stroke.radius[0],
    stroke.centre[1] + Math.sin(angle) * stroke.radius[1],
  ];
}

export function createCoreGlyphPath(strokes: DeclarativeStroke[]) {
  const path = new Path2D();
  let previous: NormalizedPoint | undefined;
  for (const stroke of strokes) {
    const start = strokeEndpoint(stroke, false);
    if (!previous || Math.hypot(start[0] - previous[0], start[1] - previous[1]) > 1e-8) {
      if (previous) path.closePath();
      path.moveTo(...start);
    }
    switch (stroke.kind) {
      case "line":
        path.lineTo(...stroke.to);
        break;
      case "arc":
        path.ellipse(...stroke.centre, ...stroke.radius, 0, stroke.startAngle, stroke.endAngle, stroke.anticlockwise);
        break;
      case "bezier":
        path.bezierCurveTo(...stroke.control1, ...stroke.control2, ...stroke.to);
        break;
    }
    previous = strokeEndpoint(stroke, true);
  }
  path.closePath();
  return path;
}

interface FilledGlyph {
  layout: GlyphLayout;
  path: Path2D;
  colour: string | CanvasGradient;
  progress: number;
}

export function createCoreGreyOutlineRenderer(target: CanvasRenderingContext2D): FontRenderer {
  const outlineCanvas = document.createElement("canvas");
  const context = outlineCanvas.getContext("2d", { willReadFrequently: true });
  const greyCanvas = document.createElement("canvas");
  const grey = greyCanvas.getContext("2d");
  if (!context || !grey) throw new Error("A 2D canvas is required to draw the font.");
  let filledGlyphs: (FilledGlyph | undefined)[] = [];
  let dirty = false;

  function paint() {
    target.save();
    target.resetTransform();
    target.clearRect(0, 0, target.canvas.width, target.canvas.height);
    target.restore();
    for (const glyph of filledGlyphs) {
      if (!glyph || glyph.progress <= 0) continue;
      target.save();
      target.translate(glyph.layout.x, glyph.layout.y);
      target.scale(glyph.layout.size, glyph.layout.size);
      target.globalAlpha = glyph.progress;
      target.fillStyle = glyph.colour;
      target.fill(glyph.path, "evenodd");
      target.restore();
    }
    if (!grey) return;
    grey.clearRect(0, 0, greyCanvas.width, greyCanvas.height);
    grey.globalCompositeOperation = "source-over";
    grey.drawImage(outlineCanvas, 0, 0);
    grey.globalCompositeOperation = "source-in";
    grey.fillStyle = coreGreyOutlineColour;
    grey.fillRect(0, 0, greyCanvas.width, greyCanvas.height);
    target.save();
    target.resetTransform();
    target.drawImage(greyCanvas, 0, 0);
    target.restore();
  }

  return {
    context,
    reset(glyphs, lineWidth) {
      dirty = false;
      outlineCanvas.width = target.canvas.width;
      outlineCanvas.height = target.canvas.height;
      greyCanvas.width = target.canvas.width;
      greyCanvas.height = target.canvas.height;
      context.setTransform(target.getTransform());
      context.lineCap = target.lineCap;
      context.lineWidth = lineWidth;
      filledGlyphs = glyphs.map((layout) => {
        const definition = getCoreGlyphDefinition(layout.letter, layout.size, lineWidth);
        if (!definition) return undefined;
        let colour: string | CanvasGradient = definition.colour;
        if (layout.letter === "D") {
          const inner = getCoreDColours(layout.size * coreProportions.secondStageDistance);
          const outer = getCoreDColours(layout.size).outer;
          const gradient = target.createLinearGradient(layout.x, layout.y, layout.x + layout.size, layout.y);
          gradient.addColorStop(0, inner.stem);
          gradient.addColorStop(coreProportions.dInnerStem, inner.stem);
          gradient.addColorStop(0.5, inner.curve);
          gradient.addColorStop(1, outer);
          colour = gradient;
        }
        return {
          layout,
          path: createCoreGlyphPath(definition.strokes),
          colour,
          progress: 0,
        };
      });
    },
    drawFrame(letterIndex, draw) {
      const progress = draw();
      const glyph = filledGlyphs[letterIndex];
      if (glyph) glyph.progress = Math.max(glyph.progress, Math.min(1, Math.max(0, progress)));
      dirty = true;
    },
    flush() {
      if (!dirty) return;
      paint();
      dirty = false;
    },
  };
}
