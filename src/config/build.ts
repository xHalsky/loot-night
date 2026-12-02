// What kind of build this is (#238). `npm run build` and `npm run dev` make the playtest build; `npm run build:release`
// (vite build --mode release) the release build, where the testers' tools are off. Under tsx (the tests, the sims)
// nothing defines __RELEASE__, so they run as the playtest build.
declare const __RELEASE__: boolean | undefined;
export const RELEASE = typeof __RELEASE__ !== 'undefined' && __RELEASE__ === true;
