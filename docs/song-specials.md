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

Implement a `SongSpecialRenderer` in `src/song-specials.ts` or a separate module imported there. Its `start` method receives the effects canvas and active section. It returns a cleanup function that the transport calls when the section changes or playback resets. Use that function to stop timers or animation frames and remove listeners. `applySongSpecials` starts effects only for the configured section IDs and ignores unknown renderer IDs.

The shared effects canvas is fixed over the viewport and ignores pointer input. A renderer can draw there or create its own elements for a different layout. Keep renderer-specific drawing separate from song definitions and transport timing.

## Pastel fireworks

`pastel-fireworks` draws small pastel bursts across the visible viewport. Mugs Game enables it for these section IDs:

- `Intro`
- `Bass Intro`
- `Chorus With Backing`
- `Outro Instrumental`
- `Outro Instrumental bass`

Both `Chorus With Backing` sections receive the effect, including the section with lyrics. If you rename sections or change which sections get the effect, update the `sections` array in `src/songs.ts`.

The MIDI clock controls section changes. If the clock stops advancing, the active section stays the same and its effect continues to animate.
