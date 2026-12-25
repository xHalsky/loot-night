// Types for the redesign's renderer (the mockup page's modules, see vite.config.ts and src/render/facade.js).
declare module 'virtual:pagekit' {
  /** One bubble the town's chat showed (#252): who, his persona, the category and template, the thread and the turn in it, the words, when. */
  export interface CrowdSay { p: string; persona: string; cat: string; tpl: string; th?: number; idx?: number; turn: number; line: string; s: number; e: number; cut: boolean }
  export const PK: {
    init(): Promise<void>;
    heroNames(t: Record<string, { name: string; cls: string }>): void;
    classHex(cls: string): string;
    ready(): boolean;
    /** The alt-tab's Windows (#237): the desktop, and the monitor's mode box for the screen it goes to (474 x 232). */
    setDesk(d: unknown): void;
    deskHits(open: string | null): { x: number; y: number; w: number; h: number; act: string; arg: string }[];
    switchDesk(): HTMLCanvasElement;
    switchOsd(to: string): HTMLCanvasElement;
    /** Dev (#247): console warnings, once each, for a character a face lacks (a box is drawn) or a display size not baked. */
    textDev(on: boolean): void;
    /** For the tests (#247): a string as the atlas lays it out, and the (face, character) pairs asked for and missing. */
    layout(str: string, face: string, ls?: number): { w: number; pts: number[] };
    missingGlyphs(): [string, number][];
    launch(t: number): HTMLCanvasElement | null;
    ditherBlack(c: HTMLCanvasElement, a: number): void;
    ditherFrom(c: HTMLCanvasElement, old: HTMLCanvasElement, k: number): HTMLCanvasElement;
    launchSheet(): { sound: [number, string, string][]; loops: [string, number, number, number, number][]; music: { cue: string; at: number; end: number; parts: [number, number, string][] }; end: number };
    reliquary(v: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string }[] };
    battleArea(vm: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string; mask?: (x: number, y: number) => boolean }[] };
    panel(vm: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; nope?: { x: number; y: number; w: number; h: number }[] };
    ebreak(bg: HTMLCanvasElement | null, st: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    ebWarm(n: number, ms: number): boolean;
    ebPile(pile: { id: number; o: number[]; u: number[]; s: number; st?: number }[]): void;
    monitorOff(t: number, secs: number): HTMLCanvasElement;
    noSignal(t: number): HTMLCanvasElement;
    caught(rung: number, T: number, cost: string, pic?: HTMLImageElement | null, head?: string): HTMLCanvasElement;
    eye(v: { kind: string; t: number; note: string; n: number; to: [number, number]; k: object }): HTMLCanvasElement;
    dark(v: { kind: string; t: number; left: number; boxAt: number; cardTop: number }, her: HTMLCanvasElement, rs: HTMLCanvasElement): HTMLCanvasElement;
    cuddle(bg: HTMLCanvasElement | null, st: unknown, t: number, pic?: HTMLImageElement | null): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    pause(t: number, ptr?: string): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    closeBox(hot: boolean): HTMLCanvasElement;
    micro(frame: HTMLCanvasElement | null, lid: number, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    away(bg: HTMLCanvasElement | null, st: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    lap(t: number, o: { say?: string; mouse?: boolean; img?: HTMLImageElement | null }): HTMLCanvasElement;
    leanSeen(): number;
    leanHer(): { src: string; x: number; y: number; w: number; h: number } | null;
    leanHint(): number[] | null;
    leanMini(): { x: number; y: number; w: number; h: number; room: string; cone: [number, number]; end: [number, number] } | null;
    leanHand(): (number | string)[] | null;
    lean(o: { act: string; stage: number; u: number; x?: number; top?: number; her?: { x: number; y: number } | null; rooms?: readonly { id: string; x: number; w: number }[]; flat?: { w: number; h: number }; shut?: string | null; push?: number; bathProps?: { img: HTMLImageElement | null; at: object }; bed?: object; bedShadow?: HTMLImageElement | null; slit: number; look: string; bar: number; t: number; open?: number; ui?: boolean; seePx?: number; hint?: boolean; hand?: HTMLImageElement | null; art?: Record<string, { img: HTMLImageElement | null; ax: number; ay: number; mode: string }> | null; roomPix?: import('./leanRooms').LeanRoomPix | null }): HTMLCanvasElement;
    setPhotoArt(f: (key: string) => { img: HTMLImageElement; crop: [number, number] } | null): void;
    photo(key: string, t: number, o: { first?: boolean; time?: string; boys?: boolean }): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string }[] };
    setShots(data: () => unknown, list: Record<string, { name: string; crop: [number, number] }>): void;
    shot(key: string): HTMLCanvasElement;
    q4(st: unknown, t: number): HTMLCanvasElement;
    q4Hit(x: number, y: number, st: unknown): { a: string; c?: number; id?: string; tip?: string } | null;
    q4Cursor(kind: string): string;
    /** The onboarding route's step (O1, #457): the dim with a cut-out and gold ring round each target, the box, the gold line. */
    step(o: { kind: 'do' | 'see' | 'story'; page?: string; n?: number; done?: boolean; t?: number; gold?: string; rects?: ([number, number, number, number] | null)[]; side?: string; bt?: number; flash?: boolean; nudge?: number; keyed?: boolean; look?: import('./stepLook').StepLook | null; frame?: Uint8ClampedArray | null; ramp?: number; shade?: number; pad?: number; boxW?: number; monitorPal?: 'rpg' | 'desk'; bounds?: [number, number, number, number]; anchor?: { x?: number; y?: number }; holes?: [number, number, number, number][] }, t: number): { canvas: HTMLCanvasElement; rect: [number, number, number, number]; rows: number; goldRows: number; fallback: boolean; overflow: boolean; arrow: { side: string; dir: string; x: number; y: number } | null; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    stepShadeMap(name: 'her' | 'moon' | 'desk', k: number): [number[], number[]][];
    stepBox(o: { kind?: string; page?: string; gold?: string; boxW?: number }): { w: number; h: number; rows: number; goldRows: number; overflow: boolean };
    phoneShape(): { x: number; y: number; w: number; h: number; mask: Uint8Array; bounds: [number, number, number, number] } | null;
    thought(o: { weight: 'stop' | 'pass'; page: string; n?: number; done?: boolean; t?: number; rect?: [number, number, number, number] | null; side?: string; bt?: number }, t: number): { canvas: HTMLCanvasElement; rect: [number, number, number, number]; rows: number; arrow: { side: string; dir: string; x: number; y: number } | null };
    thoughtRows(page: string): string[];
    launchEvent(v: { left: number; when: string; tonight: string; lines: string[]; tip: string; leftSide?: boolean } | null): void;
    /** The drop beat over the frame (E4, #537). */
    beat(v: { ring: { x: number; y: number; k: number } | null; slip: { in: number; stamp: boolean } | null; cg: { img: HTMLImageElement | null; line: string; n: number; done: boolean; t: number } | null }, t: number): { canvas: HTMLCanvasElement };
    tut(o: { form: string; title: string; lines: string[]; rect: [number, number, number, number] | null; side?: string; anchor?: { x?: number; y?: number }; first?: boolean; keep?: boolean; hot?: boolean; noClose?: boolean; foot?: string; keyed?: boolean; nudge?: number; help?: boolean; flash?: boolean; bt?: number; gap?: number; amp?: number; bobSec?: number }, t: number): { canvas: HTMLCanvasElement; rect: [number, number, number, number]; arrow: { side: string; dir: string; flipped: boolean; fits: boolean; x: number; y: number; b: number } | null; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    coachRect(id: string): [number, number, number, number];
    pipsRect(): [number, number, number, number] | null;
    record(o: { groups: { group: string; name: string; items: { title: string; line: string }[] }[]; tab: number; tiles: string[]; tonight: string; off: boolean }, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    tip(tip: unknown, x: number, y: number): HTMLCanvasElement;
    tipAvoid(rects: [number, number, number, number][]): void;
    tipPlace(tip: unknown, w: number, h: number): { x: number; y: number; w: number; h: number };
    inspect(bg: HTMLCanvasElement | null, o: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    /** The title screen (#198): one frame, or null until its picture has loaded. */
    title(o: { t: number; intro?: number; glintT?: number; gold?: boolean; twist: boolean; next: string; menu?: { plates: { x: number; y: number; w: number; h: number; label: string; kind: 'gold' | 'bronze' | 'crimson'; focus: boolean; down: boolean }[]; box: boolean } | null; ver: string; fs?: { label: string; hot: boolean } | null }): HTMLCanvasElement | null;
    titleIntroEnd(): number;
    titleFs(): { x: number; y: number; w: number; h: number } | null;
    townPoint(id: string): [number, number] | null;
    benchTown(n: number): number | null;
    benchLive(n: number, bare?: boolean): number | null;
    crowdShow(v: string | null): void;
    crowdQuarters(split: number): number[];
    townMaps(x0: number, y0: number, w: number, h: number): { bt: number[][]; dep: number[][] };
    crowdInfo(): { area: number; people: number; players: number; lines: number; chat: CrowdSay | null; log: CrowdSay[]; cast: { name: string; persona: string; gate: number | null; dance: boolean }[] };
    crowdRun(seed: number, secs: number, every: number, levels?: Record<string, number>): { t: number; inside: number; acts: string[]; people: { n: string; i: number; j: number; x: number; y: number; act: string; walk: boolean; onSteps: boolean; door: boolean; steps: boolean; fade: number; bt: number; bt2: number; dep: number }[] }[];
    note(v: { state: 'stuck' | 'open'; k: number; text: string }): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; at: { x: number; y: number; w: number; h: number }; card: { x: number; y: number; w: number; h: number } };
    herAsk(v: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; block: { x: number; y: number; w: number; h: number }[] };
    results(data: unknown, t: number, hover: boolean, pic?: { img: HTMLImageElement; kind: 'bed' | 'couch' } | null): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; lands: boolean[]; win: number[] };
    /** The opener (#271): her on the couch and her paper window; 640 x 360 and the pills' hits. */
    sceneFrame(v: unknown): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    photoRect(key: string): [number, number, number, number];
    den(v: unknown): HTMLCanvasElement | null;
    massage(v: unknown): HTMLCanvasElement;
    bed(v: unknown): HTMLCanvasElement;
    towel(v: unknown): HTMLCanvasElement;
    clasp(v: unknown): HTMLCanvasElement;
    /** The scenes of his hands (src/render/hands, #634 to #636): not in a release build. */
    hands?(v: unknown): HTMLCanvasElement;
    tease(v: unknown): { canvas: HTMLCanvasElement; box: { x: number; y: number; w: number; h: number } | null };
    cliff(view: unknown, hover: boolean): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    morning(scene: string, data: unknown, hover: boolean, pic?: { img: HTMLImageElement; side: 'left' | 'right' } | null, polas?: Partial<Record<'sweet' | 'unseen' | 'deep', HTMLImageElement | null>>): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; win: number[]; shots: number[][] };
    plan(frame: HTMLCanvasElement | null, layout: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    cableStart(deal: { kinds: number[]; colors: number[]; sockets: number[]; plugged: boolean[] }, plug: (p: number, slot: number) => boolean, elapsed: () => number): void;
    cableDown(x: number, y: number): boolean; cableMove(x: number, y: number): boolean; cableUp(): void; cableDragging(): boolean; cableWarm(ms: number): boolean; cablePoints(): { plugs: number[][]; slots: number[][] };
    cables(bg: HTMLCanvasElement | null, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    ebMap: {
      drawerHandle(o: number): number[]; drawerCans(n: number): number[][]; grabAt(k: number): number[]; spot(): number[];
      deskEdge(): number; drawerBox(): number[]; openCan(): number[];
      openTab(lift: number): number[]; lips(th: number): number[]; mouthAt(pose: { th: number; lean: number; jaw: number; dx: number; dy: number }): number[][];
      toss: { bx: number; sx: number; sy: number; floor: number };
      tossToScene(x: number, y: number): number[]; sceneToToss(px: number, py: number): number[];
    };
    ebCursor(kind: 'hand' | 'grab'): string;
    her(src: HTMLCanvasElement, st: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] };
    sayLast(): { x: number; y: number; w: number; h: number; lines: number; head: [number, number] | null; tip: number[] | null } | null;
    desk(src: HTMLCanvasElement, st: unknown, t: number, phase?: 0 | 1 | 2): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[]; overlay: HTMLCanvasElement | null; shake: number } | null;
    /** The game chat (#138): its own layer; how far it scrolls (#140). */
    feed(rows: [string, string, string, string?][], youOn: boolean, off: number, drag: boolean): { canvas: HTMLCanvasElement; rect: number[]; max: number; stops: number[]; total: number; chip: number[] | null; off: number };
    phone(vm: unknown, t: number): { canvas: HTMLCanvasElement; hits: { x: number; y: number; w: number; h: number; act: string; arg: string }[]; scroll: { y0: number; y1: number; max: number; stops: number[]; total: number; off: number } | null; nope?: { x: number; y: number; w: number; h: number }[] };
    /** Where things sit on the desk, desk grid px [x0, y0, x1, y1]; stack: what the incoming texts placed last frame. */
    deskGeom(): { phone: number[]; keys: number[]; keysQuad: number[][]; game: number[]; task: number[]; you: number[]; feed: number[]; bezel: number[]; stack: { blocks: number[][]; box: number[] | null; shifted: number; dropped: number; pip: { n: number; t: number; x: number; y: number } | null } | null };
    palettes(): { moonwell: string[]; pc98: string[]; desk: string[] };
  };
}
