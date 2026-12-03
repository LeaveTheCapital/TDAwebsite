import { type DashedGlyphDefinition } from "../glyphs.ts";
import { dashedDefinitionsByLetter } from "./core-geometry.ts";
import { createCoreGreyOutlineRenderer } from "./core-grey-outline.ts";
import { createCoreRenderer, type FontRenderer } from "./core-renderer.ts";

interface FontDefinition {
  id: string;
  label: string;
  dashedDefinitions: Partial<Record<string, DashedGlyphDefinition>>;
  createRenderer(context: CanvasRenderingContext2D): FontRenderer;
}

export const fonts: readonly FontDefinition[] = [
  { id: "core", label: "core", dashedDefinitions: {}, createRenderer: createCoreRenderer },
  { id: "core-grey-outline", label: "Core-Grey-Outline", dashedDefinitions: {}, createRenderer: createCoreGreyOutlineRenderer },
  { id: "dashed", label: "dashed", dashedDefinitions: dashedDefinitionsByLetter, createRenderer: createCoreRenderer },
];

export function getFont(id: string | null) {
  return fonts.find((font) => font.id === id) ?? fonts[0];
}
