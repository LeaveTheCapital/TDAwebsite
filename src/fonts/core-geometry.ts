import {
  aDefinition,
  apostropheDefinition,
  commaDefinition,
  zeroDefinition,
  oneDefinition,
  twoDefinition,
  threeDefinition,
  bDefinition,
  cDefinition,
  dashedADefinition,
  dashedBDefinition,
  dashedCDefinition,
  dashedDDefinition,
  dashedEDefinition,
  dashedFDefinition,
  dashedGDefinition,
  dashedHDefinition,
  dashedIDefinition,
  dashedJDefinition,
  dashedKDefinition,
  dashedLDefinition,
  dashedMDefinition,
  dashedNDefinition,
  dashedODefinition,
  dashedPDefinition,
  dashedQDefinition,
  dashedRDefinition,
  dashedSDefinition,
  dashedTDefinition,
  dashedUDefinition,
  dashedVDefinition,
  dashedWDefinition,
  dashedXDefinition,
  dashedYDefinition,
  dashedZDefinition,
  eDefinition,
  fDefinition,
  hDefinition,
  hyphenDefinition,
  iDefinition,
  jDefinition,
  kDefinition,
  lDefinition,
  mDefinition,
  nDefinition,
  oDefinition,
  pDefinition,
  qDefinition,
  rDefinition,
  sDefinition,
  uDefinition,
  vDefinition,
  wDefinition,
  xDefinition,
  yDefinition,
  zDefinition,
  type DashedGlyphDefinition,
  type GlyphDefinition,
  type NormalizedPoint,
  type DeclarativeLineStroke,
} from "../glyphs.ts";

export const dashedDefinitionsByLetter: Partial<Record<string, DashedGlyphDefinition>> = {
  A: dashedADefinition,
  B: dashedBDefinition,
  C: dashedCDefinition,
  D: dashedDDefinition,
  E: dashedEDefinition,
  F: dashedFDefinition,
  G: dashedGDefinition,
  H: dashedHDefinition,
  I: dashedIDefinition,
  J: dashedJDefinition,
  K: dashedKDefinition,
  L: dashedLDefinition,
  M: dashedMDefinition,
  N: dashedNDefinition,
  O: dashedODefinition,
  P: dashedPDefinition,
  Q: dashedQDefinition,
  R: dashedRDefinition,
  S: dashedSDefinition,
  T: dashedTDefinition,
  U: dashedUDefinition,
  V: dashedVDefinition,
  W: dashedWDefinition,
  X: dashedXDefinition,
  Y: dashedYDefinition,
  Z: dashedZDefinition,
};

export const coreProportions = {
  tTopHeight: 13 / 45,
  tStemLeft: 0.35,
  dInnerStem: 0.1375,
  dInset: 0.2,
  dInnerRadius: 0.3,
  secondStageDistance: 0.6,
  gOpeningAngle: Math.PI / 6,
  gInnerRadius: 0.32,
  gCrossbarX: 0.5,
  gCrossbarY: 0.48,
  aFootWidth: 0.25,
  aTopWidth: 0.15,
  aCrossbarHeight: 0.5,
};

export const coreDefinitionsByLetter: Partial<Record<string, GlyphDefinition>> = {
  A: aDefinition, B: bDefinition, C: cDefinition, E: eDefinition,
  F: fDefinition, H: hDefinition, I: iDefinition, J: jDefinition,
  K: kDefinition, L: lDefinition, M: mDefinition, N: nDefinition,
  O: oDefinition, P: pDefinition, Q: qDefinition, R: rDefinition,
  S: sDefinition, U: uDefinition, V: vDefinition, W: wDefinition,
  X: xDefinition, Y: yDefinition, Z: zDefinition,
  "'": apostropheDefinition, "’": apostropheDefinition,
  ",": commaDefinition, "-": hyphenDefinition,
  "0": zeroDefinition, "1": oneDefinition, "2": twoDefinition, "3": threeDefinition,
};

export function getCoreDColours(distance: number) {
  return {
    outer: `rgb(150, ${10 + (distance % 255)}, ${10 + ((distance * 2) % 255)})`,
    stem: `rgb(150, ${10 + ((distance * 2) % 255)}, ${50 + ((distance * 3) % 255)})`,
    curve: `rgb(150, ${10 + (distance % 255)}, ${10 + ((distance * 3) % 255)})`,
  };
}

function polygon(id: string, points: NormalizedPoint[]) {
  return points.map((from, index): DeclarativeLineStroke => ({
    id: `${id}-${index}`,
    kind: "line",
    from,
    to: points[(index + 1) % points.length],
  }));
}

export function getCoreGlyphDefinition(
  letter: string,
  size: number,
  lineWidth: number,
): GlyphDefinition | undefined {
  const existing = coreDefinitionsByLetter[letter];
  if (existing) return existing;

  if (letter === "T") {
    const top = coreProportions.tTopHeight;
    const stem = coreProportions.tStemLeft;
    return {
      colour: `rgb(0, ${100 + (size % 255)}, 100)`,
      strokes: polygon("t", [
        [0, 0], [1, 0], [1, top], [1 - stem, top],
        [1 - stem, 1], [stem, 1], [stem, top], [0, top],
      ]),
      pixelContract: {
        required: [[0.5, 0], [0, top], [stem, 0.7], [0.5, 1]],
        forbidden: [[0.1, 0.7], [0.9, 0.7]],
      },
    };
  }

  if (letter === "D") {
    const inset = coreProportions.dInset;
    const stem = coreProportions.dInnerStem;
    const radius = coreProportions.dInnerRadius;
    return {
      colour: getCoreDColours(size * coreProportions.secondStageDistance).curve,
      strokes: [
        { id: "d-top", kind: "line", from: [0, 0], to: [0.5, 0] },
        { id: "d-outer", kind: "arc", centre: [0.5, 0.5], radius: [0.5, 0.5], startAngle: -Math.PI / 2, endAngle: Math.PI / 2 },
        { id: "d-bottom", kind: "line", from: [0.5, 1], to: [0, 1] },
        { id: "d-stem", kind: "line", from: [0, 1], to: [0, 0] },
        { id: "d-inner-top", kind: "line", from: [stem, inset], to: [0.5, inset] },
        { id: "d-inner", kind: "arc", centre: [0.5, 0.5], radius: [radius, radius], startAngle: -Math.PI / 2, endAngle: Math.PI / 2 },
        { id: "d-inner-bottom", kind: "line", from: [0.5, 1 - inset], to: [stem, 1 - inset] },
        { id: "d-inner-stem", kind: "line", from: [stem, 1 - inset], to: [stem, inset] },
      ],
      pixelContract: {
        required: [[0, 0.5], [stem, 0.5], [1, 0.5], [0.8, 0.5]],
        forbidden: [[0.5, 0.5], [0.95, 0.05]],
      },
    };
  }

  if (letter === "G") {
    const opening = coreProportions.gOpeningAngle;
    const inner = coreProportions.gInnerRadius;
    const lowerOpening = Math.asin(inner * 2 * Math.sin(opening));
    const lowerOuter: NormalizedPoint = [0.5 + 0.5 * Math.cos(lowerOpening), 0.5 + 0.5 * Math.sin(lowerOpening)];
    const upperOuter: NormalizedPoint = [0.5 + 0.5 * Math.cos(opening), 0.5 - 0.5 * Math.sin(opening)];
    const upperInner: NormalizedPoint = [0.5 + inner * Math.cos(opening), 0.5 - inner * Math.sin(opening)];
    const lowerInner: NormalizedPoint = [0.5 + inner * Math.cos(opening), 0.5 + inner * Math.sin(opening)];
    const crossbarBottom: NormalizedPoint = [coreProportions.gCrossbarX, lowerInner[1]];
    const crossbarTop: NormalizedPoint = [coreProportions.gCrossbarX, coreProportions.gCrossbarY];
    const crossbarEnd: NormalizedPoint = [lowerOuter[0], crossbarTop[1]];
    return {
      colour: "rgb(20, 160, 180)",
      strokes: [
        { id: "g-outer", kind: "arc", centre: [0.5, 0.5], radius: [0.5, 0.5], startAngle: lowerOpening, endAngle: 2 * Math.PI - opening },
        { id: "g-cap", kind: "line", from: upperOuter, to: upperInner },
        { id: "g-inner", kind: "arc", centre: [0.5, 0.5], radius: [inner, inner], startAngle: 2 * Math.PI - opening, endAngle: opening, anticlockwise: true },
        { id: "g-bar-bottom", kind: "line", from: lowerInner, to: crossbarBottom },
        { id: "g-bar-left", kind: "line", from: crossbarBottom, to: crossbarTop },
        { id: "g-bar-top", kind: "line", from: crossbarTop, to: crossbarEnd },
        { id: "g-bar-right", kind: "line", from: crossbarEnd, to: lowerOuter },
      ],
      pixelContract: {
        required: [[0, 0.5], [0.18, 0.5], [0.5, 0.48], [0.5, 0.66]],
        forbidden: [[0.5, 0.3], [0.95, 0.35]],
      },
    };
  }

  if (letter === "Æ" || letter === "æ") {
    const foot = coreProportions.aFootWidth;
    const topWidth = coreProportions.aTopWidth;
    const left = (1 - topWidth) / 2;
    const right = 1 - left;
    const bar = 1 - coreProportions.aCrossbarHeight;
    const topBottom = bar - topWidth / 2;
    const topStrokeWidth = lineWidth / size;
    const topY = topBottom - (topWidth - topStrokeWidth) / (2 * left);
    return {
      colour: aDefinition.colour,
      strokes: [
        ...polygon("travelling-a", [
          [0, 1], [left, 0], [right, 0], [1, 1],
          [1 - foot, 1], [right, bar], [left, bar], [foot, 1],
        ]),
        ...polygon("travelling-a-top", [
          [0.5 - topStrokeWidth / 2, topY], [left, topBottom],
          [right, topBottom], [0.5 + topStrokeWidth / 2, topY],
        ]),
      ],
      pixelContract: {
        required: [[0, 1], [1, 1], [left, 0], [left, bar]],
        forbidden: [[0.5, 0.8], [0.1, 0.1]],
      },
    };
  }
  return undefined;
}
