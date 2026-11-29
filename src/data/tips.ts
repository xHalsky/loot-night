// Her opening line on a fresh save (#28): once, the first night, said through the door (#139). The guild's first-time
// tips that used to sit pinned in the feed are gone (#141, Paweł: no tutorial in the game chat); the coach marks and
// the How-to cards teach. Plain text only (no em dashes).
export type TipId = 'her_show';
export const TIPS: Record<TipId, { who: 'her'; text: string }> = {
  her_show: { who: 'her', text: "I'm watching my show, babe. Don't play all night, okay?" },
};
/** On the first night her note names the cue that ends each activity (the tell that she is about to move). */
export const END_HINT: Record<string, string> = {
  tv: 'Credits music. Her show is over: she is getting up.',
  tea: 'The kettle clicked off. Tea, then maybe a snack run.',
  toilet: 'The tap is running. She is almost out.',
  shower: 'Hair dryer. The shower is over.',
  bath: 'The drain gurgles. Her bath is over.',
  yoga: 'The video ends. Her yoga is over.',
  mask: 'The tap. She rinsed her face: bed next.',
  phone: '"Ok, bye, love you." She is off the phone.',
};
// The coach marks (#42) moved to the tutorial registry (data/tutorial.ts, #194).
