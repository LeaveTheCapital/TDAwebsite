import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type DeclarativeStroke, type NormalizedPoint, aDefinition } from "../src/glyphs.ts";
import { coreDefinitionsByLetter, coreProportions, getCoreGlyphDefinition } from "../src/fonts/core-geometry.ts";
import { fonts, getFont } from "../src/fonts/index.ts";

function endpoint(stroke: DeclarativeStroke, end: boolean): NormalizedPoint {
  if (stroke.kind !== "arc") return end ? stroke.to : stroke.from;
  const angle = end ? stroke.endAngle : stroke.startAngle;
  return [
    stroke.centre[0] + stroke.radius[0] * Math.cos(angle),
    stroke.centre[1] + stroke.radius[1] * Math.sin(angle),
  ];
}

function samePoint(a: NormalizedPoint, b: NormalizedPoint) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-8;
}

void describe("font registration", () => {
  void it("selects each font and falls back to Core for unknown URL values", () => {
    assert.equal(getFont("core-grey-outline").label, "Core-Grey-Outline");
    assert.equal(getFont("dashed").id, "dashed");
    assert.equal(getFont(null).id, "core");
    assert.equal(getFont("unknown").id, "core");
    assert.equal(new Set(fonts.map((font) => font.id)).size, fonts.length);
  });

  void it("keeps dashed definitions separate from the two Core renderers", () => {
    assert.equal(getFont("dashed").dashedDefinitions.A?.bars.length, 16);
    assert.equal(getFont("core").dashedDefinitions.A, undefined);
    assert.equal(getFont("core-grey-outline").dashedDefinitions.A, undefined);
  });
});

void describe("Core fill contours", () => {
  void it("reuses the existing declarative geometry", () => {
    assert.equal(getCoreGlyphDefinition("A", 100, 2), aDefinition);
    for (const [letter, definition] of Object.entries(coreDefinitionsByLetter)) {
      assert.equal(getCoreGlyphDefinition(letter, 100, 2), definition);
    }
    assert.equal(getCoreGlyphDefinition(" ", 100, 2), undefined);
    assert.equal(getCoreGlyphDefinition("?", 100, 2), undefined);
  });

  void it("provides closed contours for every supported letter, number, and punctuation mark", () => {
    for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123'’,-Æ") {
      const definition = getCoreGlyphDefinition(letter, 100, 2);
      assert.ok(definition, letter);
      assert.ok(definition.pixelContract.required.length > 0, letter);
      assert.ok(definition.pixelContract.forbidden.length > 0, letter);
      let start = endpoint(definition.strokes[0], false);
      let previous = start;
      for (const stroke of definition.strokes) {
        const from = endpoint(stroke, false);
        if (!samePoint(from, previous)) {
          assert.ok(samePoint(previous, start), `${letter}: contour closes before the next one starts`);
          start = from;
        }
        previous = endpoint(stroke, true);
      }
      assert.ok(samePoint(previous, start), `${letter}: final contour closes`);
    }
  });

  void it("uses the custom animation proportions and stroke width for travelling As", () => {
    const thin = getCoreGlyphDefinition("Æ", 100, 2);
    const thick = getCoreGlyphDefinition("Æ", 100, 8);
    assert.ok(thin && thick);
    assert.deepEqual(thin.strokes.slice(0, 8), thick.strokes.slice(0, 8));
    assert.notDeepEqual(thin.strokes.slice(8), thick.strokes.slice(8));
    const topLeft = thin.strokes[8];
    assert.equal(topLeft.kind, "line");
    assert.equal(topLeft.from[0], 0.5 - 2 / 100 / 2);
    assert.equal(topLeft.to[0], (1 - coreProportions.aTopWidth) / 2);
    assert.deepEqual(getCoreGlyphDefinition("æ", 100, 2), thin);
  });
});
