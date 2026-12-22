// Her first line at your door names why she came (the Noise rework N4, #448; claude/loot-night-noise.md §3). Peeks only: visits
// with their own opening (the snack run, tea, a chat, the lap sit, the tease, cuddles, the walk-by, the towel, the wine, a wake-up,
// the lean) keep theirs. The design chat's lines; Paweł rewrites them.
// Two questions before a line goes in (#551): (1) can this speaker know it? (2) is it true every time its trigger can fire?
export const DOOR_FIRST: Record<'soon' | 'full' | 'own' | 'spotted', string[]> = {
  spotted: ['I saw you peeking, you know. Is the report that interesting?', 'Hi, spy.', "Caught you staring. I'd show you more, but you've got work to do."],   // she caught you leaning in (watching her H4): amused, never possessive; start wording
  soon: ['What was that? You okay?', 'Was that you? All good?', 'I heard something. Still alive?', 'Everything okay in here?', 'That was loud, babe.'],
  full: ['WHAT was that?!', 'Okay. What fell?', 'Babe?! What happened?'],
  own: ['Hey you.', 'Missed your face.', 'Just came to see you.', "Hi. How's work?"],
};
