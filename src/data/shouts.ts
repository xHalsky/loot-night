// His shout (the Noise rework N3, #447; claude/loot-night-noise.md §3, Paweł 2026-12-13 21:56): the line in the bubble over his head
// when he makes Noise himself. 18 characters or fewer, caps, from the tiny face (test/noise.ts checks every letter). The design
// chat's lines; Paweł rewrites them.
export type ShoutSrc = 'yell' | 'yellMic' | 'boss' | 'vault' | 'level' | 'slam';
export const SHOUTS: Record<ShoutSrc, string[]> = {
  yell: ["LET'S GOOOO!", 'NO WAY. NO WAY!', 'IT DROPPED!', 'GET IN!', 'OH YES. OH YES!', 'FINALLY!'],
  yellMic: ['BOYS. BOYS!', 'DID YOU SEE THAT?!', 'CLIP IT!'],   // the legendary yell with the headset on: into the mic
  boss: ['TAKE THAT!', "HE'S DOWN!", 'WE DID IT!', 'YEAAAH!', "WHO'S NEXT?!"],
  vault: ['SO MUCH LOOT!', 'LOOK AT IT ALL!', 'TREASURE!', 'MINE. ALL MINE!'],
  level: ['DING!', 'YES!', 'LEVEL UP!', 'NICE.'],
  slam: ['NOOO!', 'ARE YOU KIDDING?!', 'WHAT?! HOW?!', 'THAT WAS LAG!', '#@%&!'],
};
