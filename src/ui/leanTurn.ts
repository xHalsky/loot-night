// The lean's turn (A, #381; claude/loot-night-lean-control.md), view only: how far he has turned from the desk to the crack, 0 to 1.
// main.ts sets it every frame (the rules' leanHold on the way in, LEAN_OUT_SEC on the way back); the webcam (door.ts) and the right
// screen's slide read it, so the two move in step.
let k = 0;
export const setLeanTurn = (v: number) => { k = v; };
export const leanTurnK = () => k;
