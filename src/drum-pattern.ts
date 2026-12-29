export const midiClocksPerQuarterNote = 24;
export const beatsPerBar = 4;
export const midiClocksPerEighthNote = midiClocksPerQuarterNote / 2;
export const drumHitVisiblePulses = midiClocksPerQuarterNote / 4;
export const midiClocksPerBar = midiClocksPerQuarterNote * beatsPerBar;

export const drumNoteNumbers = {
  bass: 36,
  snare: 38,
  lowTom: 43,
  handClap: 39,
  closedHiHat: 42,
  openHiHat: 46,
} as const;

export type DrumInstrument = "bass" | "snare" | "lowTom" | "handClap" | "closedHiHat" | "openHiHat";

export function getDrumInstrument(noteNumber: number): DrumInstrument | undefined {
  switch (noteNumber) {
    case drumNoteNumbers.bass: return "bass";
    case drumNoteNumbers.snare: return "snare";
    case drumNoteNumbers.lowTom: return "lowTom";
    case drumNoteNumbers.handClap: return "handClap";
    case drumNoteNumbers.closedHiHat: return "closedHiHat";
    case drumNoteNumbers.openHiHat: return "openHiHat";
    default: return undefined;
  }
}

export function getMidiDrumState(
  pulse: number,
  lastHits: Partial<Record<DrumInstrument, number>>,
): DrumPatternState {
  const age = (instrument: DrumInstrument) =>
    lastHits[instrument] === undefined ? Infinity : Math.max(0, pulse - lastHits[instrument]);
  const bassAge = age("bass");
  const snareAge = age("snare");
  const lowTomAge = age("lowTom");
  const handClapAge = age("handClap");
  const closedHiHatAge = age("closedHiHat");
  const openHiHatAge = age("openHiHat");
  const closedHiHatHasPriority = closedHiHatAge <= openHiHatAge;
  const hiHatAge = Math.min(closedHiHatAge, openHiHatAge);
  const progress = (hitAge: number) => hitAge < drumHitVisiblePulses
    ? 1 - hitAge / drumHitVisiblePulses : 0;

  return {
    bassDrumHit: bassAge === 0,
    bassDrumHitVisible: bassAge < drumHitVisiblePulses,
    bassBeaterProgress: Number.isFinite(bassAge) ? progress(bassAge) : 0,
    snareDrumHit: snareAge === 0,
    snareDrumVisible: snareAge < drumHitVisiblePulses,
    snareStrikeProgress: progress(snareAge),
    lowTomHit: lowTomAge === 0,
    lowTomStrikeProgress: progress(lowTomAge),
    handClapHit: handClapAge === 0,
    handClapProgress: progress(handClapAge),
    hiHatHit: hiHatAge === 0,
    hiHatVisible: true,
    hiHatClosure: closedHiHatHasPriority ? progress(closedHiHatAge) : 0,
    hiHatOpening: closedHiHatHasPriority ? 0 : progress(openHiHatAge),
  };
}

export interface DrumPatternState {
  bassDrumHit: boolean;
  bassDrumHitVisible: boolean;
  bassBeaterProgress: number;
  snareDrumHit: boolean;
  snareDrumVisible: boolean;
  snareStrikeProgress: number;
  lowTomHit: boolean;
  lowTomStrikeProgress: number;
  handClapHit: boolean;
  handClapProgress: number;
  hiHatHit: boolean;
  hiHatVisible: boolean;
  hiHatClosure: number;
  hiHatOpening: number;
}

export function getDrumPatternState(
  pulse: number,
  bassDrumSteps: readonly number[] = [1],
): DrumPatternState {
  const pulseInBar = normalizePulse(pulse) % midiClocksPerBar;
  const beatInBar = Math.floor(pulseInBar / midiClocksPerQuarterNote);
  const pulseInBeat = pulseInBar % midiClocksPerQuarterNote;
  const pulseInEighth = pulseInBar % midiClocksPerEighthNote;
  const bassHitPulses = bassDrumSteps.map((step) =>
    (step - 1) * midiClocksPerBar / 16,
  );
  const bassDrumHit = bassHitPulses.includes(pulseInBar);
  const pulsesSinceBassHit = Math.min(...bassHitPulses.map((hit) =>
    (pulseInBar - hit + midiClocksPerBar) % midiClocksPerBar,
  ));
  const pulsesUntilBassHit = Math.min(...bassHitPulses.map((hit) =>
    (hit - pulseInBar + midiClocksPerBar) % midiClocksPerBar,
  ));
  const snareDrumHit =
    (beatInBar === 1 || beatInBar === 3) && pulseInBeat === 0;
  const hiHatHit = pulseInEighth === 0;
  const snareDrumVisible =
    (beatInBar === 1 || beatInBar === 3) &&
    pulseInBeat < drumHitVisiblePulses;
  const bassSwingHalfPulses = drumHitVisiblePulses / 2;
  const bassBeaterProgress = pulsesUntilBassHit > drumHitVisiblePulses ||
    pulsesUntilBassHit === 0
    ? 1
    : pulsesUntilBassHit > bassSwingHalfPulses
      ? (pulsesUntilBassHit - bassSwingHalfPulses) / bassSwingHalfPulses
      : 1 - pulsesUntilBassHit / bassSwingHalfPulses;

  return {
    bassDrumHit,
    bassDrumHitVisible: pulsesSinceBassHit < drumHitVisiblePulses,
    bassBeaterProgress,
    snareDrumHit,
    snareDrumVisible,
    snareStrikeProgress: snareDrumVisible
      ? 1 - pulseInBeat / drumHitVisiblePulses
      : 0,
    lowTomHit: false,
    lowTomStrikeProgress: 0,
    handClapHit: false,
    handClapProgress: 0,
    hiHatHit,
    hiHatVisible: true,
    hiHatClosure: pulseInEighth < drumHitVisiblePulses
      ? 1 - pulseInEighth / drumHitVisiblePulses
      : 0,
    hiHatOpening: 0,
  };
}

function normalizePulse(pulse: number) {
  return Math.max(0, Math.floor(pulse));
}
