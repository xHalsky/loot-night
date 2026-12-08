# Your own sounds

Drop a recording here named after a cue and it replaces the baked one on the next build. Formats: mp3, ogg, wav or
m4a (mp3 is the safe choice for Safari). Mono is fine.

- One file: `step.mp3`. Variants (picked at random, never the same twice in a row): `step_0.mp3`, `step_1.mp3`, ...
- Loops (`tv.mp3`, `kettle.mp3`, `shower.mp3`) loop the whole file, so trim them to a seamless cycle.
- Volume: the mix is in `src/data/sounds.ts` (`MIX`); your file plays at its own level times that.
- Cue names: see the dev panel's Sound tab in the game, or the file names in `src/assets/sfx/`.
- The boss floor's music, the Vault (#246): `aoj_vault_a.mp3`, `aoj_vault_b.mp3`, `aoj_vault_c.mp3` replace the three
  stems (they layer: A from the map, B after the first fight, C after the second; make them the same length, they loop
  together), or one `aoj_vault.mp3` plays whole from the stairs, no layering. `aoj_vault_drop.mp3` replaces the drop. The
  mix (`aoj_vault` in `MIX`) is one gain on all of them.
