export interface GlyphLayout {
  letter: string;
  x: number;
  y: number;
  size: number;
}

export interface FontRenderer {
  readonly context: CanvasRenderingContext2D;
  reset(glyphs: GlyphLayout[], lineWidth: number): void;
  drawFrame(letterIndex: number, draw: () => number): void;
  flush(): void;
}

export function createCoreRenderer(context: CanvasRenderingContext2D): FontRenderer {
  return {
    context,
    reset() {},
    flush() {},
    drawFrame(_letterIndex, draw) {
      draw();
    },
  };
}
