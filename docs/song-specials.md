# Song-specific visual effects

A song can opt into effects without putting effect code in the transport. Add a `specials` list to its entry in `src/songs.ts`; each entry names a renderer and the section IDs where it should run:

```ts
specials: [{
  id: "pastel-fireworks",
  sections: ["Intro", "Outro Instrumental"],
}],
```

Keep the section list in the song data. Changing where an effect runs should not require editing its renderer. The IDs are matched against `SongSection.id`, so repeated IDs receive the same effect. Use distinct IDs if two same-named sections need different behavior.

## Adding an effect

Implement a `SongSpecialRenderer` in `src/song-specials.ts` or a separate module imported there. Its `start` method receives the special-effects canvas and active section, then returns a cleanup function. The transport calls that cleanup when the section changes or playback resets. Use it to stop timers or animation frames and remove listeners. Effects are started only for configured section IDs; unknown IDs are ignored.

The shared effects canvas is fixed over the viewport and ignores pointer input. A renderer may draw there, or create its own elements when it needs a different layout. Keep renderer-specific drawing separate from song definitions and transport timing.

## Pastel fireworks

`pastel-fireworks` draws small pastel bursts across the visible viewport. The Mugs Game entry enables it for the instrumental sections: `Intro`, `Bass Intro`, the instrumental `Chorus With Backing`, and both instrumental outros. The lyrical sections are omitted from the list. If those sections are renamed or the selection changes, update the `sections` array in `src/songs.ts`.

Effects follow the MIDI section clock. Without the MIDI clock advancing, the active section will not change and its effect will remain active.
