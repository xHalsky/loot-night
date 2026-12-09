// Stubs for a rule test that imports a view module (render/*View.ts): imported first, before the modules that need them.
(globalThis as any).localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
(globalThis as any).Path2D ??= class { addPath() {} };   // a drawing module builds its paths at load; nothing is drawn here
export {};
