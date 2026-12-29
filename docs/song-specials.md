# Song-specific visual effects

To enable an effect for a song, add a `specials` list to its entry in `src/songs.ts`. Each entry names a renderer and the section IDs where it runs:

```ts
specials: [{
	id: "pastel-fireworks",
	sections: ["Intro", "Outro Instrumental"],
}],
```

Keep the section list in the song data so you can change where an effect runs without editing its renderer. `applySongSpecials` matches the list against `SongSection.id`. Sections with the same ID receive the same effect. Use distinct IDs if those sections need different effects.

## Adding an effect

Implement a `SongSpecialRenderer` in `src/song-specials.ts` or a separate module imported there. Its `start` method receives the effects canvas, active section, and a `getSectionProgress` callback. The callback reports MIDI-clock progress clamped between zero and one. It returns a playback object with `stop`, `pause`, and `resume` methods. The transport calls `stop` when the section changes or playback resets. Use it to stop timers or animation frames and remove listeners. `applySongSpecials` starts effects only for the configured section IDs and ignores unknown renderer IDs.

The shared effects canvas is fixed over the viewport inside the performance fullscreen container and ignores pointer input. A renderer can draw there or create its own elements for a different layout. Keep renderer-specific drawing separate from song definitions and transport timing.

## Pastel fireworks

`pastel-fireworks` draws small pastel bursts across the visible viewport. Mugs Game enables it for these section IDs:

- `Intro`
- `Bass Intro`
- `Chorus With Backing`
- `Outro Instrumental`
- `Outro Instrumental bass`

Both `Chorus With Backing` sections receive the effect, including the section with lyrics. If you rename sections or change which sections get the effect, update the `sections` array in `src/songs.ts`.

The MIDI clock controls section changes. If the clock stops advancing, the active section stays the same and its effect continues to animate.

## Hamsickle growing square

`growing-square` replaces the performance visuals only during Hamsickle's
`OutroLooped` section. Its black canvas has a static purple rectangular border.
A small centred hollow square grows across the section's configured bars and
beats. Its colour moves continuously through green, yellow, orange, red, pink,
and purple. Its final size leaves a gap inside the border.

`outerBorderThicknessRatio` and `squareBorderThicknessRatio` in
`src/song-specials.ts` control the two outline thicknesses independently.
Both default to `0.008`, or 0.8% of the viewport's shorter dimension.

The renderer declares `replacesContent` so the transport clears earlier lyrics
and skips the section's lyric cues. Other performance visuals stay hidden until
the effect stops. MIDI Stop freezes the square, MIDI Continue resumes it, and a
song restart or selection clears the effect. After the final section ends, the
square holds its final size and purple colour even if the clock continues.
