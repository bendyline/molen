# The Anthem

Original medium-fi exterior of the music hall at the District Wharf in Washington, D.C. The hall lies inside a city block, so the model carries the whole block: the four concrete pylons, the glass foyer and the marquee, the black steel-and-glass corner beside them, and the two brick apartment towers above.

- `models/geometry.mjs` holds the plan and all heights. Y = 0 is the door level, 3.9 m above sea level.
- `WEST_FROM` and `EAST_FROM` say from which height each tower wall is visible. The hall roof hides the rest.

Run `node content/worldgen/source/places/dq/dqc/the_anthem_washington_dc/models/generate.mjs` to rebuild the master.

Sources and estimates: [open-review.md](reference-rights/open-review.md).
