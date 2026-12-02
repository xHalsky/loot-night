// Types for the redesign's renderer (the mockup page's modules, see vite.config.ts and src/render/facade.js).
declare module 'virtual:pagekit' {
  export const PK: {
    init(): Promise<void>;
    heroNames(t: Record<string, { name: string; cls: string }>): void;
    classHex(cls: string): string;
    ready(): boolean;
    /** The alt-tab's Windows (#237): the desktop, and the monitor's mode box for the screen it goes to (474 x 232). */
    switchDesk(): HTMLCanvasElement;
    switchOsd(to: string): HTMLCanvasElement;
    /** Dev (#237): console warnings for text drawn with a face, weight or slant that isn't loaded. */
    fontCheck(on: boolean): void;
    /** For the tests (#237): each text style's font, loaded as asked, and its share of partial pixels. */
    fontAudit(): { key: string; font: string; loaded: boolean; partial: number; fragile: number; exempt: boolean }[];
    launch(t: number): HTMLCanvasElement | null;
    ditherBlack(c: HTMLCanvasElement, a: number): void;
    aojIcon(): HTMLCanvasElement;
    launchSheet(): { sound: [number, string, string][]; loops: [string, number, number, number, number][]; music: { cue: string; at: number; end: number; parts: [number, number, string][] }; end: number };
    battleArea(vm: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string; mask?: (x: number, y: number) => boolean }[] };
    panel(vm: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    ebreak(bg: HTMLCanvasElement | null, st: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    ebWarm(n: number, ms: number): boolean;
    monitorOff(t: number, secs: number): HTMLCanvasElement;
    noSignal(t: number): HTMLCanvasElement;
    caught(rung: number, T: number, cost: string): HTMLCanvasElement;
    cuddle(bg: HTMLCanvasElement | null, st: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    pause(t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    closeBox(hot: boolean): HTMLCanvasElement;
    howto(frame: HTMLCanvasElement | null, o: unknown, t: number, black: boolean): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    micro(frame: HTMLCanvasElement | null, lid: number, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    away(bg: HTMLCanvasElement | null, st: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    lap(t: number, o: { say?: string; mouse?: boolean }): HTMLCanvasElement;
    lean(o: { act: string; stage: number; u: number; slit: number; focus: boolean; mirror: string; look: string; bar: number; t: number }): HTMLCanvasElement;
    photo(key: string, t: number, o: { first?: boolean; time?: string }): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string }[] };
    q4(st: unknown, t: number): HTMLCanvasElement;
    q4Hit(x: number, y: number, st: unknown): { a: string; c?: number; id?: string; tip?: string } | null;
    q4Cursor(kind: string): string;
    coach(id: string, o: { title: string; text: string; rect?: [number, number, number, number] }, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    tut(o: { form: string; title: string; lines: string[]; rect: [number, number, number, number] | null; side?: string; first?: boolean; noClose?: boolean; foot?: string }, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    coachRect(id: string): [number, number, number, number];
    record(o: { groups: { group: string; name: string; items: { title: string; line: string }[] }[]; tab: number; tiles: string[]; tonight: string; off: boolean }, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    tip(tip: unknown, x: number, y: number): HTMLCanvasElement;
    inspect(bg: HTMLCanvasElement | null, o: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    /** The title screen (#198): one frame, or null until its picture has loaded. */
    title(o: { t: number; intro?: number; glintT?: number; gold?: boolean; twist: boolean; fade: number; prompt: boolean; next: string; ver: string; fs?: { label: string; hot: boolean } | null }): HTMLCanvasElement | null;
    titleIntroEnd(): number;
    titleFs(): { x: number; y: number; w: number; h: number } | null;
    townPoint(id: string): [number, number] | null;
    benchTown(n: number): number | null;
    crowdShow(v: string | null): void;
    crowdQuarters(split: number): number[];
    townMaps(x0: number, y0: number, w: number, h: number): { bt: number[][]; dep: number[][] };
    crowdInfo(): { area: number; people: number; players: number; lines: number; chat: { p: string; line: string; s: number; e: number; cut: boolean } | null; log: { p: string; line: string; s: number; e: number; cut: boolean }[] };
    crowdRun(seed: number, secs: number, every: number, levels?: Record<string, number>): { t: number; inside: number; acts: string[]; people: { n: string; i: number; j: number; x: number; y: number; act: string; walk: boolean; onSteps: boolean; door: boolean; steps: boolean; fade: number; bt: number; bt2: number; dep: number }[] }[];
    herAsk(v: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    results(data: unknown, t: number, hover: boolean): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; lands: boolean[] };
    morning(scene: string, data: unknown, hover: boolean): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    plan(frame: HTMLCanvasElement | null, layout: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    cableStart(deal: { kinds: number[]; colors: number[]; sockets: number[]; plugged: boolean[] }, plug: (p: number, slot: number) => boolean, elapsed: () => number): void;
    cableDown(x: number, y: number): boolean; cableMove(x: number, y: number): boolean; cableUp(): void; cableDragging(): boolean; cableWarm(ms: number): boolean; cablePoints(): { plugs: number[][]; slots: number[][] };
    cables(bg: HTMLCanvasElement | null, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    ebMap: {
      drawerHandle(o: number): number[]; drawerCans(n: number): number[][]; grabAt(k: number): number[]; spot(): number[];
      openTab(lift: number): number[]; lips(th: number): number[];
      toss: { bx: number; sx: number; sy: number; floor: number };
      tossToScene(x: number, y: number): number[]; sceneToToss(px: number, py: number): number[]; floorAt(x: number, z: number): number[];
    };
    ebCursor(kind: 'hand' | 'grab'): string;
    her(src: HTMLCanvasElement, st: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    desk(src: HTMLCanvasElement, st: unknown, t: number, phase?: 0 | 1 | 2): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; overlay: HTMLCanvasElement | null; shake: number } | null;
    /** The game chat (#138): its own layer; how far it scrolls (#140). */
    feed(rows: [string, string, string, string?][], youOn: boolean, off: number, drag: boolean): { canvas: HTMLCanvasElement; rect: number[]; max: number; stops: number[]; total: number; chip: number[] | null; off: number };
    phone(vm: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string }[]; scroll: { y0: number; y1: number; max: number; stops: number[]; total: number; off: number } | null };
    drawFrame(scene: string, tScreen: number, t: number, moment: string, her: string, o?: Record<string, unknown>): HTMLCanvasElement;
    drawScreen(scene: string, t: number, o?: Record<string, unknown>): HTMLCanvasElement;
    palettes(): { moonwell: string[]; pc98: string[]; desk: string[] };
  };
}
