import { partySay } from './systems/party';
import { fuel, billMult, rushAttackMult, setRushAttackMult, rushOnBosses, setRushOnBosses } from './systems/fuel';
import { plog, plogExport, plogLoad, plogText, LOG } from './systems/plog';
import { textIn, textsView, phoneUp } from './systems/texts';
import { awayState, awayTexts } from './systems/away';
import { bubbleNow } from './ui/partyBubbles';
import { partyBank } from './ui/prefs';
import { fallenNow, fallenSkippable, pressFallen, thrownWaits } from './systems/fallen';
import { skipStill, gaolerFirstKill, bossFirstKill, stillWaits } from './systems/stills';
import './style.css';
import { TRASH_TIP } from './data/items';
import { launchHolds, skipLaunch, launchT, launchSeek, launchPress, launchJumps, launchStage, launchChatAt, launchDesk, launchStarting, deskClick, type DeskIcon } from './systems/launch';
import { stopLaunchSound, updateLaunchSound, launchFired } from './ui/launchSound';
import { updateMusic, musicFor, muteMusic } from './ui/music';
import { vaultNow, vaultLog, vaultPos } from './ui/vault';
import { vaultWant } from './systems/vaultmusic';
import { fmtClock } from './core/fx';
import { on, rules, dayName, chatDown } from './systems/week';
import './ios.css';
import { T } from './config/tuning';
import { RELEASE } from './config/build';
import {  S, N, initialState, isCall } from './core/state';
import { startLoop, step } from './core/loop';
import { drawMonitor, MON_W, MON_H } from './ui/monitor';
import { drawDoor, doorHit, doorRect, doorSpriteNow, daydreamNow, setDoorSpriteArt, DOOR_W, DOOR_H } from './ui/door';
import { hover, tooltipHtml, entryIcon, debugParts, dbg, type DbgTab } from './ui/panels';
import { itemTipLines, popView } from './render/itemCard';
import { toggleHeadset, routineNow } from './systems/apartment';
import { openPicks, closePicks, takeCard, skipPick, rerollPick, picksHold, takeRelic, relicDue } from './systems/picks';
import { fuelMusicNow, ahhNow, fuelMusicHolds, titleMusicLevel, audioTime, soundLogT, bufferInfo, loopSeamStep, initAudio, ambience, titleMusic, titleMusicNow, audioState, cueReady, play, loopSeam, audioTap, sfx, stopAmbience, audition, soundStatus, ambienceNow, loopPoints, soundLog, doorSound, musicNow, outputLevel, deskMusicNow, aojSoundNow, startAt, cueVariants, titleDuckUnder, titleDuckRelease, titleDuckNow, type TimedSrc } from './ui/audio';
import { blinkLit, blinkAge, blinkOnceAge } from './ui/attention';
import { DOWN_LOOK, heroFell } from './systems/downfx';
import { musicOn, toggleMusic, wipePrefs, pointerPref, togglePointerPref, launchSeenPref, setLaunchSeen } from './ui/prefs';
import { nightHeld, nudgeLetsGo, nudgeAge, letsGoHint } from './ui/hold';
import * as hold from './ui/hold';
import { HOTKEYS, HERO_NAME, HERO_CLASS, HERO_COLORS, heroRole } from './data/heroes';
import { queueAbility, abilityUnlocked, abilitiesLocked, smashAnswer } from './systems/battle';
import { ptrInit, ptrTick, ptrRefused, ptrInfo, ptrModeChanged, ptrSheet, ptrSprite, type PtrZone, type PtrBase } from './ui/pointer';
import { clickBagSlot, closeSelection, equipOn, dropSelected, useSelected, setHeroTab, equipItemOn, unequip, trashItem, discardItem, discardYes, discardKeep } from './systems/bag';
import { skipDrop, rollBattleDrops, genItem, genAscendant, itemEntry, mapEntry, toggleLock, isLocked, takeDrop, lootSpace } from './systems/loot';
import { takeGold } from './systems/gold';
import { spawnGoblin } from './systems/goblin';
import { choosePath, catchGoblin, pickStartFloor, debugEndFloor } from './systems/dungeon';
import { openCathedral } from './systems/gate';
import { tpStart, tpLocked, tpFinish, updateTownPortal, tpView } from './systems/townportal';
import { chooseCurio, endCurio } from './systems/curios';
import { toast } from './core/fx';
import { startPre, cancelPre } from './systems/preemptive';
import { useDevice, orderTea } from './systems/home';
import type { DeviceId } from './data/home';
import type { PreId } from './data/preemptive';
import { buildCity, openService, servicePick, serviceRun, setServiceMode } from './systems/town';
import { gamble, setGambleFor, rerollLine, rerollKeep } from './systems/sinks';
import { altTab } from './systems/excel';
import { q4Key, q4PromoOn, q4Scene, q4Do, updateQ4, q4Heard, type Q4Act } from './systems/q4';
import { q4Click, q4Hover, q4CursorKind, q4View } from './render/q4View';
import { q4RenderCues } from './ui/q4sound';
import { talkPick, openPhone, momReply, bossPick, closeGame, spawnInterrupt, answerSlide, answerSpeaker, phoneAction, setPhoneHold, textReply, togglePhoneDown, declineCall } from './systems/interrupts';
import { openMonster, cancelMonster } from './systems/monster';
import { monsterView, monsterTilt, monsterDown, monsterMove, monsterUp, monsterGrabbing, EB_SCENE } from './ui/monsterScene';
import { trimPile } from './systems/pile';
import { fuelTryOn, fuelTryLink, fuelTryPhase, fuelTryReport, openFuelTry, fuelAgain, fuelBack, fuelTick } from './ui/fuelTry';
import { updateFuelMusic, fuelMusicStop } from './ui/fuelMusic';
import { drawText } from './text/atlas';
import { TIER_NAMES, TIER_BONUS } from './systems/trick';
import { setPeeking } from './systems/peek';
import { drawLapFx } from './ui/deskFx';
import { drawNoiseFx, noiseFxView } from './ui/noiseFx';
import { fleeOpen, fleeStay, fleeGo } from './systems/flee';
import { shardCrush } from './systems/shard';
import { noiseAdd, type NoiseSrc } from './systems/noise';
import { LAP_QS } from './systems/lap';
import { morningView, morningScene } from './render/morningView';
import { resultsPic, resultsView } from './render/resultsView';
import { cuddleView, winToCuddle, CUD_WIN, cuddleFace, cuddleFaceWant, faceLog } from './render/herWinView';
import { demandActive } from './systems/reallife';
import { PLAN, PLAN_MIRROR } from './ui/plan';
import { caughtTick, caughtT, caughtEnd, caughtShot, caughtReset, eyeView, darkView, plugDark, caughtLit, afterCaught } from './render/caughtView';
import { dogStroked, DOG_SPOTS } from './render/dogView';
import { GRID_W, GRID_H, STAGE_K, gridScale } from './render/grid';
import { atlasize } from './ui/domtext';
import { presentInit, presentFit, present, presentMs, canvasXY, frameXY, pxPicture, presentLayers, presentScale, toggleGrid, gridFrame } from './ui/present';
import { buildLook, type StepShape, type StepLook } from './render/stepLook';
import { maxHp } from './systems/stats';
import { swapHeroes, ensureParty, hookLine, shoveLine } from './systems/positions';
import { toggleAutocast, buyNode, respec } from './systems/tree';
import type { NodeId } from './data/trees';
import type { HeroId, Slot, Night } from './core/state';
import { setRpgTip, rpgTipShown, type RpgTip } from './render/liveRpg';
import { setPanelPtr, setFieldPtr, shakeDx, zoneLines, panelHoverNow, setDrinkPointed } from './render/rpgView';
import { canWear } from './systems/gear';
import { drawLiveRpg, liveHitAt, liveShown, livePointer, livePointerAt, liveDragStart, liveDragEnd, liveDragging, drawLivePanel, panelHitAt, panelNopeAt, livePanelShown, liveDrewAt, liveHitsNow, panelHitsNow } from './render/liveRpg';
import { PK } from 'virtual:pagekit';
import { phoneShown, phoneView, shopFlashed, voiceUp } from './render/phoneView';
import { deskView, deskTip, feedView, feedHidden } from './render/deskView';
import { Scroller } from './ui/scroller';
import { herView, herTip, herSayShown, sayTyped, herDialog } from './render/herView';
import { herRead, boysRead } from './systems/messages';
import { answer as lapAnswer, startLap } from './systems/lap';
import { triggerDog, triggerUnplug, petStroke, plugIn } from './systems/pets';
import { wakeUp } from './systems/tired';
import { triggerVisitNow, takePlate, chatAnswer, cuddleAnswer, hideCans, comingBabe, setBedPic, bedPicUp, bedPicClose } from './systems/visits';
import { takeAsk, startAsk } from './systems/asks';
import { turnAnswer, townLocked, turnWindowUp, turnPress } from './systems/turn';
import { lapSitAnswer, onLap } from './systems/lapsit';
import { quipAnswer, startQuip } from './systems/asides';
import { openPhoto, openShot, isShot, closePhoto, sendSelfie } from './systems/selfies';
import { shotData } from './render/eclipseView';
import { SHOTS } from './data/voice';
import { devHer, devHerTick, devVisit, devAct, devPhoto, devText, devNote, devMood, devGoodwill, devMorning } from './systems/devher';
import { setLeanTurn } from './ui/leanTurn';
import { setLeanBed, setLeanBedroom, leanPush, leanMoved, leanSee, leanView, leanSpeed, setLeanSpeed, leanHer, leanTo } from './systems/lean';
import { cuddlePointer, endCuddle } from './systems/cuddle';
import type { VisitKind, Room } from './core/state';
import { startNight, endNight, toMorning } from './systems/night';
import { noteUp, noteOpen, noteRead, noteClose } from './systems/note';
import { eveningPlan, eveningScript, eveningLaunch, eveCallback, EvePlan } from './systems/evening';
import { EVE_ALL, EVE_SENDOFFS, EVE_SENDOFF_TUE } from './data/jessie';
import { eveningView, faceStill } from './render/eveningView';
import { lapLightLog, lapLightNow } from './render/lapLight';
import { proOn, proStart, proUpdate, proAdvance, proChoose, proSkip, proLineDone, proStep, proChoosing, proMoveSel, proSetSel, proConfirm, proSel, proKind, proPick, proScript, proFade } from './systems/prologue';
import { stillImage, allLoaded } from './render/stillArt';
import { leanRooms } from './render/leanRooms';
import { leanU, LEAN_FLAT, BATH_PROPS, LEAN_BED } from './data/leanFlat';
import { cliffDue, cliffStart, cliffPress, cliffEnd, weekOneStop } from './systems/cliff';
import { cliffScreenView } from './render/cliffView';
import { reliquaryView, setRelicHot } from './render/eclipseView';
import { relicOpen, relicClose, relicPick, relicWaits, relicOnFloor } from './systems/reliquary';
import { relicHold, beatClose, beatPicture } from './systems/beat';
import { teaseOn, teaseNow, teaseStart, teaseBreak, teaseMouse, teasePull, teaseHold, teasePress, teaseFits, teaseTonight, setTeaseReady } from './systems/desktease';
import { deskTeaseView, teasePics, onKnee, bedPicView, bedPicReady } from './render/deskTeaseView';
import { beatMusicNow } from './ui/beatMusic';
import { eyesBusy } from './systems/eyes';
import { setEquipFx } from './systems/bag';
import { equipFxNote, equipFxs, setEquipFxClock } from './render/equipFx';
import { HER_SPRITE_IDS } from './config/placeholders';
import { LEAN_SETS, LEAN_FRAMES, LEAN_ANCHOR, leanSpriteId, LAP_BACK, YOGA_EXTRA, KITCHEN_EXTRA, BEAT_CG, FAKE_A, FAKE_A_FILES, FAKE_DOOR, type LeanSet } from './data/herSprites';
import { setFakeArt } from './systems/fakeouts';
import { MORNING_ART, CAUGHT_PICS, SELFIE_ART, TOWEL_ART, WINE_ART, STAR_ART, CUDDLE_ART, type CuddleFace } from './data/sceneArt';
/** A morning's picture, if it has one loaded (own/ or the playtests' placeholder); null: the code-drawn CG. */
const morningPic = (scene: string) => { if (scene === 'chest') { const img = stillImage('night_chest'); return img ? { img, side: 'right' as const } : null; } const a = MORNING_ART[scene], img = a ? stillImage(a.id) : null; return img && a ? { img, side: a.summary } : null; };
// the night's end pictures start loading at boot
for (const a of Object.values(MORNING_ART)) stillImage(a.id); CAUGHT_PICS.forEach(id => stillImage(id));
const starPics = () => ({ sweet: stillImage(STAR_ART.sweet), unseen: stillImage(STAR_ART.unseen), deep: stillImage(STAR_ART.deep) });   // the star reward polaroids (0.224.0)
starPics();
const resultsArt = () => { const k = resultsPic(), img = k === 'bed' ? stillImage('night_asleep') : k === 'couch' ? stillImage(MORNING_ART.red.id) : null; return img ? { img, kind: k as 'bed' | 'couch' } : null; };   // behind the night's end (#643); without its picture (a release) the night sky
for (const id of Object.values(CUDDLE_ART)) stillImage(id);   // the cuddle picture's four faces (0.225.0)
/** The cuddle picture for a face, only when all four are in (a release build has none: the window shows over the dimmed battle). */
const cuddlePic = (f: CuddleFace) => (Object.values(CUDDLE_ART).every(id => stillImage(id)) ? stillImage(CUDDLE_ART[f]) : null);
for (const a of Object.values(SELFIE_ART)) stillImage(a.id); stillImage(TOWEL_ART); stillImage(WINE_ART); stillImage(BEAT_CG); stillImage('corridor'); stillImage('lean_hand'); stillImage('lean_bath_props'); stillImage('lean_bed_shadow'); { const p = () => { if (!leanRooms()) setTimeout(p, 500); }; p(); }   // the lean's painting (0.263.0): prepared as soon as it loads, never in a lean frame
for (const id of HER_SPRITE_IDS) stillImage(id); setDoorSpriteArt({ ready: allLoaded, img: stillImage });   // her sprites (0.238.0): loaded up front, so her first visit already has them   // her two selfies and the towel (0.221.0)
setFakeArt(f => allLoaded(f === 'A' ? FAKE_A_FILES : f === 'B' ? ['selfie_fake_couch', 'selfie_fake_couch_preview'] : Object.values(FAKE_DOOR)));   // the fakeouts (#527): only with every picture
PK.setShots(shotData, SHOTS);   // the boys' screenshots (E6, #547), drawn by the renderer from the game's own pieces
PK.setPhotoArt(key => { const a = SELFIE_ART[key.split(':')[0]], img = a ? stillImage(a.id) : null; return a && img ? { img, crop: a.crop, preview: a.preview ? stillImage(a.preview) : null } : null; });   // a photo key ('jersey:fury') -> its picture and bubble crop, or the code-drawn selfie
import { prologueView, zipView, zipReady, introView, introReady, denReady, denView } from './render/prologueView';
import { denOn, denDid, denT, denStart } from './systems/den';
import { rubOn, rubNow, rubDid, rubStart, rubMove, rubDown, rubUp, rubKey, rubLeave } from './systems/massage';
import { setRubReady } from './systems/massageweek';
import { rubView, rubReady } from './render/massageView';
import { claspNow, claspDid, claspMove, claspDown, claspUp } from './systems/clasp';
import { claspView } from './render/claspView';
import { handsUi } from './hands/ui';   // null in a release build (#634)
import { towelOn, towelNow, towelDid, towelStart, towelMove, towelDown, towelUp, towelKey, towelEsc, towelTeasing, withHer } from './systems/towel';
import { setTowelReady } from './systems/towelweek';
import { towelView, towelPics } from './render/towelView';
import { bedStart, bedNow as bedScene, bedOn, bedTick, bedMove, bedDown, bedUp, bedKey, bedEnd, bedDid, bedOnLamp } from './systems/bedLadder';
import { bedView, bedReady } from './render/bedLadderView';
import { setBedLive, herBedtime } from './systems/bedNight';
import type { RubScene } from './data/massage';
import { introOn, introStop, introDid, introBeat, introTake, introT, introFade, introLineDone } from './systems/intro';
import { zipSlip, zipOn, zipStop, zipStage, zipY, zipHeld, zipGrab, zipMove, zipRelease, zipDid, zipCatchY, zipCaught, zipGlow } from './systems/zip';
import { ZIP_TRACK, ZIP_ROW0, ZIP_PULL, TEASE_ART } from './data/teases';
import { talkTick, talkReset } from './ui/talk';
import { herTyping, herTyped } from './systems/herType';
import { setWaitSound, waitLog, rpgFrozen } from './render/waitCue';
import { load, save, wipeSave, freezeSaves, savesFrozen, hasSave, savedDay, autosave } from './systems/save';
import { titlePlates, titleCaption, defaultFocus, moveFocus, plateAt, inBox, plateAction, menuKey, type PlateId } from './systems/titleMenu';
import { VERSION } from './config/version';
import { versionLine } from './config/placeholders';
import { addMood } from './systems/meters';
import { tutBody, tutPage, setTutScene, setTutTargetOn, tutorialBlocked, tutClear, tutHint, tutGhostStop, queue as tutQueue, tutFlag, tutHolds, tutLog, setTutLive, setTutChime, setTutBlock, setTutHand, tutCur, tutClose, tutGot, tutTargetHovered, tutRecord, tutReset, tutToggle, tutIsOff, tutPending, tutDid, banked, tutLive, tutFlagged, setTutArrow, tutArrow, tutPin, tutTargetSeen, tutWrong, tutNudgeY, tutHelp, tutGhost, tutKeycapPressed, tutDead, setTutNudgeSound, tutDeadLog, tut } from './systems/tutorial';
import { CONDITIONS } from './data/routes';
import { TUT, RECORD_TILES, targetLine } from './data/tutorial';
import { keysHero } from './systems/tutwatch';   // the tutorial's triggers (#195, #196)
import { pcSound } from './ui/pcsound';
import { layerDefs, layersSync, layerStack, layerTable, escPress, escLog } from './ui/layers';
import { shopBuy, owns } from './systems/shop';
import type { ShopId } from './data/shop';
import { tipParts } from './ui/tipText';
import { autoSalvageTip } from './render/tips';
// the renderer's hero tables read the game's names and classes (data/heroes.ts, the one table; cast of 2026-11-27)
PK.heroNames(Object.fromEntries((['knight', 'rogue', 'mage', 'healer'] as const).map(id => [id === 'healer' ? 'priest' : id, { name: HERO_NAME[id], cls: HERO_CLASS[id] }])));

setDrinkPointed(() => hover.key === 'desk:drink');   // the fuel rush F1: the pips preview the next can while the Drink button is pointed at
(window as unknown as Record<string, unknown>).__lootnight = { hands: handsUi, clasp: { now: claspNow, view: claspView }, towel: { now: towelNow, view: towelView, start: towelStart, ready: towelPics }, bed: { now: bedScene, view: bedView, start: bedStart, tick: bedTick, ready: bedReady }, rub: { now: rubNow, view: rubView, start: rubStart, ready: rubReady }, tease: { now: teaseNow, start: teaseStart, stop: teaseBreak, fits: teaseFits, tonight: teaseTonight, view: deskTeaseView, bed: bedPicUp, bedView: bedPicView }, S, pk: PK, eyes: () => caughtLit(), beatMusicNow, leanSpeed: () => leanSpeed(), leanAt: (u: number) => leanTo(u), leanSpot: () => { const h = leanHer(); return h && { ...h, u: leanU(h.x) }; }, fuelMult: (v: number) => setRushAttackMult(v), maxHp: (h: Parameters<typeof maxHp>[0]) => maxHp(h), genItem: (ilvl: number) => genItem(ilvl), titleFrame: (o: Parameters<typeof PK.title>[0]) => PK.title(o), titleIntroEnd: () => PK.titleIntroEnd(), itemUi: { tip: () => lastRpgTip, pop: () => popView(), hits: () => panelHitsNow() }, endFrames: { results: (d: unknown, t: number) => PK.results(d, t, false).canvas, morning: (sc: string, d: unknown, art = true) => PK.morning(sc, d, false, art ? morningPic(sc) : null, art ? starPics() : {}).canvas, caught: (rung: number, t: number, line: string, art = true) => PK.caught(rung, t, line, art ? stillImage(CAUGHT_PICS[[0, 5, 6][rung - 1] ?? 0]) : null), caughtArt: (id: string) => !!stillImage(id), resultsView: () => resultsView(), morningView: () => morningView() }, save: () => save(), load: () => load(), title: () => ({ ...TT, plates: menuPlates(), introDone: TT.open >= 0 && introAt(nowS()) >= introEnd(), state: audioState(), theme: titleMusicNow(), pressReady: cueReady('press_start'), themeReady: cueReady('title_theme') }), audio: { titleDuck: titleDuckNow, titleLevel: titleMusicLevel, seam: loopSeam, state: audioState, tap: audioTap, init: initAudio, soundStatus, ambienceNow, loopPoints, soundLog, soundLogT, doorSound, musicNow, musicFor, outputLevel, muteMusic, deskMusicNow, aojSoundNow, blinkLit, blinkAge, musicOn, vaultNow, vaultLog, vaultPos, vaultWant, bufferInfo, seamStep: loopSeamStep, fuelMusic: fuelMusicNow, ahh: ahhNow, coughAhh: () => { sfx.cough(); sfx.ahh(); }, time: audioTime, herStep: (l: number) => sfx.step(l) }, herView: () => { const v = herView() as Record<string, unknown>; return { ...v, win: herDialog() ?? v.win }; }, herDialog: () => herDialog(), /* #378: the tests read her window where it is now */ herTip: (k: string) => herTip(k), noiseFx: () => noiseFxView(), noiseAdd: (v: number, src: NoiseSrc) => noiseAdd(v, src), q4: q4Hook, plog: { lines: () => LOG, text: plogText }, resultsHits: () => morningHits, endWin: () => endWin, note: { state: () => (S.g.night?.note ? { ...S.g.night.note } : null), hits: () => noteHits, k: () => (S.g.night?.note?.state === 'open' ? noteK() : 0), shown: () => noteCanvas.style.display === 'block' }, prologue: { on: proOn, step: proStep, kind: proKind, view: () => (proKind() === 'evening' ? eveningView() : prologueView()), evening: () => (evePlan ? { id: evePlan.scene.id, slot: evePlan.slot, replay: evePlan.replay, callback: evePlan.callback.line } : null), eveningNow: (i: number) => eveningNow(i), openerNow, couch: () => { introStop(); zipStop(); }, den: { on: denOn, t: denT, now: () => denNow(), ready: denReady, frame: (t: number) => PK.den(denView(t)), playing: () => [...denSrc, ...(fanSrc ? [fanSrc] : [])].filter(s => !s.ended).map(s => s.cue) }, intro: { on: introOn, beat: introBeat, take: introTake, t: introT, fade: introFade, done: introLineDone, view: introView, ready: introReady, zip: () => openerNow(-1), playing: () => introSrc.filter(s => !s.ended).map(s => s.cue) }, zip: { did: zipDid, on: zipOn, stage: zipStage, y: zipY, held: zipHeld, catchY: zipCatchY, slip: zipSlip, caught: zipCaught, glow: zipGlow, view: zipView, ready: zipReady, frame: (v: unknown) => PK.tease(v).canvas }, pick: proPick, hits: () => proHits, choose: proChoose, advance: proAdvance, done: proLineDone, sel: proSel, choosing: proChoosing, moveSel: proMoveSel, confirm: proConfirm, frame: (v: unknown) => PK.sceneFrame(v).canvas, pic: (id: string) => stillImage(id), faceStill: (f: string) => faceStill(f) }, zoneLines, lapQs: () => LAP_QS, asides: { start: startQuip, answer: quipAnswer }, cuddle: { faces: () => faceLog.map(f => ({ ...f })), outro: () => !!cudOutro, pic: (f: CuddleFace) => !!cuddlePic(f) }, launch: { desk: launchDesk, deskHits: () => liveHitsNow(), setSeen: (v: boolean) => setLaunchSeen(v ? 1 : 0), t: launchT, seek: launchSeek, skip: () => actions.dbgSkipLaunch(''), fired: launchFired, jumps: launchJumps, stage: () => T.LAUNCH_STAGES[launchStage()]?.[0] ?? 'game', seen: launchSeenPref, chat: () => (S.g.voice ? launchChatAt(S.g.voice.chat, launchT()) : null) },
  loot: { drop: (r: number, x: number) => { const e = itemEntry(genItem(Math.max(1, N().floor), r)); if (e.kind === 'item') e.item.rarity = (['common', 'uncommon', 'rare', 'epic', 'legendary'] as const)[r]; N().floorLoot.push({ entry: e, x, t: 0 }); return e.id; } } };   // test hook for the Playwright scripts (#189: a drop of rarity r at x)

// Q4's test hook (#182, test/q4.py and test/scripts/q4video.py): a scene of the reference's clips, its actions played at their
// times on Q4's clock, and the screen drawn at 474 x 232 (with the reference's scripted pointer, ptr, for the stills).
const q4Done = new Set<string>();
function q4Hook() {
  return {
    scene: (o: Parameters<typeof q4Scene>[0]) => { const n = N(); n.monitor = 'excel'; n.switching = null; n.monitorOff = 0; q4Scene(o); q4Done.clear(); q4Heard.length = 0; },
    play: (evs: (Q4Act & { t: number; key?: string })[], to: number) => {   // each action once, at its time; then on to 'to'
      const q = N().q4;
      for (const e of [...evs].sort((a, b) => a.t - b.t)) {
        const key = e.t + ':' + (e.a ?? e.key); if (e.t > to) break; if (q4Done.has(key)) continue; q4Done.add(key); if (e.t > q.t) updateQ4(e.t - q.t);
        if (e.key) for (const k of e.key) q4Key(k, false, false); else q4Do({ ...e });   // keys: as pressed (several at once)
      }
      if (to > q.t) updateQ4(to - q.t);
    },
    heard: () => q4Heard.slice(),
    /** The cues heard, rendered offline at the game's level: a WAV's samples, 44.1 kHz mono (test/scripts/q4video.py). */
    sound: async (from: number, dur: number) => Array.from(await q4RenderCues(q4Heard.slice(), from, dur)),
    draw: (tc: number, ptr?: unknown) => (PK.q4({ ...q4View(), ptr }, tc) as HTMLCanvasElement).toDataURL('image/png'),
    view: () => q4View(), click: (x: number, y: number) => q4Click(x, y), key: (k: string, c = false, a = false) => q4Key(k, c, a),
  };
}
// ---------- DOM skeleton (#49, monitor-first; docs/design/screen.md) ----------
// Left: the webcam view and her panel. Right: the desk, with the monitor on top. All RPG UI lives inside the game
// screen (the battle canvas, its overlay and the side panel); the YOU card and the feed sit on the desk.
const stage = document.getElementById('stage')!;
stage.innerHTML = `
  <div id="door"><canvas id="doorCanvas" width="${DOOR_W}" height="${DOOR_H}"></canvas><canvas id="herArea" width="148" height="360"></canvas><div id="herNote" aria-hidden="true"></div><div id="headHit" data-act="headset" aria-label="Your head: click to put the headset on or off (H)"></div></div>
  <div id="desk">
    <div id="deskInner">
      <canvas id="rsArea" width="492" height="360"></canvas><div id="deskPhone" aria-hidden="true"></div><canvas id="ebArea" width="492" height="360"></canvas><canvas id="rsSmall" width="492" height="360"></canvas>
      <div id="screen">
        <canvas id="monitor" width="${MON_W}" height="${MON_H}"></canvas>
        <canvas id="rpgArea" width="334" height="232"></canvas><div id="rpgBar" aria-hidden="true"></div>
        <canvas id="spArea" width="140" height="232"></canvas><div id="spBag" aria-hidden="true"></div>
        <div id="monUi"></div>
        <div id="ui"></div>
        <div id="toasts"></div>
      </div>
      <canvas id="dogOv" width="492" height="360"></canvas>
      <canvas id="feedArea" width="151" height="90"></canvas>
      <div id="preUi"></div>
      <canvas id="phHand" width="126" height="252"></canvas><button id="phClose" data-act="closeGame" aria-label="Put the phone down"></button>
    </div>
  </div>
  <canvas id="lapFx" width="1280" height="720"></canvas>
  <canvas id="askArea" width="640" height="360"></canvas>
  <canvas id="noteArea" width="640" height="360"></canvas>
  <canvas id="beatArea" width="640" height="360"></canvas>
  <canvas id="teaseArea" width="640" height="360"></canvas>
  <canvas id="noiseFx" width="640" height="360"></canvas>
  <div id="screens"></div>
  <canvas id="modalArea" width="640" height="360"></canvas>
  <canvas id="planArea" width="640" height="360"></canvas>
  <canvas id="morningArea" width="640" height="360"></canvas>
  <canvas id="titleArea" width="640" height="360"></canvas>
  <canvas id="prologueArea" width="640" height="360"></canvas>
  <canvas id="fuelArea" width="640" height="360"></canvas>
  <canvas id="coachArea" width="640" height="360"></canvas>
  <canvas id="tipArea" width="640" height="360"></canvas>
  <canvas id="cfxArea" width="640" height="360"></canvas>
  <canvas id="caughtArea" width="640" height="360"></canvas>
  <canvas id="microArea" width="640" height="360"></canvas>`;
// #229: the one picture on screen (ui/present.ts) over the stage, and over it the few things that are plain DOM (the
// The dev panel, the old tooltip box, the drag ghost's frame, the testers' Skip intro), laid out like the stage
const viewport = document.getElementById('viewport')!;
viewport.insertAdjacentHTML('beforeend', `<canvas id="pixels"></canvas><div id="stageTop">
  <button id="skipIntro" data-act="skipIntro" aria-label="Skip intro (testing only: straight to the town, no boot, no chat)">Skip intro ›</button>
  <div id="verTag" aria-hidden="true"><span class="vs">${VERSION}</span><span class="vf">${VERSION}</span></div>
  <div id="tooltipLayer"></div>
  <div id="ghost"></div></div><canvas id="pixelsTop"></canvas>`);
const stageTop = document.getElementById('stageTop')!;
atlasize(document.getElementById('skipIntro')!, 'silkb');
atlasize(document.getElementById('verTag')!, 'tiny');   // #389: the build's version, atlas text, in every scene (see render())   // #247: its words are the atlas's, like all text
presentInit(document.getElementById('pixels') as HTMLCanvasElement, [stage, stageTop], document.getElementById('pixelsTop') as HTMLCanvasElement);
// The dev panel: plain DOM in the system font, outside the viewport and the pixel picture (a tool, not the game's look)
document.body.insertAdjacentHTML('beforeend', `<div id="debug" style="display:none"><div class="debug"><div id="dbgTabs"></div><div id="dbgLive" class="live"></div><div id="dbgBody" class="body"></div></div></div>`);

const el = (id: string) => document.getElementById(id)!;
const doorCtx = (el('doorCanvas') as HTMLCanvasElement).getContext('2d', { willReadFrequently: true })!;   // on the CPU: her panel reads it back every frame (V4)
const monCanvas = el('monitor') as HTMLCanvasElement;
const monCtx = monCanvas.getContext('2d')!;
const cache = new Map<string, string>();
function setHtml(id: string, html: string) {
  if (cache.get(id) === html) return;
  cache.set(id, html);
  el(id).innerHTML = html;
  if (id.startsWith('dbg')) { if (id === 'dbgBody') { filterSfx(); syncLeanGain(); syncTrickTiers(); syncRushMult(); syncReadTime(); } return; }   // The dev panel is plain text in the system font
  atlasize(el(id), 'tiny');   // #247: the browser draws no text; each word is a canvas cut from the atlas
}

// ---------- Scale the 1280x720 stage to the window ----------
// V1 (#66), #229: the 640 x 360 grid at a whole number of device pixels per grid pixel, letterboxed on whole device
// pixels. k is counted in device pixels: devicePixelRatio is 1.25 or 1.5 on most Windows laptops (125 % / 150 %
// display scaling), so x2 there is 1280 x 720 *device* px, not CSS px. The picture is one canvas with a backing store
// of 640k x 360k device px (ui/present.ts), so the browser never scales the pixel art. The DOM stage under it is only
// where the pointer goes (and the dev panel): it is laid out at x2 (1280 x 720) and scaled by k / dpr / 2 to line up.
let stageScale = 1, fitDpr = 0, fits = { n: 0, mq: 0, frame: 0 };   // how many times it fitted, and from what (for the tests)
function fit() {
  fits.n++;
  const dpr = fitDpr = window.devicePixelRatio || 1;
  const cw = Math.min(window.innerWidth, window.visualViewport?.width ?? window.innerWidth), ch = Math.min(window.innerHeight, window.visualViewport?.height ?? window.innerHeight);
  const W = Math.floor(cw * dpr), H = Math.floor(ch * dpr), k = gridScale(W, H);
  const s = stageScale = k / dpr / STAGE_K;
  stage.style.transform = stageTop.style.transform = `scale(${s})`;
  const ox = Math.max(0, Math.round((W - GRID_W * k) / 2)), oy = Math.max(0, Math.round((H - GRID_H * k) / 2));   // the letterbox, whole device px
  document.documentElement.style.setProperty('--px', `${k / dpr}px`);   // one grid pixel in CSS px: the viewport is 640 x 360 of them
  Object.assign(viewport.style, { left: `${ox / dpr}px`, top: `${oy / dpr}px` });
  presentFit(k, dpr, ox, oy);
}
// a devicePixelRatio change with no resize (the window dragged to another monitor; some browsers' zoom): a media query
// on the current ratio fires once when it stops matching, then it is set up again on the new one
let dprQuery: MediaQueryList | null = null;
function watchDpr() {
  dprQuery?.removeEventListener('change', onDpr);
  dprQuery = window.matchMedia?.(`(resolution: ${window.devicePixelRatio || 1}dppx)`) ?? null;
  dprQuery?.addEventListener('change', onDpr);
}
function onDpr() { fits.mq++; fit(); watchDpr(); }
/** Every frame: a ratio that changed with no event at all (DevTools' override does that; so might a browser) re-fits too. */
function checkDpr() { if ((window.devicePixelRatio || 1) !== fitDpr) { fits.frame++; fit(); watchDpr(); } }
window.addEventListener('resize', fit); window.visualViewport?.addEventListener('resize', fit); document.addEventListener('fullscreenchange', fit);
fit(); watchDpr();
/** Fullscreen (#229): the title's button and F11. Where the page can't go fullscreen (an iframe without the permission)
 *  the button isn't shown and F11 is the browser's own. */
const canFullscreen = () => !!document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === 'function';
function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
  else if (canFullscreen()) void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
}

// ---------- The title screen (#198 to #200; claude/loot-night-title-handoff.md §2). It replaces the stand-in (#195).
// The picture, what moves and the text are the renderer's (page/title.js), on their own full-frame canvas. It opens
// the sound when it opens and reads the context's state: where sound runs (the desktop build, a browser that allows
// it), its theme plays from the first frame. The buttons (#426, docs/design/title-buttons.md) replace PRESS ANY BUTTON:
// Continue (a save) and New game (with a save, through a YES or NO box). Any gesture is the page's first: where the
// browser blocked sound, it brings the theme in, and a gesture on a button enters in the same click (press_start; the
// next screen at once). With music off in the tray the click enters, no theme. During the intro a gesture only skips it. ----------
/** The playtest build stops at the title once the week-one cliffhanger's end card is read (#312): "Week two is coming."; the dev server carries on. */
const DEV_SERVER = !!(import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV;
const weekStop = () => !RELEASE && weekOneStop(DEV_SERVER && !(window as unknown as { __lnStop?: boolean }).__lnStop);   // a release build never shows it (#426)   // __lnStop: the tests ask for the playtest build's stop on the dev server
const TT = { logoReadyAt: -1, open: -1, intro0: 0, ran: false, first: -1, press: -1, pads: [] as boolean[], padDown: -1, fsHot: false, logo: '' as '' | 'played' | 'skipped', logoSrc: null as TimedSrc | null,
  box: false, boxAt: -1, focus: 0, down: null as PlateId | null, downBy: '' as '' | 'key' | 'mouse' | 'pad' };   // seconds (performance.now); press: when a button entered the game (#426)
const introEnd = () => (PK.ready() ? PK.titleIntroEnd() : 0);
/** The intro (#201): how far into it the title is (it builds itself from void; a press skips it to its end). */
const introAt = (now: number) => now - TT.intro0;
const nowS = () => performance.now() / 1000;
/** The buttons on screen now (#426). */
const menuPlates = () => titlePlates(hasSave(), weekStop(), TT.box);
/** The buttons take input: the title is up, the intro has landed, nothing entered yet. */
const menuReady = () => S.g.screen === 'title' && !proOn() && !fuelTryOn() && TT.open >= 0 && TT.press < 0 && PK.ready() && introAt(nowS()) >= introEnd();
/** The box takes nothing in its first moment (the 0.35 s rule for every window). */
const boxGuard = () => TT.box && nowS() - TT.boxAt < T.TITLE_BOX_GUARD_SEC;
/** Any key, mouse button or pad button on the title (the handlers ran initAudio just before: it resumes the sound). Where the
 *  browser blocked sound this gesture brings the theme in; during the intro it skips it to its end and does nothing more (true). */
function titleGesture(): boolean {
  if (S.g.screen !== 'title' || TT.open < 0 || TT.press >= 0) return true;
  const now = nowS();
  if (musicOn() && !TT.ran && TT.first < 0) TT.first = now;   // blocked sound: the theme comes in from this gesture
  if (introAt(now) < introEnd()) { TT.intro0 = now - introEnd(); TT.logoSrc?.stop(0.15); TT.logoSrc = null; titleDuckRelease(); return true; }   // the intro (#201): skipped, nothing more (its sound stops with it)
  return false;
}
/** Focus on plate i (a click when it moves). */
function titleFocus(i: number) { if (i !== TT.focus) { TT.focus = i; sfx.click(); } }
/** A button pressed and released (#426): Continue and YES enter, New game enters or opens the box, NO closes it. */
function titleEnter(id: PlateId) {
  const act = plateAction(id, hasSave());
  if (act === 'box') { TT.box = true; TT.boxAt = nowS(); TT.focus = defaultFocus(menuPlates()); sfx.click(); return; }   // NO focused
  if (act === 'close') { TT.box = false; TT.focus = Math.max(0, menuPlates().findIndex(p => p.id === 'newGame')); sfx.click(); return; }   // the save untouched
  TT.press = nowS(); TT.down = null; TT.box = false;
  if (cueReady('press_start')) play('press_start'); else sfx.click();   // its own sound (#200); the click until it has decoded
  if (musicOn()) titleMusic('title_theme', 0, T.TITLE_THEME_OUT_SEC);   // the theme starts with this click where it hadn't (at full: it fades out over TITLE_THEME_OUT_SEC with the title, or into the opener's pad); playing already, nothing changes
  plog('title', { b: id, theme: musicOn() && cueReady('title_theme'), snd: audioState() });   // which button entered, whether its click started the theme
  if (act === 'continue') actions.continue(''); else actions.newGame('');
}
/** A key on the title: the menu's keys; Esc only answers in the box (NO); any other key is a gesture (sound, the intro). */
function titleKey(ev: KeyboardEvent) {
  if (['Shift', 'Control', 'Alt', 'Meta', 'F11'].includes(ev.key)) return;
  ev.preventDefault();
  if (ev.repeat) return;   // a held key never repeats a press
  const k = menuKey(ev.key, ev.code, TT.box);
  if (k === 'back') { if (TT.box && menuReady() && !boxGuard()) titleEnter('no'); return; }   // Esc on the title does nothing
  if (titleGesture() || !menuReady() || !k) return;
  if (k === 'press') { if (boxGuard()) return; TT.down = menuPlates()[TT.focus]?.id ?? null; TT.downBy = 'key'; return; }   // it enters on release
  titleFocus(moveFocus(TT.focus, menuPlates().length, k === 'up' ? -1 : 1));
}
function titleKeyUp(ev: KeyboardEvent) {
  if (TT.downBy !== 'key' || menuKey(ev.key, ev.code, TT.box) !== 'press') return;
  const id = TT.down; TT.down = null; TT.downBy = '';
  if (id && menuReady() && menuPlates()[TT.focus]?.id === id) titleEnter(id);
}
const titleCanvas = el('titleArea') as HTMLCanvasElement, titleCtx = titleCanvas.getContext('2d')!;
// #400: the Goblin Fuel try-out's can on the title (playtest builds only, after the intro): pointed at, a 1 px gold outline and it
// lifts 1 px; at the end of every FUEL_CAN_SHAKE_EVERY s a FUEL_CAN_SHAKE_SEC burst of whole-pixel jitter (view only: Math.random,
// never the game's dice). It holds still while pointed at, so it is easy to click.
let canHot = false, canJit: [number, number] = [0, 0], canJitAt = -1, canGold: HTMLCanvasElement | null = null;
const FUEL_CAN = 'fuel_can18';
function titleCanAt(ev: { clientX: number; clientY: number }): boolean {
  if (RELEASE || S.g.screen !== 'title' || proOn() || fuelTryOn() || TT.open < 0 || TT.press >= 0 || !PK.ready() || introAt(nowS()) < introEnd()) return false;
  const im = stillImage(FUEL_CAN); if (!im) return false;
  const [x, y] = canvasXY(titleCanvas, ev), [cx, cy] = T.FUEL_CAN_XY;
  return x >= cx - 1 && x < cx + im.width + 1 && y >= cy - 2 && y < cy + im.height + 1;
}
function drawFuelCan(done: number) {
  if (RELEASE) return;
  const im = stillImage(FUEL_CAN); if (!im) return;
  let [x, y] = T.FUEL_CAN_XY;
  if (canHot) {
    y -= 1;
    if (!canGold) { canGold = document.createElement('canvas'); canGold.width = im.width; canGold.height = im.height; const g = canGold.getContext('2d')!; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#f1a934'; g.fillRect(0, 0, im.width, im.height); }
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) titleCtx.drawImage(canGold, x + dx, y + dy);
  } else {
    const ph = done % T.FUEL_CAN_SHAKE_EVERY, from = T.FUEL_CAN_SHAKE_EVERY - T.FUEL_CAN_SHAKE_SEC;
    if (ph >= from) {
      const k = Math.floor((ph - from) / T.FUEL_CAN_JITTER_SEC);
      if (k !== canJitAt) { canJitAt = k; canJit = [Math.floor(Math.random() * 3) - 1, Math.floor(Math.random() * 3) - 1]; }
      x += canJit[0]; y += canJit[1];
    } else canJitAt = -1;
  }
  titleCtx.drawImage(im, x, y);
}
/** The pointer on the title's Fullscreen button (#229), through the frame's own mapping. */
function titleFsAt(ev: PointerEvent): boolean {
  const b = S.g.screen === 'title' && PK.ready() ? PK.titleFs() : null; if (!b) return false;
  const [x, y] = canvasXY(titleCanvas, ev); return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
}
document.addEventListener('pointermove', ev => {
  if (S.g.screen !== 'title' || fuelTryOn()) return;
  TT.fsHot = !TT.box && titleFsAt(ev); canHot = !TT.box && titleCanAt(ev);
  let onPlate = false;
  if (menuReady()) { const [x, y] = canvasXY(titleCanvas, ev), i = plateAt(menuPlates(), x, y); if (i >= 0) { onPlate = true; if (!TT.down) titleFocus(i); } }   // a pointer over a plate sets focus (#426)
  titleCanvas.style.cursor = TT.fsHot || canHot || onPlate ? 'pointer' : '';
});
document.addEventListener('pointerup', ev => {
  if (S.g.screen !== 'title' || TT.downBy !== 'mouse') return;
  const id = TT.down; TT.down = null; TT.downBy = '';
  if (!id || !menuReady()) return;
  const [x, y] = canvasXY(titleCanvas, ev), pl = menuPlates(), i = plateAt(pl, x, y);
  if (i >= 0 && pl[i].id === id) titleEnter(id);   // released on the plate it was pressed on
});
/** Every frame: the title while it's up (its sound, a pad's buttons, the picture). */
/** #418 (Paweł, 2026-12-12): under the try-out the title's theme holds silent, keeping its place, while the break's loop or jingle plays
 *  (and through AGAIN), as the RPG's and Excel's do in a night; back when the jingle ends, the break closes to the card, or on BACK. The
 *  speaker off fades it out as before. Every frame of the try-out (its frame returns before the title's). */
function fuelTitleTheme() { const c = titleMusicNow(); if (c) titleMusic(musicOn() ? c : null, 0, T.TITLE_THEME_OUT_SEC, fuelMusicHolds() || fuelTryPhase() === 'play' ? 0 : 1); }
function drawTitleScreen() {
  if (fuelTryOn()) { fuelTitleTheme(); return; }   // #400: the try-out over it; the title waits as it was
  const on = S.g.screen === 'title' && !proOn();
  titleCanvas.style.display = on ? 'block' : 'none';
  if (!on) {
    if (TT.open >= 0) { if (titleMusicNow() === 'title_theme') titleMusic(null, 0, T.TITLE_THEME_OUT_SEC); Object.assign(TT, { open: -1, ran: false, first: -1, press: -1, logo: '', box: false, focus: 0, down: null, downBy: '' }); TT.logoSrc?.stop(0.2); TT.logoSrc = null; titleDuckRelease(); }
    return;
  }
  const now = nowS();
  if (TT.open < 0) { TT.open = now; TT.intro0 = now; initAudio(); }   // the probe: a context made before a gesture starts suspended where sound is blocked
  if (TT.first < 0 && TT.press < 0 && audioState() === 'running') TT.ran = true;   // sound runs without a press
  // the logo's build (0.270.0, tools/sfx/title_logo.py): one cue, once, locked to the intro's clock. Only where sound already runs as the
  // intro starts (TT.ran: a cold tab is silent until the first input) and only while it can still start in step (TITLE_LOGO_LATE_SEC):
  // started a little into the intro, it starts as far into the cue; later than that it never plays. A press that skips the intro stops it.
  if (TT.logoSrc && !musicOn()) { TT.logoSrc.stop(0.15); TT.logoSrc = null; titleDuckRelease(); }
  if (!TT.logo && TT.press < 0) {
    const it0 = introAt(now);
    if (cueReady('title_logo') && TT.logoReadyAt < 0) TT.logoReadyAt = it0;   // for the tests: how far into the intro the cue had decoded
    if (it0 > T.TITLE_LOGO_LATE_SEC) TT.logo = 'skipped';
    else if (!musicOn()) TT.logo = 'skipped';   // the speaker (music off) silences it too (Paweł, 12-11)
    else if (TT.ran && cueReady('title_logo')) { TT.logoSrc = startAt('title_logo', 0, it0 + T.TITLE_LOGO_LEAD_SEC); TT.logo = TT.logoSrc ? 'played' : 'skipped'; if (TT.logoSrc) titleDuckUnder(TT.logoSrc); }
  }
  // a pad's buttons (the Gamepad API is polled): any new press is a gesture; the d-pad moves focus, A or Start presses (on its
  // release), B is NO in the box
  const pads = typeof navigator.getGamepads === 'function' ? [...navigator.getGamepads()] : [];
  const btn: boolean[] = []; for (const p of pads) p?.buttons.forEach((b, i) => { btn[i] = btn[i] || b.pressed; });
  for (let i = 0; i < btn.length; i++) {
    if (btn[i] && !TT.pads[i]) {
      initAudio();
      if (i === 1) { if (TT.box && menuReady() && !boxGuard()) titleEnter('no'); continue; }
      if (titleGesture() || !menuReady()) continue;
      if (i === 12 || i === 14) titleFocus(moveFocus(TT.focus, menuPlates().length, -1));
      else if (i === 13 || i === 15) titleFocus(moveFocus(TT.focus, menuPlates().length, 1));
      else if ((i === 0 || i === 9) && !boxGuard()) { TT.down = menuPlates()[TT.focus]?.id ?? null; TT.downBy = 'pad'; TT.padDown = i; }
    } else if (!btn[i] && TT.pads[i] && TT.downBy === 'pad' && TT.padDown === i) {
      const id = TT.down; TT.down = null; TT.downBy = '';
      if (id && menuReady() && menuPlates()[TT.focus]?.id === id) titleEnter(id);
    }
  }
  TT.pads = btn;
  // the theme: from the first frame where sound runs, from the first press where it was blocked; never with music off
  if (TT.press < 0) titleMusic(musicOn() && (TT.ran || TT.first >= 0) ? 'title_theme' : null, TT.first >= 0 ? T.TITLE_THEME_IN_SEC : T.TITLE_THEME_START_SEC, T.TITLE_THEME_OUT_SEC);
  if (!PK.ready()) return;
  const it = introAt(now), done = now - TT.intro0 - introEnd(), pl = menuPlates();
  if (TT.focus >= pl.length) TT.focus = defaultFocus(pl);
  const c = PK.title({
    t: now - TT.open, intro: it, glintT: done, twist: T.TITLE_TWIST,   // the glint's first sweep as the intro lands
    next: titleCaption(hasSave(), weekStop(), dayName(savedDay()), savedDay() + 1), ver: versionLine(VERSION),
    menu: TT.press < 0 ? { box: TT.box, plates: pl.map((p, i) => ({ ...p, focus: i === TT.focus, down: TT.down === p.id })) } : null,   // #426
    fs: canFullscreen() && TT.press < 0 ? { label: `${document.fullscreenElement ? 'WINDOWED' : 'FULLSCREEN'} F11`, hot: TT.fsHot } : null,   // #229
  });
  if (c) titleCtx.drawImage(c, 0, 0);
  if (c && TT.press < 0 && done >= 0) drawFuelCan(done);   // #400: the try-out's can, after the intro
}

// ---------- The opener (#271; claude/loot-night-prologue.md section 1) ----------
// A visual novel before the desk: her on the couch, her paper window, her TV and a soft FM pad. It plays on a new game the
// first time (banked as `prologue` in the tutorial bank, so Show tutorials again brings it back); the title's press fades
// into it, it fades to void into the launch. Under automation (the bots) and for the testers' Skip intro it does not play.
const prologueCanvas = el('prologueArea') as HTMLCanvasElement, prologueCtx = prologueCanvas.getContext('2d')!;
let proHits: { x: number; y: number; w: number; h: number; act: string; arg: string }[] = [], proLast = 0;
/** `home`: which black beat she comes home with (T.INTRO_HOME), -1 straight to the zip (the dev panel). */
function prologueBegin(home: number = T.INTRO_HOME) {
  introHush(); proStart(undefined, zipReady(), introReady() ? home : -1, denReady()); zipDid(); denDid(); denHush(); fanOut(); introDid(); talkReset(); proLast = performance.now();
  if (introOn()) titleMusic(null, 0, T.INTRO_HUSH_SEC); else if (musicOn()) titleMusic('prologue_pad', T.PROLOGUE_PAD_IN_SEC, T.PROLOGUE_PAD_OUT_SEC);
}
function prologueEnd() {
  const evening = proKind() === 'evening';
  if (!evening) tutFlag('prologue');
  titleMusic(null, 0, T.PROLOGUE_PAD_OUT_SEC); stopAmbience();
  if (evening) { const p = evePlan; evePlan = null; eveningLaunch(p, proPick()); return; }   // her evening (J3): the answer lands with the night
  startNight();
}
// ---------- Her evening (J3, 0.233.0; docs/design/evenings.md §2) ----------
// Before the night's launch, Tuesday to Sunday: the morning's button or the title's Continue plays it in the opener's frame.
// Under automation (the bots, the browser tests unless __lnEvenings) it does not play; Monday and an exhausted pool neither.
let evePlan: EvePlan | null = null;
const eveLive = () => !navigator.webdriver || !!(window as unknown as { __lnEvenings?: boolean }).__lnEvenings;
function eveningBegin(p: EvePlan) {
  evePlan = p; save();   // the save's own dice are kept before the scene: a reload shows the same scene (nothing else changed since the morning's save)
  proStart(eveningScript(p)); talkReset(); proLast = performance.now();
  if (musicOn()) titleMusic('prologue_pad', T.PROLOGUE_PAD_IN_SEC, T.PROLOGUE_PAD_OUT_SEC);
}
/** The night starts: her evening first when there is one tonight. */
function beginNight() {
  const p = eveLive() ? eveningPlan() : null;
  if (p) eveningBegin(p); else startNight();
}
/** The dev panel: a scene by its place in EVE_ALL (-1: tonight's own), played now; the night after it starts fresh. */
function eveningNow(i: number) {
  S.g.night = null; S.g.screen = 'title'; S.g.paused = false; S.g.howto = false; S.g.voice = null;
  const own = eveningPlan(), sc = EVE_ALL[i];
  const slot = !sc ? 'pool' : sc.id === 'arc_tue' ? 'tue' : sc.id === 'arc_thu' ? 'thu' : sc.id === 'arc_sat' ? 'sat' : sc.id === 'sunday' ? 'sun' : 'pool';
  const p: EvePlan | null = sc ? { scene: sc, slot, replay: false, callback: eveCallback(false), sendoff: slot === 'tue' ? EVE_SENDOFF_TUE : own?.sendoff ?? EVE_SENDOFFS[0] } : own;
  if (p) eveningBegin(p); else startNight();
}
/** The dev panel: Monday's opener from the zip, now; the night after it starts fresh. */
// The den (#617): the fan, the harp and the choir as its clock passes them; a press takes the two out, and the fan goes on at the desk till the game's own sound starts
let denFrame = -1;   // the den is drawn 30 times a second, as the approved mock
let denSrc: TimedSrc[] = [], fanSrc: TimedSrc | null = null;
const denHush = (fade: number = T.DEN_HUSH_SEC) => { for (const s of denSrc) s.stop(fade); denSrc = []; };
const fanOut = (fade = 0.1) => { fanSrc?.stop(fade); fanSrc = null; };
function denSounds() {
  const d = denDid();
  for (const cue of d.cues) { const s = startAt(cue, 0, 0); if (cue === 'den_fan') { fanOut(); fanSrc = s; } else if (s) denSrc.push(s); }
  if (d.left) { denHush(); play('creak', { bus: 'game', rate: 0.8 }); }   // his chair
}
/** The dev panel: the den alone, now; the night after it starts fresh. */
function denNow() { openerNow(); zipStop(); introStop(); denStart(); }
function openerNow(home = -1) { S.g.night = null; S.g.screen = 'title'; S.g.paused = false; S.g.howto = false; S.g.voice = null; S.g.debug = false; prologueBegin(home); }
// She comes home (#615): its sounds, held so that a click or Skip intro can stop them
let introSrc: TimedSrc[] = [];
const introHush = (fade = 0.08) => { for (const s of introSrc) s.stop(fade); introSrc = []; };
const introSay = (cue: string, k = 0) => { const s = startAt(cue, k, 0); if (s) introSrc.push(s); };
/** The black beat's sound can start: it is loaded and the browser lets it play (New game's click did). */
const introSoundReady = () => cueVariants('intro_home') > 0 && audioState() === 'running';
function introSounds() {
  const d = introDid();
  if (d.cut) introHush();
  if (d.home) introSay('intro_home', introTake()); if (d.heel) introSay('intro_heel'); if (d.coat) introSay('intro_coat'); if (d.bare) introSay('intro_bare');
}
// Monday's zip (claude/loot-night-big-teases.md §4): the pull follows the mouse; every step of it is a clack
const zipHitAt = (ev: PointerEvent) => {
  if (!zipOn() || zipStage() !== 'pull') return false;
  const [x, y] = canvasXY(prologueCanvas, ev), m = T.ZIP_HIT_PX, py = zipY(), px = ZIP_PULL.x + ZIP_TRACK[Math.min(ZIP_TRACK.length - 1, py + 5 - ZIP_ROW0)] - ZIP_TRACK[0], u = x - TEASE_ART.x, v = y - TEASE_ART.y;
  return u >= px - m && u < px + ZIP_PULL.w + m && v >= py - m && v < py + ZIP_PULL.h + m;
};
function zipSounds() {
  const d = zipDid();
  for (const k of d.steps) sfx.zipClack(k.at, k.sec);
  if (d.slip) sfx.zipSlip(); if (d.caught) sfx.zipSnag(); if (d.end) sfx.zipEnd();
}
/** Every frame: the opener while it is up (her TV and the pad under it, the picture, the typing). */
function drawPrologueScreen() {
  const on = proOn();
  prologueCanvas.style.display = on ? 'block' : 'none';
  if (!on) return;
  const now = performance.now(), dt = Math.min(0.1, (now - proLast) / 1000); proLast = now;
  if (proUpdate(dt, introSoundReady())) { introHush(); denHush(); prologueEnd(); return; }
  introSounds(); denSounds();
  if (zipOn() || introOn()) stopAmbience(); else ambience('tv', 'living', denOn() ? T.DEN_TV : 1);   // her TV, clear: you are in the room with her (nothing is on yet in the bedroom)
  if (denOn()) { if (titleMusicNow()) titleMusic(null, 0, T.INTRO_HUSH_SEC); } else if (musicOn() && !introOn()) { if (!titleMusicNow()) titleMusic('prologue_pad', T.PROLOGUE_PAD_IN_SEC, T.PROLOGUE_PAD_OUT_SEC); }
  if (!PK.ready()) return;
  if (denOn()) { const f = Math.floor(denT() * 30); if (f !== denFrame) { denFrame = f; const c = PK.den(denView(f / 30)); if (c) prologueCtx.drawImage(c, 0, 0); } proHits = []; return; }   // his room, its light in code
  const iv = introView();
  if (iv) { if (iv.say) talkTick(iv.say.line, iv.say.n); prologueCtx.drawImage(PK.tease(iv).canvas, 0, 0); proHits = []; return; }   // she comes home: no music, no room yet
  const zv = zipView();
  if (zv) { zipSounds(); talkTick(zv.say.line, zv.say.n); prologueCtx.drawImage(PK.tease(zv).canvas, 0, 0); proHits = []; return; }   // Monday's zip, then the tee
  const pv = proKind() === 'evening' ? eveningView() : prologueView(); talkTick(pv.say.line, pv.say.n);   // her line's typing blips
  const r = PK.sceneFrame(pv);
  prologueCtx.drawImage(r.canvas, 0, 0); proHits = r.hits;
}
const proHitAt = (ev: PointerEvent) => { const [x, y] = canvasXY(prologueCanvas, ev); return proHits.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) ?? null; };
prologueCanvas.addEventListener('pointerdown', ev => {
  initAudio(); ev.preventDefault();
  const h = proHitAt(ev); if (h) { sfx.click(); proChoose(Number(h.arg)); return; }
  if (ev.button === 0 && (introOn() || denOn())) { proAdvance(); return; }
  if (ev.button === 0 && zipHitAt(ev)) { zipGrab(canvasXY(prologueCanvas, ev)[1]); try { prologueCanvas.setPointerCapture(ev.pointerId); } catch { /* the pointer is gone */ } prologueCanvas.style.cursor = 'grabbing'; return; }
  if (ev.button === 0 && zipOn()) { const st = zipStage(), f = proFade(); proAdvance(); if (zipStage() !== st || proFade() !== f) sfx.click(); return; }
  if (ev.button === 0) { const wasDone = proLineDone(), step = proStep(); proAdvance(); if (wasDone && proStep() !== step) sfx.click(); }
});
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) prologueCanvas.addEventListener(t, ev => { if (zipHeld()) { zipRelease(); prologueCanvas.style.cursor = zipHitAt(ev as PointerEvent) ? 'grab' : 'default'; } });
prologueCanvas.addEventListener('pointermove', ev => { if (zipOn()) { if (zipHeld()) zipMove(canvasXY(prologueCanvas, ev)[1]); prologueCanvas.style.cursor = zipHeld() ? 'grabbing' : zipHitAt(ev) ? 'grab' : 'default'; return; } const h = proHitAt(ev); if (h) proSetSel(Number(h.arg)); prologueCanvas.style.cursor = h ? 'pointer' : 'default'; });   // hovering a row moves the heart onto it (it stays there when the pointer leaves)

// ---------- Actions ----------
const actions: Record<string, (arg: string) => void> = {
  newGame: () => {
    const dev = S.g.debug; wipeSave(); S.g = initialState(); S.g.debug = dev; plog('newgame', {}); const day = (window as unknown as { __lnDay?: number }).__lnDay;   // The dev panel stays open through a new game
    S.g.day = day ?? 0;   // __lnDay: the tests start on a later night (test only)
    if (day == null && tutLive() && !tutFlagged('prologue')) { prologueBegin(); return; }   // the opener (#271): the first time, before the launch
    startNight();
  },
  continue: () => { load(); if (cliffDue()) { cliffStart(); return; } beginNight(); },   // her evening first (J3)   // the cliffhanger waits behind a passed first Sunday (#312)
  dbgCarryOn: () => { const dev = S.g.debug; load(); S.g.debug = dev; startNight(); },   // dev panel (#312): past the playtest build's stop, into the repeat week
  startNight: () => { if (S.g.screen === 'morning' && relicWaits()) return; if (cliffDue()) { cliffStart(); return; } beginNight(); },   // the first Sunday's morning button plays the cliffhanger first (#312)
  cliffPress: () => { cliffPress(); },
  cliffEnd: () => { cliffEnd(); },
  morning: () => { if (S.g.screen === 'results') toMorning(); },
  tapHard: a => { const r = S.g.results; if (r) { r.hard = Number(a); plog('tap', { q: 'hard', v: r.hard }); } },   // the results' two taps (#275)
  tapNext: a => { const r = S.g.results; if (r) { r.again = a === 'no' ? 'no' : 'yes'; plog('tap', { q: 'next', v: r.again }); } },
  exportLog: () => plogExport(),
  ptrToggle: () => { togglePointerPref(); ptrModeChanged(); dbgNow(); },   // P1: the game's pointer or the system's (pause, the dev panel)   // pause: the playtest log as a file (#275)
  resume: () => { S.g.paused = false; },
  howtoOpen: () => { recordOpen = true; recordTab = 0; },   // the pause menu's How to play: the record of what was taught (#194)
  recordTab: a => { recordTab = Number(a); },
  recordClose: () => { recordOpen = false; },
  tutReset: () => { tutReset(); },   // Show tutorials again: they come back at their next triggers
  tutToggle: () => { tutToggle(); },
  fleeOpen: () => { if (fleeOpen()) sfx.click(); },   // Flee (#454): the plate opens its window
  fleeStay: () => { if (fleeStay()) sfx.click(); },
  fleeGo: () => { fleeGo(); },
  fleeShard: () => { if (shardCrush()) sfx.click(); },   // the Halo Shard (#455)
  tutGot: () => tutGot(),   // a stopping thought (T7): a click goes on, page by page
  tutClose: () => tutClose(),
  tutBody: () => { tutBody(); },                            // #387: a click on a callout's body: the X's own path, after the guard
  tutKey: key => { tutKeycapPressed(); pressKey(key); },   // T5: the keycap on a Lesson performs the action itself, as the key does
  tutWrong: what => tutWrong(what),                          // T5: a click on a Lesson's body: the keycap nudges
  howtoClose: () => { S.g.howto = false; S.g.voice = null; },
  voiceOk: () => voiceOk(),   // the boys' chat at 20:00: Let's go (the week, #56)
  altTab: () => { if (S.g.night) altTab(); },
  showRpg: () => { if (S.g.night && N().monitor !== 'rpg') altTab(); },
  showExcel: () => { if (S.g.night && N().monitor !== 'excel') altTab(); },
  music: () => toggleMusic(),   // the tray's speaker (#167): the music on or off
  headset: () => { if (on('headset')) toggleHeadset(); },   // Tuesday on (#56)
  ability: a => { const [h, s] = a.split(',').map(Number); queueAbility(h, s); },
  bag: id => clickBagSlot(id),
  closeSel: () => closeSelection(),
  discardYes: () => { discardYes(); setPanelPtr({ binAt: performance.now() }); },   // the confirm card (#257)
  discardKeep: () => discardKeep(),
  equip: a => equipOn(Number(a)),
  dropSel: () => dropSelected(),
  useSel: () => useSelected(),
  heroTab: a => setHeroTab(Number(a)),
  swap: a => { const [i, j] = a.split(',').map(Number); swapHeroes(i, j); },   // marching order (#52, 1.6)
  townTab: a => { if (a === 'tree' && !on('tree')) return; N().townTab = a as 'town' | 'inventory' | 'tree'; sfx.uiTab(); },   // the town side panel's tabs (#53)
  treeHero: a => { N().treeHero = a as HeroId; N().treeSel = undefined; sfx.uiTab(); },
  treeNode: a => { N().treeSel = a; sfx.ui(); },
  treeBuy: a => { const n = N(); if (n.treeHero || S.g.heroes[0]) buyNode((n.treeHero ?? S.g.heroes[0].id) as HeroId, a as NodeId); },
  treeRespec: a => respec(a as HeroId),
  // the town map (V2): the portal goes down, a service opens in the panel's Town tab, a plot lights its build row
  runCardOk: () => { const n = N(); if (n) n.runCard = null; sfx.click(); },   // the run end card's OK (#225)
  fallenSkip: () => { pressFallen(); },  // a click on the wipe's screen: a skip when it may (#234, #256); on the Gaoler's card, it finishes rising or is read (#300)
  stillSkip: () => { skipStill(); },     // a click on a still, from its card: it finishes rising, or it is read (#256, #300)
  townSpot: a => {
    const n = N();
    if (a === 'portal') { openCathedral(); return; }   // the cathedral (#210): its doors open, then the run
    if (townLocked()) return;   // the first Monday before the first run: the boys are waiting (#272)
    if ((a === 'forge' || a === 'appraiser' || a === 'auction') && !on(a)) return;   // O3 (#459): dark until its night
    if (a === 'forge' || a === 'merchant' || a === 'appraiser' || a === 'auction') { openService(a); return; }
    n.townTab = 'town'; n.svc = null; n.plotHot = a; sfx.ui();
  },
  svcClose: () => openService(null),
  svcPick: a => servicePick(a),
  svcRun: () => serviceRun(),
  svcMode: a => setServiceMode(a as 'sell' | 'gamble' | 'salvage' | 'reroll'),   // the Merchant's and the Forge's two pages (#221)
  gambleFor: a => setGambleFor(a as HeroId),
  gamble: a => { gamble(a as Slot); },
  rerollLine: a => rerollLine(N().svcPick?.[0] ?? '', Number(a)),
  rerollKeep: a => rerollKeep(Number(a)),
  skipDrop: () => skipDrop(),
  nextFloor: () => choosePath(N().safest),   // the old map's button
  path: a => choosePath(Number(a)),          // a path card on the floor map (#52, 1.5)
  curio: a => chooseCurio(a),
  pre: a => startPre(a as PreId),
  preMenu: () => { N().preMenu = null; },
  preCancel: () => cancelPre(),
  curioLeave: () => { toast('The party walks past.', '#a999bd'); sfx.uiClose(); endCurio(); },
  toTown: () => { sfx.press(); tpStart(); },   // #192: the button answers before the portal's own sound swells
  goblin: () => catchGoblin(),   // the live battle area's goblin (V2)
  rpOpen: () => { openPicks(); },   // run picks: the PICK plate (R too)
  rpTake: (i) => { takeCard(Number(i)); },
  rpSkip: () => skipPick(),
  rpReroll: () => rerollPick(),
  rpClose: () => closePicks(),
  rpRelic: (i) => { takeRelic(Number(i)); },   // RP4: a boss's relic
  relicTake: () => { relicHold(true); },   // the Reliquary on the floor: held, as Space (E4, #537); the release is document's pointerup
  relicOpen: () => { relicOpen(); },
  relicClose: () => { relicClose(); sfx.click(); },
  relicPick: a => { relicPick(a as HeroId); },
  lootTake: (id) => { takeDrop(id); },   // a click on a drop's pillar takes it (#189)
  goldTake: (id) => { takeGold(Number(id)); },   // a click on a pile of gold (#219)
  pickFloor: a => pickStartFloor(Number(a)),   // #52, 1.4: the town's floor picker
  gate: () => openCathedral(),
  sleep: () => endNight('sleep'),
  build: a => buildCity(a as 'training'),
  portal: () => { sfx.press(); openCathedral(); },
  openPhone: () => openPhone(tutCur()?.id === 'phone' ? 'babe' : undefined),
  openMonster: () => drinkOrInspect(),
  inspectClose: () => { inspectOpen = false; },
  inspectDrink: () => { inspectOpen = false; openMonster(); },
  cancelMonster: () => cancelMonster(),
  cablesHide: () => { cablesHidden = true; },
  textReply: () => textReply(),
  mom: a => momReply(Number(a)),
  speaker: () => answerSpeaker(),
  decline: () => declineCall(),   // the red button on the ringing desk phone (V3)
  talk: a => talkPick(Number(a)),
  boss: a => bossPick(Number(a)),
  closeGame: () => closeGame(false),
  // the phone in your hand (V8, #73): its apps and her chat
  phApp: a => { const n = N(); n.phApp = a as 'home'; n.home.pick = ''; if (a === 'babe') herRead(); if (a === 'boys') boysRead(); if (a === 'shop') n.shopSeen = true; sfx.click(); },   // O8: opening the Shop clears tonight's gold dot
  // the Home app (step 6.2, #57): a device's sheet (speaker:kitchen picks the speaker in that room), its room, use it
  homePick: a => { const h = N().home, [id, room] = a.split(':'); h.pick = id as DeviceId | ''; if (room) h.pickRoom = room as Room; else if (id === 'vacuum') h.pickRoom = 'living'; sfx.click(); },
  homeRoom: a => { N().home.pickRoom = a as Room; sfx.click(); },
  homeUse: () => { const h = N().home; if (h.pick && useDevice(h.pick, h.pickRoom)) h.pick = ''; },
  homeTea: () => { orderTea(); },
  charge: () => startPre('charge'),
  comingBabe: () => comingBabe(),   // come to bed (#89): the night ends with her
  herAsk: () => takeAsk(),           // her towel, her wine (#93, #88)
  lapSitAnswer: a => lapSitAnswer(Number(a)),   // on your lap (#86)
  photoOpen: a => (isShot(a) ? openShot(a) : openPhoto(Number(a))),          // her photo (#92), or a screenshot of the boys (E6, #547)
  photoClose: () => closePhoto(),
  photoNoop: () => {},
  shopTab: a => { N().shopTab = a as 'you'; N().shopPage = 0; sfx.click(); },
  shopPage: a => { const n = N(); n.shopPage = Math.max(0, (n.shopPage ?? 0) + (a === 'next' ? 1 : -1)); sfx.click(); },   // O8: the Extras' pages
  shopBuy: a => { if (shopBuy(a as ShopId)) shopFlashed(a); else sfx.bad(); },
  phScroll: a => { if (a === 'end') phScroll.reset(); else phScroll.wheel(Number(a)); },   // the chip back to the newest (#140)
  // Debug (dev panel)
  dbgTab: a => { dbg.tab = a as DbgTab; dbgNow(); },
  dbgSide: () => { dbg.right = !dbg.right; dbgNow(); },
  // New player: the progress save and the prefs' banks (tutorial, party lines, town chat, music) go, then a reload to the
  // title. A second click within 4 s does it; nothing is written after (save.ts and prefs.ts stop writing). The playtest log stays.
  dbgWipe: () => {
    const now = performance.now();
    if (dbg.wipeArmed < now) { dbg.wipeArmed = now + 4000; dbgNow(); setTimeout(dbgNow, 4050); return; }
    freezeSaves(); wipeSave(); wipePrefs(); location.reload();
  },
  dbgSpeed: a => { S.g.timeScale = Number(a); dbgNow(); },
  dbgLife: () => { S.g.realLifeOff = !S.g.realLifeOff; dbgNow(); },
  dbgNear: () => { (T as { NEAR_SKIPS_FAR: boolean }).NEAR_SKIPS_FAR = !T.NEAR_SKIPS_FAR; dbgNow(); },   // H2 (#479): play near and far both ways
  dbgGrid: () => { toggleGrid(); dbgNow(); },   // #229: Show grid, a line between grid pixels every 8
  fullscreen: () => toggleFullscreen(),   // #52, 1.1: nobody is home
  dbgVisit: a => triggerVisitNow((a || undefined) as VisitKind | undefined),
  dbgAsk: a => { const n = N(), ap = n.apt; if (n.visit.stage !== 'idle') return; ap.activity = a === 'wine' ? 'bath' : 'shower'; ap.room = 'bathroom'; ap.moving = 0; ap.asleep = false; ap.t = 60; ap.cued = false; startAsk(a as 'towel' | 'wine'); },
  dbgBath: () => { const ap = N().apt; ap.activity = 'bath'; ap.room = 'bathroom'; ap.moving = 0.5; ap.asleep = false; ap.t = 130; ap.cued = false; ap.ajar = true; ap.towelAsk = true; ap.wineAt = 110; },
  dbgSelfie: a => sendSelfie(a || undefined),   // her photo (#92)
  // The Real life tab (#543, systems/devher.ts): each of her moments now, whatever the night
  dbgHerVisit: a => { devVisit(a); caughtReset(); },
  dbgHerSkip: () => { devHer.skip = !devHer.skip; dbgNow(); },
  dbgHerAct: a => { const [id, i] = a.split(':'); devAct(id, Number(i)); caughtReset(); dbgNow(); },
  dbgHerFree: () => { devHer.held = null; dbgNow(); },
  dbgHerArm: a => { devHer.arm = devHer.arm === a ? '' : a as 'tell'; dbgNow(); },
  dbgHerPhoto: a => devPhoto(a),
  dbgShot: a => openShot(a),
  dbgHerText: a => devText(a),
  dbgHerNote: a => devNote(Number(a)),
  dbgHerMorning: a => devMorning(a),
  dbgHerMood: a => devMood(Number(a)),
  dbgHerGw: a => devGoodwill(Number(a)),
  dbgLapSit: () => { const n = N(); if (n.visit.stage !== 'idle') return; triggerVisitNow('chat'); n.visit.lapSit = true; },   // the lap sit (#86)
  dbgBedTease: () => { const n = N(); if (n.visit.stage !== 'idle') return; triggerVisitNow('tease'); n.visit.bed = true; n.visit.from = 'night'; n.apt.asleep = false; },   // come to bed (#89)
  hideCans: () => { hideCans(); },
  takePlate: () => takePlate(),
  chatAnswer: a => chatAnswer(Number(a)),
  quipAnswer: a => quipAnswer(Number(a)),   // her aside (0.228.0)
  turnAnswer: a => turnAnswer(Number(a)),   // the first Monday's turn (#272)
  cuddle: a => cuddleAnswer(a === '1'),
  cuddleQuit: () => endCuddle(null),
  dbgGaoler: () => { const n = N(); if (n.location !== 'dungeon' || n.fallen) return; S.g.tipsSeen = S.g.tipsSeen.filter(k => k !== 'still:gaoler_dead' && k !== 'gaoler:dead'); S.g.gaolerDown = false; gaolerFirstKill(); relicDue('bailiff'); n.enemies = []; n.reserve = []; n.pack = null; debugEndFloor(); },   // his first kill, forced: the still before the map (#256)
  dbgCliff: () => { S.g.weekOne = 'due'; cliffStart(); },   // dev panel: the week-one cliffhanger now (#312)
  dbgFall: () => { const n = N(); S.g.tipsSeen = S.g.tipsSeen.filter(k => k !== 'still:the_fall'); n.still = { id: 'the_fall', t: 0, skip: null }; },   // the Judgment, again (a dev hook; in play it comes at the first descent to floor 6, W7, #313)
  dbgBellringer: () => { const n = N(); if (n.location !== 'dungeon' || n.fallen) return; S.g.tipsSeen = S.g.tipsSeen.filter(k => k !== 'still:bellringer_dead'); bossFirstKill('bellringer_dead'); relicDue('shark'); n.enemies = []; n.reserve = []; n.pack = null; debugEndFloor(); },   // his first kill, forced: the still before the floor map (#313)
  dbgInquisitor: () => { const n = N(); if (n.location !== 'dungeon' || n.fallen) return; S.g.tipsSeen = S.g.tipsSeen.filter(k => k !== 'still:inquisitor_dead'); bossFirstKill('inquisitor_dead'); relicDue('landlord'); n.enemies = []; n.reserve = []; n.pack = null; debugEndFloor(); },   // the same for the Inquisitor (#314)
  dbgMom: () => spawnInterrupt('mom', true),
  dbgBoss: () => spawnInterrupt('boss', true),
  dbgCall: a => spawnInterrupt(a as 'courier', true),
  dbgGoblin: () => { spawnGoblin(); sfx.goblin(); },
  dbgSfx: a => audition(a),
  dbgCalm: () => { N().apt.calm += 30; toast(`Debug: her next visit waits (calm ${Math.round(N().apt.calm)} s).`, '#a999bd'); },   // the framework's debug action (#19)
  dbgEpic: () => dbgDrop(itemEntry(genItem(N().floor, 3))),
  dbgLeg: () => dbgDrop(itemEntry(genItem(N().floor, 4))),
  dbgAsc: () => { const n = N(), k = (['knight', 'rogue', 'mage', 'healer'] as const).filter(id => S.g.heroes.some(h => h.id === id)); n.dbgAsc = (n.dbgAsc ?? -1) + 1; dbgDrop(itemEntry(genAscendant(k[n.dbgAsc % k.length], n.floor))); },   // E1 (#534): the tier's only source until E3, the next hero's a click
  dbgMap: () => N().dropQueue.push(mapEntry('vault')),
  dbgGold: () => { S.g.gold += 1000; S.g.mats += 30; },
  dbgMood: () => addMood(20),
  dbgClock: () => { N().clock += 60; },
  dbgFloor: () => debugEndFloor(),
  dbgSkipLaunch: () => { skipLaunch(); stopLaunchSound(); },   // the launch (#127): straight to its end, its sound stopped
  // Skip intro (#191, testing only, TEST_SKIP_INTRO): the launch to its end, the boys' chat down (it still goes into The
  // Boys' thread), the How-to cards closed: the town, the night on
  skipIntro: () => { if (!T.TEST_SKIP_INTRO) return; if (proOn()) { proSkip(); return; } if (!S.g.night) return; skipLaunch(); stopLaunchSound(); chatDown(); S.g.howto = false; S.g.voice = null; sfx.click(); },
  dbgTease: a => { if (S.g.night && S.g.screen === 'night') { S.g.debug = false; S.g.paused = false; N().monitor = 'rpg'; N().switching = null; teaseStart(a as 'mouse' | 'kiss' | 'legs' | 'clasp', true); } },
  dbgBedPic: () => { const n = S.g.night; if (!n || S.g.screen !== 'night') return; S.g.debug = false; S.g.paused = false; devVisit('bed'); Object.assign(n.visit, { looked: T.BED_PIC_AT, pic: 0, picOff: false }); },
  dbgRub: a => { const n = S.g.night; if (!n || S.g.screen !== 'night' || !rubReady(a as RubScene)) return; S.g.debug = false; S.g.paused = false; S.g.howto = false; n.deskTease = null; n.monitor = 'rpg'; n.switching = null; n.rub = null; rubStart(a as RubScene, true); },   // the dev panel's (#621): nothing spent, nothing paid
  dbgTowel: a => { const n = S.g.night; if (!n || S.g.screen !== 'night' || !towelPics()) return; S.g.debug = false; S.g.paused = false; S.g.howto = false; n.deskTease = null; n.monitor = 'rpg'; n.switching = null; n.rub = null; towelStart(true, (a || undefined) as 'give' | 'caught' | undefined); },   // the dev panel's (#629): nothing spent, nothing paid
  dbgHand: a => { const n = S.g.night; if (!n || S.g.screen !== 'night' || !handsUi) return; S.g.debug = false; S.g.paused = false; S.g.howto = false; n.deskTease = null; n.monitor = 'rpg'; n.switching = null; n.rub = null; n.towel = null; handsUi.start(a); },   // the dev panel's (#634 to #636): nothing spent, nothing paid
  dbgBed: a => { if (!S.g.night || S.g.screen !== 'night' || !bedReady()) return; S.g.debug = false; S.g.paused = false; S.g.howto = false; bedStart(a === 'morning' ? 'morning' : Number(a) as 1 | 2 | 3, { dev: true, clock: a === '1' ? 23.5 * 60 : 25.5 * 60 }); },   // the dev panel's (#625): the night waits under it, nothing remembered, nothing paid
  dbgOpener: a => openerNow(a === '' || a == null ? -1 : Number(a)),
  // the first Monday's desktop (#619): the double click opens the game (its own cues, but a player who has seen the launch lands on the login), a joke opens on one click
  desk98: a => { if (!deskClick(a as DeskIcon | 'close')) return; if (a !== 'aoj') play('mouse'); else if (launchT() >= T.LAUNCH_LOGIN_AT) { play('mouse'); play('mouse', { when: 0.125 }); } },
  dbgDen: () => denNow(),
  dbgEvening: a => eveningNow(Number(a)),   // J3: Evening now (-1, tonight's) or a scene from the picker
  dbgDay: a => { S.g.day = Number(a); startNight(); S.g.voice = null; S.g.howto = false; },   // the week (#56): play this night (0 = Monday) from 20:00, straight in (no chat, no cards: #173)
  dbgRogue: () => { if (!S.g.heroes.some(h => h.id === 'rogue')) { S.g.day = Math.max(1, S.g.day); ensureParty(); S.g.heroes.forEach(h => { h.hp = maxHp(h); }); } },   // #52, 1.7
  dbgHook: () => hookLine(),
  dbgShove: () => shoveLine(),
  lapAns: a => lapAnswer(Number(a)),
  dbgDog: () => triggerDog(),
  dbgUnplug: () => triggerUnplug(),
  dbgLap: () => startLap(),
  autoSalvage: () => { S.g.autoSalvage = !S.g.autoSalvage; sfx.uiToggle(S.g.autoSalvage); },
  lock: a => toggleLock(a),
  dbgDebt: () => { N().tired = Math.min(100, N().tired + 20); },
};
// The night waits for Let's go and the How-to cards after it (#173, ui/hold.ts): every action but those (and the debug
// ones) is refused until then, from wherever it came (the game, the desk, her panel, the phone), and points at Let's go.
const HELD_OK = new Set(['voiceOk', 'desk98', 'howtoClose', 'skipIntro', 'ptrToggle', 'photoOpen', 'photoClose', 'photoNoop']);   // the boys' screenshots open while their chat is up (E6, #547); the first Monday's desktop (#619)
for (const k of Object.keys(actions)) {
  if (HELD_OK.has(k) || k.startsWith('dbg')) continue;
  const f = actions[k];
  actions[k] = a => { if (nightHeld()) { heldRefused(); return; } f(a); };
}
function heldRefused() { nudgeLetsGo(); sfx.nope(); }
function dbgDrop(e: ReturnType<typeof itemEntry>) { const n = N(); if (n.location === 'dungeon' && n.phase !== 'mapChoice') n.floorLoot.push({ entry: e, x: 330 + n.floorLoot.length * 30, t: 0 }); else n.dropQueue.push(e); }

// ---------- Tactile input: drag (slide, lift, pull) and hold (face unlock, drink) ----------
let drag: { id: string; axis: string; dir: number; dist: number; x0: number; y0: number; t0: number; p: number } | null = null;
function setDrag(p: number) { const g = S.g.night?.game; if (g && g.kind === 'phone') g.drag = p; }
function setHold(on: boolean) { if (!S.g.night) return; setPhoneHold(on); }

// ---------- Inventory: hover tooltips, drag to equip / unequip, right-click to equip ----------
// rect: the item's square in panel px; over: the drop target under it ('slot:weapon', 'hero:2', 'bag'); bad: class gear
// the hero it would land on can't wear (#113): the ghost wears a crimson ring and shakes on a slot or a card it can't go
let inv: { key: string; x0: number; y0: number; moved: boolean; shot?: HTMLCanvasElement; rect?: { x: number; y: number; w: number; h: number }; over?: string; bad?: boolean; ring?: HTMLCanvasElement } | null = null;
/** The item's own cell as the side panel drew it (grid px), for the drag ghost: the picked-up item looks the same as in the bag. */
function cellShot(h: { x: number; y: number; w: number; h: number }): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = h.w; c.height = h.h;
  c.getContext('2d')!.drawImage(el('spArea') as HTMLCanvasElement, h.x, h.y, h.w, h.h, 0, 0, h.w, h.h);
  return c;
}
/** The ghost's canvas: the cell with a 1 px border round it, crimson when it can't go on (the bag's ring, #113). */
function ghostCell(shot: HTMLCanvasElement, bad: boolean, c?: HTMLCanvasElement): HTMLCanvasElement {
  if (!c) { c = document.createElement('canvas'); c.width = shot.width + 2; c.height = shot.height + 2; c.className = 'ghost-cell'; c.style.width = `${c.width * 2}px`; c.style.height = `${c.height * 2}px`; }
  const g = c.getContext('2d')!; g.clearRect(0, 0, c.width, c.height); g.drawImage(shot, 1, 1);
  if (bad) { g.fillStyle = '#d23c5a'; g.fillRect(0, 0, c.width, 1); g.fillRect(0, c.height - 1, c.width, 1); g.fillRect(0, 0, 1, c.height); g.fillRect(c.width - 1, 0, 1, c.height); }
  return c;
}
const toStage = (ev: PointerEvent | MouseEvent) => { const [x, y] = frameXY(ev); return { x: x * STAGE_K, y: y * STAGE_K }; };   // #229: the frame's own mapping, in stage px (x2)
const ghost = () => el('ghost');
/** The ghost shakes (#113): the bag square's hops (shakeDx), in whole grid px (x2 on the stage). */
let ghostShakeAt = 0;
function shakeGhost() {
  const t0 = ghostShakeAt = performance.now(), dur = T.WRONG_CLASS_SHAKE_SEC * 1000;
  const step = () => {
    if (ghostShakeAt !== t0) return;
    const p = Math.min(1, (performance.now() - t0) / dur);
    ghost().style.transform = p < 1 ? `translateX(${shakeDx(p) * 2}px)` : '';
    if (p < 1) requestAnimationFrame(step);
  };
  step();
}
/** Held past PICKUP_HOLD_SEC, a bag item is picked up (#114): an open item window closes, so the gear slots it lights
 *  (and could land on) show. Let go without a drag, it is a click as before and selects the item. */
function pickUp(key: string) { window.setTimeout(() => { if (inv?.key === key && S.g.night) S.g.night.selected = null; }, T.PICKUP_HOLD_SEC * 1000); }
/** Where a drag would land: a gear slot ('slot:weapon'), a party card ('hero:2'), the bag ('bag'), the trash can
 *  ('trash', #148), or nowhere (''). */
function dropAt(ev: PointerEvent): string {
  const under = document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null;
  const dropEl = under?.closest('[data-drop]') as HTMLElement | null;
  if (under?.id === 'rpgArea' && fieldZoneOn()) return 'field';   // the fight takes a discard (#257)
  return under?.id === 'spArea' ? panelDrop(ev) : dropEl?.dataset.drop ?? '';
}
/** The battle area takes a dragged item as a discard (#257) only in the dungeon with nothing over it: not in town, on the
 *  floor-choice map, at a curio's window, over the phone, the Energy break or the Cuddle, a wipe's screen, a pause or
 *  a window of the game's own. (In Excel or mid alt-tab the canvas is hidden and cannot be hit at all.) */
function fieldZoneOn(): boolean {
  const g = S.g, n = g.night;
  if (!n || g.paused || g.howto || inspectOpen || tutHolds() || n.photo || caughtT(performance.now()) >= 0) return false;
  return n.location === 'dungeon' && n.monitor === 'rpg' && n.monitorOff <= 0 && !n.switching && !n.game && !n.fallen && !n.still   // no zone under a still (#256)
    && n.phase !== 'mapChoice' && n.phase !== 'curio' && n.phase !== 'fallen' && !n.paths;
}
/** A bag item whose drop target can't wear it (class gear, #113): a party card under it, else the selected hero. Over
 *  the trash can: a locked item (#148). */
function dragBad(key: string, over: string): boolean {
  const [kind, a, b] = key.split(':');
  if (over === 'trash' || over === 'field') return !!(kind === 'bag' ? isLocked(a) : kind === 'gear' && S.g.heroes[Number(a)]?.gear[b as 'weapon']?.locked);   // the trash can keeps a locked item out (#148)
  const e = kind === 'bag' ? S.g.bag.find(x => x.id === a) : undefined;
  if (!e || e.kind !== 'item') return false;
  const [dk, dv] = over.split(':'), h = S.g.heroes[dk === 'hero' ? Number(dv) : N().heroTab];
  return !!h && !canWear(h, e.item);
}
/** Let go where it can't go: the item flies back to its square, then lands there (and shakes, if it was refused). */
let homeTimer = 0;
function ghostHome(rect: { x: number; y: number }, lift: string, id: string) {
  const g = ghost(), sp = el('spArea').getBoundingClientRect(), st = stage.getBoundingClientRect(), k = sp.width / 140 / stageScale;
  g.style.transition = `left ${T.GHOST_RETURN_SEC}s ease-in, top ${T.GHOST_RETURN_SEC}s ease-in`;
  void g.offsetWidth;
  g.style.left = `${(sp.left - st.left) / stageScale + (rect.x - 1) * k}px`; g.style.top = `${(sp.top - st.top) / stageScale + (rect.y - 1) * k}px`;
  clearTimeout(homeTimer);
  homeTimer = window.setTimeout(() => {
    g.style.display = 'none'; g.style.transition = ''; setPanelPtr({ lift: null });
    const n = S.g.night; if (n?.reject?.id === id) n.reject.t = T.WRONG_CLASS_SHAKE_SEC;   // it shakes once it's back in its square
  }, T.GHOST_RETURN_SEC * 1000);
}
function ghostDone() { clearTimeout(homeTimer); const g = ghost(); g.style.display = 'none'; g.style.transition = ''; g.style.transform = ''; ghostShakeAt = 0; setPanelPtr({ lift: null }); }

document.addEventListener('pointermove', ev => {
  const p = toStage(ev);
  if (inv) {
    if (!inv.moved && Math.hypot(ev.clientX - inv.x0, ev.clientY - inv.y0) > 6) {
      inv.moved = true;
      ghostDone();
      const [kind, a, b] = inv.key.split(':');
      const entry = kind === 'bag' ? S.g.bag.find(e => e.id === a) : kind === 'gear' ? (() => { const it = S.g.heroes[Number(a)]?.gear[b as 'weapon']; return it ? { kind: 'item' as const, id: it.id, item: it } : undefined; })() : undefined;
      const h = kind === 'hero' ? S.g.heroes[Number(a)] : null;
      ghost().innerHTML = entry && inv.shot ? '' : entry ? entryIcon(entry, 34) : h ? `<span class="ghost-hero" style="border-color:${HERO_COLORS[h.id]}">${HERO_NAME[h.id]} <small>${HERO_CLASS[h.id]}</small></span>` : '';
      if (h && !entry) atlasize(ghost());
      if (entry && inv.shot) { inv.bad = dragBad(inv.key, ''); inv.ring = ghostCell(inv.shot, inv.bad); ghost().appendChild(inv.ring); }   // the item's own cell, at the grid's pixel (x2 on the stage)
      ghost().classList.toggle('hero', !!h); ghost().classList.toggle('cell', !!(entry && inv.shot)); ghost().style.display = 'block';
      if (entry && inv.shot) setPanelPtr({ lift: kind === 'bag' ? `bag:${a}` : `gear:${b}`, hover: null });   // in your hand: its square is empty
    }
    if (inv.moved) {
      const zoneItem = (inv.key.startsWith('bag:') || inv.key.startsWith('gear:')) && fieldZoneOn() && !dragBad(inv.key, 'field');
      setFieldPtr({ zone: zoneItem, hot: zoneItem && (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.id === 'rpgArea' });
      const half = inv.ring ? inv.ring.width : 20; ghost().style.left = `${p.x - half}px`; ghost().style.top = `${p.y - half}px`; hover.key = '';
      if (inv.ring && inv.shot) {
        const over = dropAt(ev), bad = dragBad(inv.key, over);
        if (bad !== inv.bad) { inv.bad = bad; ghostCell(inv.shot, bad, inv.ring); }
        if (over !== inv.over) {
          inv.over = over; setPanelPtr({ trash: over === 'trash' || over === 'field' });   // over the fight the bin glows too: it is a discard (#257)
          ghostShakeAt = 0; ghost().style.transition = 'transform 0.08s'; ghost().style.transform = over === 'trash' && !bad ? `scale(${T.TRASH_GHOST_SCALE})` : '';   // over the trash can it shrinks, going in (#148)
          if (bad && /^(slot|hero|trash|field)/.test(over)) { ghost().style.transition = ''; shakeGhost(); }   // onto a slot or a card it can't go on (or a locked item onto the trash)
        }
      }
    }
  } else if (!['rpgArea', 'spArea', 'rsArea', 'herArea', 'ebArea', 'headHit'].includes((ev.target as HTMLElement).id)) {   // the renderer's canvases (V2, V3) and his head (#103) set their own hover
    const t = (ev.target as HTMLElement).closest('[data-item],[data-tip]') as HTMLElement | null;
    hover.key = t ? (t.dataset.item ?? t.dataset.tip!) : ''; hover.x = p.x; hover.y = p.y;
  }
  if (!drag) return;
  const d = ((drag.axis === 'x' ? ev.clientX - drag.x0 : ev.clientY - drag.y0) * drag.dir) / stageScale / drag.dist;
  drag.p = Math.max(0, Math.min(1, d));
  setDrag(drag.p);
});
document.addEventListener('pointerup', ev => {
  if (inv && S.g.night) {
    const { key, moved, rect, ring } = inv; inv = null; setPanelPtr({ hold: null });
    const [kind, a, b] = key.split(':');
    let went = false;
    if (!moved) { if (kind === 'bag') clickBagSlot(a); else if (kind === 'hero') actions.heroTab(a); }
    else {
      const [dk, dv] = dropAt(ev).split(':');
      if (kind === 'bag' && dk === 'slot') went = equipItemOn(a, N().heroTab, dv);
      else if (kind === 'bag' && dk === 'hero') went = equipItemOn(a, Number(dv));
      else if (kind === 'gear' && dk === 'bag') went = unequip(Number(a), b);
      else if (kind === 'hero' && dk === 'hero' && dv !== a) actions.swap(`${a},${dv}`);
      else if (dk === 'field' && (kind === 'bag' || kind === 'gear')) {   // dropped on the fight (#257): a discard, not a floor drop
        const id = kind === 'bag' ? a : S.g.heroes[Number(a)]?.gear[b as 'weapon']?.id;
        if (kind === 'bag' && N().dropPopup) { clickBagSlot(a); went = !S.g.bag.some(e => e.id === a); }   // Bag full: what clicking that bag item does (swap it for the new drop)
        else if (id) { went = discardItem(id) === 'gone'; if (went) setPanelPtr({ binAt: performance.now() }); }
      }
      else if (dk === 'trash' && (kind === 'bag' || kind === 'gear')) {   // into the trash can, gone (#148): no question asked
        went = trashItem(kind === 'bag' ? { bag: a } : { hero: Number(a), slot: b });
        if (went) setPanelPtr({ binAt: performance.now() });
      }
    }
    setPanelPtr({ trash: false }); setFieldPtr({ zone: false, hot: false });
    // an item that didn't go anywhere goes back to its square (#113); anything else, the ghost just goes
    if (moved && ring && rect && !went) ghostHome(rect, kind === 'bag' ? `bag:${a}` : `gear:${b}`, kind === 'bag' ? a : '');
    else ghostDone();
  }
  setHold(false);
  if (!drag) return;
  const { id, p, t0 } = drag; drag = null;
  const ms = performance.now() - t0;
  if (id === 'answer') answerSlide(p);   // the phone's slide to answer (V8: dragged on its canvas)
  void ms;
  setDrag(0);
});
// Desk phone: grab it and swipe left or right to flip it over; a tap (no swipe) answers.
let pswipe: { x0: number; dx: number; moved: boolean; chat?: string } | null = null;
document.addEventListener('pointerdown', ev => {
  const t = ev.target as HTMLElement;
  if (!S.g.night || S.g.paused) return;
  if (t.id === 'rsArea' && deskHitAt(ev)?.act === 'phone') { ev.preventDefault(); ev.stopImmediatePropagation(); pswipe = { x0: ev.clientX, dx: 0, moved: false, chat: deskHitAt(ev)?.arg }; sfx.click(); }   // the phone lying on the desk (V3)
}, true);
document.addEventListener('pointermove', ev => {
  if (S.g.night?.game?.kind === 'cuddle') {   // V9 (#74): her heart follows the mouse anywhere, the hand only over her window
    const [x, y] = ebXY(ev), wx = x - CUD_WIN.x, wy = y - CUD_WIN.y;
    cuddlePointer(...winToCuddle(wx, wy));
    cudMouse = wx >= 0 && wy >= 0 && wx < CUD_WIN.w && wy < CUD_WIN.h ? [wx, wy] : null;
  }
  if (!pswipe) return;
  pswipe.dx = (ev.clientX - pswipe.x0) / stageScale;
  if (Math.abs(pswipe.dx) > 6) pswipe.moved = true;
});
document.addEventListener('pointerup', () => {
  if (!pswipe) return;
  const { dx, moved, chat } = pswipe; pswipe = null;
  if (Math.abs(dx) >= 45) togglePhoneDown();
  else if (!moved) openPhone(tutCur()?.id === 'phone' ? 'babe' : chat === 'babe' || chat === 'boys' ? chat : undefined);
  hover.key = '';   // the desk's tip goes with it (the phone is in your hand, or face down)
});
// The webcam view: hold the door to peek; click the plan on the wall to open it (#35).
let planOpen = false;
const camXY = (ev: PointerEvent) => { const [x, y] = canvasXY(el('herArea') as HTMLCanvasElement, ev); return [x * 2, y * 2] as const; };   // the webcam canvas's px (V4: under her panel, the same size)
// The live battle area (V2): its hit regions are in grid px; the tooltip keys are the old ones ('skill:h:s', 'text:...').
const rpgXY = (ev: PointerEvent) => canvasXY(el('rpgArea') as HTMLCanvasElement, ev);   // #229: through the picture's own k, dpr and letterbox
el('rpgArea').addEventListener('pointerdown', ev => {
  if (ev.button !== 0 || !S.g.night || S.g.paused || tpLocked()) return;   // the town portal's first 1.9 s: nothing in the battle area answers (#309)
  const [x, y] = rpgXY(ev), h = liveHitAt(x, y);
  if (!h || !h.act) return;
  ev.preventDefault(); ev.stopPropagation(); hover.key = '';
  if (h.act !== 'stillSkip' && h.act !== 'fallenSkip' && h.act !== 'desk98' && liveDragStart(x, y)) { (el('rpgArea') as HTMLElement).setPointerCapture(ev.pointerId); return; }   // a portrait or a hero: maybe a swap (never under a still or a wipe's screen, #256: the click skips)
  actions[h.act]?.(h.arg);
});
el('spArea').addEventListener('pointerdown', () => tutGhostStop(), true);   // gear's ghost hand (#304): a press on the panel stops it, the pointer is his
// the side panel's canvas (#53): its hit regions are in panel px (140 x 232)
const spXY = (ev: PointerEvent) => canvasXY(el('spArea') as HTMLCanvasElement, ev);
el('spArea').addEventListener('pointerdown', ev => {
  if (ev.button !== 0 || !S.g.night || S.g.paused || tpLocked()) return;   // ... nor the side panel (#309)
  const [x, y] = spXY(ev), h = panelHitAt(x, y);
  if (!h || !h.act) return;
  ev.preventDefault(); ev.stopPropagation(); hover.key = '';
  // an item: pick it up (drag to equip or unequip, as the DOM bag did); a click without a drag selects it
  if (h.act === 'bagCell') { inv = { key: `bag:${h.arg}`, x0: ev.clientX, y0: ev.clientY, moved: false, shot: cellShot(h), rect: h }; setPanelPtr({ hold: { id: h.arg, at: performance.now() } }); pickUp(`bag:${h.arg}`); return; }   // held: its slot lights (#114)
  if (h.act === 'gearCell') { const it = S.g.heroes[N().heroTab]?.gear[h.arg as 'weapon']; if (it) inv = { key: `gear:${N().heroTab}:${h.arg}`, x0: ev.clientX, y0: ev.clientY, moved: false, shot: cellShot(h), rect: h }; return; }
  // a party card: a click picks the hero, a drag onto another card swaps their positions (the town had no reorder before)
  if (h.act === 'heroTab') { inv = { key: `hero:${h.arg}`, x0: ev.clientX, y0: ev.clientY, moved: false }; return; }
  actions[h.act]?.(h.arg);
});
el('spArea').addEventListener('pointermove', ev => {
  const [x, y] = spXY(ev), h = panelHitAt(x, y), p = toStage(ev);
  (el('spArea') as HTMLElement).style.cursor = h?.act ? 'pointer' : 'default';
  if (inv?.moved) return;
  setPanelPtr({ hover: h?.act === 'bagCell' ? h.arg : null });   // its ring, when the selected hero can't wear it (#113)
  hover.key = h?.tip ? (/^(bag|gear|hero|skill):|^(autosalvage|trash)$/.test(h.tip) ? h.tip : `text:${h.tip}`) : ''; hover.x = p.x; hover.y = p.y;
  hover.src = 'rpg'; hover.area = 'sp'; hover.ax = x; hover.ay = y;
});
el('spArea').addEventListener('contextmenu', ev => {
  ev.preventDefault();
  if (!S.g.night || tpLocked()) return;
  const [x, y] = spXY(ev as PointerEvent), h = panelHitAt(x, y);
  if (h?.act === 'bagCell') equipItemOn(h.arg, N().heroTab);
  else if (h?.act === 'gearCell') unequip(N().heroTab, h.arg);
});
/** Where an item dragged over the side panel's canvas lands: a gear slot, a party card, or the bag. */
function panelDrop(ev: PointerEvent): string {
  const [x, y] = spXY(ev), h = panelHitAt(x, y);
  // the trash takes a drop anywhere on the panel's footer right of the counters, under the bag (#227): no aiming for the bin
  const hs = panelHitsNow(), tr = hs.find(q => q.act === 'trash'), bag = hs.find(q => q.act === 'bagArea');
  if (tr && bag && y >= bag.y + bag.h && x >= tr.x + tr.w - T.TRASH_DROP_W) return 'trash';
  if (!h) return '';
  if (h.act === 'gearCell') return `slot:${h.arg}`;
  if (h.act === 'heroTab') return `hero:${h.arg}`;
  if (h.act === 'bagCell' || h.act === 'bagArea') return 'bag';
  if (h.act === 'trash') return 'trash';   // the bag's trash can (#148)
  return '';
}
el('spArea').addEventListener('pointerleave', () => { hover.key = ''; setPanelPtr({ hover: null }); });
// right-click a skill well: switch its autocast on or off (#53, 2.3)
el('rpgArea').addEventListener('contextmenu', ev => {
  ev.preventDefault();
  if (tpLocked()) return;
  const [x, y] = rpgXY(ev as PointerEvent), h = liveHitAt(x, y);
  if (h?.act === 'ability') { const [hi, si] = h.arg.split(',').map(Number); const hero = S.g.heroes[hi]; if (hero) toggleAutocast(hero.id, si); }
});
el('rpgArea').addEventListener('pointerup', () => {
  const d = liveDragEnd();
  if (!d) return;
  if (!d.moved) actions.heroTab(String(d.from));                       // a click selects the hero
  else if (d.to >= 0 && d.to !== d.from) actions.swap(`${d.from},${d.to}`);
});
el('rpgArea').addEventListener('pointermove', ev => {
  if (inv?.moved) { livePointer(null); (el('rpgArea') as HTMLElement).style.cursor = 'default'; return; }   // a dragged item is over the fight (#257): no pillar names, no goblin, no skill tips
  const [x, y] = rpgXY(ev), h = liveHitAt(x, y), p = toStage(ev);
  livePointer([x, y]);
  setRelicHot(h?.act === 'relicPick' ? h.arg as HeroId : null);   // the Reliquary's window over the town (E3)
  (el('rpgArea') as HTMLElement).style.cursor = liveDragging() ? 'grabbing' : h?.act === 'hero' || h?.act === 'heroTab' ? 'grab' : h?.act ? 'pointer' : 'default';
  hover.key = h?.tip ? (h.tip.startsWith('skill:') ? h.tip : `text:${h.tip}`) : ''; hover.x = p.x; hover.y = p.y;
  hover.src = 'rpg'; hover.area = 'ba'; hover.ax = x; hover.ay = y;
});
el('rpgArea').addEventListener('pointerleave', () => { hover.key = ''; livePointer(null); });

// Her panel (V4, #69): the renderer's canvas over the webcam. Its UI's hit regions first, then the webcam's door and plan.
const herCanvas = el('herArea') as HTMLCanvasElement, herCtx = herCanvas.getContext('2d')!;
let herHits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] = [], herHover = '', herLast = 0, herDirty = false;
function herHitAt(ev: PointerEvent) {
  const [cx, cy] = camXY(ev), x = cx / 2, y = cy / 2;
  for (let i = herHits.length - 1; i >= 0; i--) { const h = herHits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h; }
  return null;
}
/** Her lean sprites for an activity (0.239.0): the whole set of five or null (the rig: a release build, or an activity not done yet).
 *  Her bedtime bathroom slot (`mask`) shows tonight's pick (0.259.0): the routine at the mirror, else (or without its files) the sheet mask. */
const bedNow = routineNow;   // while she gets ready on the Eclipse's Sunday, the mirror (#633)
setLeanBed(() => bedNow() === 'mirror');
setLeanBedroom(() => !!leanRooms() && !!stillImage('lean_bed_shadow') && !!leanSet('call') && !!leanSet('read'));
function leanArt(act: string): ReturnType<typeof leanSet> {
  if (act === 'couch' && S.g.night?.fake === 'A') { const a = fakeA(); if (a) return a; }   // the fakeout A's night (#527)
  if (act === 'mask' && bedNow() === 'mirror') return leanSet('mirror') ?? leanSet('mask');
  return leanSet(act);
}
/** The fakeout A (#527): A1 for every couch frame but her tell (its own) and spotted (A2); all loaded, or null. */
function fakeA() {
  if (!allLoaded(FAKE_A_FILES)) return null;
  return Object.fromEntries(LEAN_FRAMES.map(f => { const id = f === 'spotted' ? FAKE_A.spotted : f === 'tell' ? FAKE_A.tell : FAKE_A.frame, [ax, ay, mode] = LEAN_ANCHOR[id]; return [f, { img: stillImage(id), ax, ay, mode }]; }));
}
function leanSet(act: string) {
  const set = (LEAN_SETS as readonly string[]).includes(act) ? LEAN_FRAMES.map(f => leanSpriteId(act as LeanSet, f)) : null;
  if (!set || !allLoaded(set)) return null;
  const out: Record<string, { img: ReturnType<typeof stillImage>; ax: number; ay: number; mode: string }> = Object.fromEntries(LEAN_FRAMES.map((f, i) => { const [ax, ay, mode] = LEAN_ANCHOR[set[i]]; return [f, { img: stillImage(set[i]), ax, ay, mode }]; }));
  const names: readonly string[] = act === 'yoga' ? YOGA_EXTRA : act === 'kitchen' ? KITCHEN_EXTRA : [], extra = names.map(f => `her_lean_${act}_${f}`);   // yoga's six poses (H3): all or none
  if (extra.length && allLoaded(extra)) names.forEach((f, i) => { const [ax, ay, mode] = LEAN_ANCHOR[extra[i]]; out[f] = { img: stillImage(extra[i]), ax, ay, mode }; });
  return out;
}
/** Her voice on the desk (0.264.0): the blip for each letter of what she types (her question in her window, or her bubble), whether or not her panel
 *  was redrawn this frame; the panel redraws when a letter came in. The headset on: silent. The murmur is the rules' (systems/herType.ts). */
let voiceLine = '', voiceN = -1;
function herVoice() {
  const n = S.g.night; if (!n) return;
  let line = '', typed = 0;
  if (herTyping()) { line = n.herTy!.line; typed = herTyped(line); }
  else { const s = n.say?.[0]; if (s && herSayShown() === s.text && sayTyped() < s.text.length) { line = s.text; typed = sayTyped(); } }
  if (!line) return;
  if (line !== voiceLine || typed !== voiceN) { voiceLine = line; voiceN = typed; herDirty = true; }
  if (!n.headset) talkTick(line, typed);
}
function drawHerPanel() {
  const on = !!S.g.night && PK.ready();
  herCanvas.style.display = on ? 'block' : 'none';
  (el('doorCanvas') as HTMLElement).style.visibility = on ? 'hidden' : 'visible';   // still drawn: it is the webcam the panel dithers
  if (!on) { herHits = []; return; }
  const r = PK.her(el('doorCanvas') as HTMLCanvasElement, herView(herHover), performance.now() / 1000);
  herCtx.drawImage(r.canvas, 0, 0);
  herHits = r.hits; (window as unknown as { __lootnight: { herHits?: unknown } }).__lootnight.herHits = [...herHits, ...askHits];   // for the tests (#378: her pills are in the dialogue window now; same grid units)
  if (herHover && !herHits.some(h => `${h.act}:${h.arg}` === herHover)) { herHover = ''; if (hover.src === 'her') hover.key = ''; }   // the pill went away under a still pointer: so does its tip
  (window as unknown as { __lootnight: { ebWarm?: unknown } }).__lootnight.ebWarm = ebWarmDone;   // which can count the break is baked for
}
herCanvas.addEventListener('pointerdown', ev => {
  if (!S.g.night || S.g.paused || ev.button !== 0) return;
  const h = herHitAt(ev);
  if (h) { if (h.act) { ev.preventDefault(); actions[h.act]?.(h.arg); herDirty = true; } return; }
  if (S.g.night?.turn?.stage === 'reply' && turnWindowUp()) { ev.preventDefault(); if (turnPress()) { sfx.click(); herDirty = true; } return; }   // P4: a click hurries her reply
  const hit = camXY(ev)[1] < DOOR_H ? doorHit(...camXY(ev)) : null;
  if (hit && nightHeld()) { ev.preventDefault(); heldRefused(); return; }   // the door and the plan wait for Let's go too (#173)
  if (hit === 'plan') { ev.preventDefault(); planOpen = true; sfx.click(); }
  else if (hit === 'door') { ev.preventDefault(); setPeeking(true); herDirty = true; }
});
// the eye (grid doc 7m): the pointer over the webcam view while you look at her during a tease (#85), 11 x 6 at 2x
const EYE_CURSOR = (() => {
  const c = document.createElement('canvas'); c.width = 22; c.height = 12; const g = c.getContext('2d')!;
  const rows = ['   xxxxx   ', ' xxmmmmmxx ', 'xmmmpppmmmx', 'xmmmpvpmmmx', ' xxmmmmmxx ', '   xxxxx   '];
  const col: Record<string, string> = { x: '#0c0a10', m: '#f2ecdc', p: '#7a4fa0', v: '#0c0a10' };
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(i * 2, j * 2, 2, 2); } }));
  return `url(${c.toDataURL()}) 11 6, default`;
})();
herCanvas.addEventListener('pointermove', ev => {
  const h = S.g.night ? herHitAt(ev) : null, p = toStage(ev);
  const overCam = !!S.g.night && camXY(ev)[1] < DOOR_H;
  if (S.g.night) S.g.night.looking = overCam && !h;   // during a tease, pointing at the webcam is looking at her (#85)
  const hit = !h && S.g.night && camXY(ev)[1] < DOOR_H ? doorHit(...camXY(ev)) : null;
  const tease = S.g.night?.visit.kind === 'tease' && S.g.night.visit.stage === 'in';
  herCanvas.style.cursor = h?.act ? 'pointer' : tease && overCam ? EYE_CURSOR : hit === 'plan' ? 'zoom-in' : hit === 'door' ? 'grab' : 'default';
  const hv = h?.act ? `${h.act}:${h.arg}` : ''; if (hv !== herHover) { herHover = hv; herDirty = true; }
  const tip = h?.tip ? (h.tip.startsWith('pre:') ? h.tip : herTip(h.tip) && `text:${herTip(h.tip)}`) : hit && !S.g.night?.peeking && !(tease && overCam) ? `text:${herTip(hit)}` : '';   // looking at her: no door tip in the way
  hover.key = tip || ''; hover.x = p.x; hover.y = p.y; hover.src = 'her';
});
herCanvas.addEventListener('pointerleave', () => { if (herHover) herDirty = true; herHover = ''; hover.key = ''; if (S.g.night) S.g.night.looking = false; });
// his head is the headset's button (#103): its tip is the shared one in her panel's look, not a DOM label of its own
el('headHit').addEventListener('pointermove', ev => { const p = toStage(ev); hover.key = S.g.night ? `text:${herTip('headset')}` : ''; hover.x = p.x; hover.y = p.y; hover.src = 'her'; });
el('headHit').addEventListener('pointerleave', () => { hover.key = ''; });
document.addEventListener('pointerup', () => { if (S.g.night) setPeeking(false); });
// lean in (#77): the mouse pushes the view along the flat; the door is always wide open (#585), the wheel does nothing
// the buttons as pointer events report them (a second button pressed or let go fires pointermove, not down or up)
const leanButtons = (ev: PointerEvent) => {
  const n = S.g.night;
  if (!n?.lean || ev.pointerType !== 'mouse') return;
  if (!(ev.buttons & 1) && n.peeking) setPeeking(false);   // let go of the door (the right button may still be down)
};
// leaned in, the mouse pushes the view left or right along the flat (systems/lean.ts leanPush), in CSS px (the same feel at x2 and x3). Pushing,
// not dragging: the flat is far wider than the screen, so a view tied to the mouse would stop at the screen's edge. No pointer lock.
let leanLastX: number | null = null;
document.addEventListener('pointermove', ev => {
  const n = S.g.night, dx = leanLastX == null ? 0 : ev.clientX - leanLastX; leanLastX = ev.clientX;
  if (!n?.lean) return;
  leanPush((ev.clientX <= 1 && dx < 0) || (ev.clientX >= innerWidth - 2 && dx > 0) ? dx * 1000 : dx);   // his door is near the left edge: touching a side is a full push that way
  if (leanMoved()) tutFlag('leanmove');   // E: the move hint is banked once he has moved his head
  leanButtons(ev);
});
window.addEventListener('blur', () => { if (S.g.night?.peeking) setPeeking(false); });   // the window lost: the door goes
document.addEventListener('pointerdown', leanButtons, true);
document.addEventListener('wheel', ev => { if (S.g.night?.lean) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', ev => { if (S.g.night?.lean || S.g.night?.peeking) ev.preventDefault(); });
document.addEventListener('keyup', ev => { if (S.g.screen === 'title' && !proOn() && !fuelTryOn()) { titleKeyUp(ev); return; } if (!S.g.night) return; if (ev.key === ' ' || ev.code === 'Space') { monsterTilt(false); lootSpace(false); relicHold(false); if (S.g.night?.game?.kind === 'monster') ev.preventDefault(); } });
window.addEventListener('blur', () => { monsterTilt(false); relicHold(false); });
document.addEventListener('pointerup', () => { if (S.g.night?.holding) relicHold(false); });
document.addEventListener('pointercancel', () => { drag = null; setDrag(0); setHold(false); });

document.addEventListener('pointerdown', ev => {
  initAudio();
  if (proOn() && !(ev.target as HTMLElement).closest('[data-act], #debug, #prologueArea')) { ev.preventDefault(); return; }   // the opener (#271) takes its own clicks
  if (fuelTryOn()) { if (!(ev.target as HTMLElement).closest('#debug, #fuelArea')) ev.preventDefault(); return; }   // #400: the try-out takes its own clicks
  if (S.g.screen === 'title' && !proOn() && !(ev.target as HTMLElement).closest('[data-act], #debug')) {   // any mouse button (#195)
    ev.preventDefault();
    if (!TT.box && titleFsAt(ev)) { if (ev.button === 0) toggleFullscreen(); return; }   // the Fullscreen button (#229) is not a press
    if (!TT.box && titleCanAt(ev)) { if (ev.button === 0) { sfx.click(); canHot = false; titleCanvas.style.cursor = ''; openFuelTry(); } return; }   // #400: the can opens the try-out
    if (titleGesture() || ev.button !== 0 || !menuReady()) return;   // any button: sound and the intro; the left one presses (#426)
    const [x, y] = canvasXY(titleCanvas, ev), pl = menuPlates(), i = plateAt(pl, x, y);
    if (TT.box && !inBox(x, y)) { if (!boxGuard()) titleEnter('no'); return; }   // a click outside the box: NO
    if (i < 0 || boxGuard()) return;
    TT.focus = i; TT.down = pl[i].id; TT.downBy = 'mouse'; return;   // it enters on release, on the same plate
  }
  if (S.g.night && !S.g.paused && wakeUp()) { ev.preventDefault(); return; }
  const target = ev.target as HTMLElement;
  const dg = target.closest('[data-drag]') as HTMLElement | null;
  if (dg && S.g.night?.game) {
    ev.preventDefault();
    drag = { id: dg.dataset.drag!, axis: dg.dataset.axis ?? 'x', dir: Number(dg.dataset.dir ?? 1), dist: Number(dg.dataset.dist ?? 100), x0: ev.clientX, y0: ev.clientY, t0: performance.now(), p: 0 };
    return;
  }
  if (target.closest('[data-hold]') && S.g.night?.game) { ev.preventDefault(); setHold(true); return; }
  const it = target.closest('[data-item]') as HTMLElement | null;
  if (it && S.g.night && !S.g.paused && ev.button === 0) { ev.preventDefault(); if (nightHeld()) { heldRefused(); return; } inv = { key: it.dataset.item!, x0: ev.clientX, y0: ev.clientY, moved: false }; hover.key = ''; return; }
  const t = target.closest('[data-act]') as HTMLElement | null;
  if (!t) return;
  const act = t.dataset.act!;
  if (!S.g.night && !['newGame', 'continue', 'startNight', 'morning', 'cliffPress', 'cliffEnd', 'relicPick', 'dbgCarryOn', 'dbgEvening', 'dbgOpener', 'dbgDen', 'skipIntro', 'dbgTab', 'dbgSide', 'dbgWipe', 'dbgSfx', 'dbgGrid'].includes(act)) return;
  ev.preventDefault();
  if (t.dataset.tip) hover.key = '';   // the button you just used: its tooltip goes (it may be gone, e.g. a chat in the phone)
  actions[act]?.(t.dataset.arg ?? '');
});

// A click outside the phone closes it, as its close box does (#104): not on the RPG (the monitor), not on anything that
// does something (a button, a desk thing, her panel's buttons, the door in the webcam). Runs after the clicks above.
document.addEventListener('pointerdown', ev => {
  if (!phWas || ev.button !== 0 || !S.g.night) return;
  const t = ev.target as HTMLElement;
  if (t.closest('#phHand, #phClose, #screen, [data-act], [data-item], [data-drag], [data-hold]')) return;
  if (t.id === 'rsArea' && deskHitAt(ev)?.act) return;
  if (t.id === 'herArea' && (herHitAt(ev)?.act || (camXY(ev)[1] < DOOR_H && doorHit(...camXY(ev))))) return;
  if (['rsSmall', 'ebArea', 'modalArea', 'microArea', 'dogOv', 'lapFx'].includes(t.id) && t.style.display !== 'none') return;   // a window of its own is up there
  const act = el('phClose').dataset.act;
  if (act) actions[act]?.('');
});

document.addEventListener('contextmenu', ev => {
  const it = (ev.target as HTMLElement).closest('[data-item]') as HTMLElement | null;
  if (!it || !S.g.night) return;
  ev.preventDefault();
  const [kind, a, b] = it.dataset.item!.split(':');
  if (kind === 'bag') equipItemOn(a, N().heroTab); else unequip(Number(a), b);
});

// Q4 (#183): the mouse on Excel, in the game screen's px (474 x 232). Every click answers (page/q4.js, q4rHit).
const q4XY = (ev: PointerEvent) => { const [x, y] = canvasXY(monCanvas, ev); return [x * 474 / monCanvas.width, y * 232 / monCanvas.height] as const; };
const q4On = () => { const n = S.g.night; return !!n && !S.g.paused && n.monitor === 'excel' && !n.switching && n.monitorOff <= 0 && !n.game; };
monCanvas.addEventListener('pointerdown', ev => {
  if (!q4On() || ev.button !== 0) return;
  ev.preventDefault(); q4Click(...q4XY(ev));
});
monCanvas.addEventListener('pointermove', ev => {
  if (!q4On()) { monCanvas.style.cursor = 'default'; q4Hover(null); return; }
  const [x, y] = q4XY(ev);
  q4Hover(x, y); monCanvas.style.cursor = PK.q4Cursor(q4CursorKind(x, y));
});
monCanvas.addEventListener('pointerleave', () => q4Hover(null));

// Her caught picture holds the night, so its click must get through the two guards below (a switch that is held never ends); in the plug's dark the PC is
// dead and nothing answers: no click, no key.
const caughtUp = () => caughtT(performance.now()) >= 0;
window.addEventListener('pointerdown', ev => { if (plugDark() && !S.g.paused && !(ev.target as HTMLElement).closest('#debug')) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
// Away from the desk (a pre-emptive action): nothing on the desk reacts, only the away card.
window.addEventListener('pointerdown', ev => {
  const t = ev.target as HTMLElement;
  if (S.g.night?.pre?.away && !S.g.paused && !caughtUp() && !t.closest('#preUi') && !t.closest('#rsSmall') && !t.closest('#debug') && !t.closest('#modalArea')) { ev.preventDefault(); ev.stopImmediatePropagation(); }
}, true);
// The launch (0.220.0): a click anywhere on the screen skips a logo or the title (a seen launch: all before the login). Not the
// dev panel or the testers' Skip intro; nothing while paused (launchPress checks the stage, the guard and the settings).
window.addEventListener('pointerdown', ev => {
  const t = ev.target as HTMLElement;
  if (ev.button === 0 && S.g.screen === 'night' && launchHolds() && !t.closest('#debug') && !t.closest('#skipIntro')) launchPress();
}, true);
// Alt-tab blackout: no input reaches anything until the switch finishes (window capture runs before every other listener).
window.addEventListener('pointerdown', ev => {
  if (S.g.night?.switching && !S.g.paused && !tutHolds() && !caughtUp() && !coachHitAt(ev) && !(ev.target as HTMLElement).closest('#debug')) { ev.preventDefault(); ev.stopImmediatePropagation(); }   // P4 (#283): not over a Heads-up: it holds the night, so the switch would never end and the click on Got it would never land
}, true);

/** T5 (#284): a callout takes input above every app layer: a pointer down on one of its controls reaches it even in the alt-tab blackout. */
function coachHitAt(ev: PointerEvent): boolean {
  if (!coachHits.length || coachCanvas.style.display !== 'block') return false;
  const [x, y] = smXY(coachCanvas, ev); return !!smHitAt(coachHits, x, y);
}
window.addEventListener('keydown', ev => {
  initAudio();
  const g = S.g;
  if (ev.code === 'Backquote' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); if (!ev.repeat) g.debug = !g.debug; return; }   // the dev panel's key: the backtick, by its place on the keyboard (not F1: many keyboards make the F keys media keys)
  if ((ev.target as HTMLElement).closest?.('#debug input')) return;   // typing in the dev panel's filter is not the game's keys
  if (ev.key === 'F11' && canFullscreen()) { ev.preventDefault(); if (!ev.repeat) toggleFullscreen(); return; }   // #229: the page's own fullscreen (the browser's F11 isn't the Fullscreen API)
  if (proOn()) {   // the opener (#271): Space or Enter finishes the line, then goes on; in the menu the arrows move the heart, Space or Enter picks, 1 and 2 pick directly (0.200.0)
    if (ev.repeat) return;
    if (proChoosing()) {
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); proMoveSel(ev.key === 'ArrowUp' ? -1 : 1); }
      else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); sfx.click(); proConfirm(); }
      else if (/^(Digit|Numpad)[1-9]$/.test(ev.code) && Number(ev.code.slice(-1)) <= proScript().choices.length) { ev.preventDefault(); sfx.click(); proChoose(Number(ev.code.slice(-1)) - 1); }   // 1 and 2 (the opener), 1 to 3 (an evening)
    } else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); const was = proLineDone(), st = proStep(), z = zipStage(); proAdvance(true); if (was && (proStep() !== st || zipStage() !== z)) sfx.click(); }
    return;
  }
  if (fuelTryOn()) { fuelKey(ev); return; }   // #400
  if (g.screen === 'title') { titleKey(ev); return; }   // the title's buttons (#426)
  if (bedOn() && !g.paused) { ev.preventDefault(); if (ev.repeat) return; if (ev.key === 'Escape') bedEnd(); else if (ev.key === ' ' || ev.key === 'Enter') bedKey(); return; }   // in bed with her (#625): Esc ends it
  if (g.screen === 'cliff') { if ((ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') && !ev.repeat) { ev.preventDefault(); if (S.g.cliff?.stage === 'end') actions.cliffEnd(''); else cliffPress(); } return; }   // the cliffhanger (#312): a press goes on, as every read panel
  if (g.screen === 'morning' && (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') && !ev.repeat) { ev.preventDefault(); if (performance.now() / 1000 - unplugAt < T.RESULTS_KEY_GUARD_SEC) return; actions.startNight(''); return; }   // P4: click, Enter and Space   // her pink button (V10)
  if (g.screen === 'results' && (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') && !ev.repeat) {   // her pink button (#205); not in the first moment, so a key held as the night ended doesn't skip it
    ev.preventDefault(); if (resultsAt >= 0 && performance.now() / 1000 - resultsAt >= T.RESULTS_KEY_GUARD_SEC) { sfx.click(); actions.morning(''); } return; }
  if (g.screen !== 'night' || !g.night) return;
  if (plugDark() && !g.paused) { ev.preventDefault(); return; }   // the PC is dead: no pause, no alt-tab, nothing (paused already: the pause can always be left)
  const n = g.night;
  if (ev.key === ' ' && launchHolds()) { ev.preventDefault(); if (!ev.repeat) { if (launchDesk()) { if (launchDesk()!.ready) actions.desk98('aoj'); } else launchPress(); } return; }   // the launch (0.220.0): Space skips a logo or the title (a seen launch: all before the login); a held key once
  if (ev.key === 'Escape') { ev.preventDefault(); if (!ev.repeat) escKey(n); return; }   // T6 (#285): the one Esc handler (ui/layers.ts); a held key closes one window, not three and the pause
  if (!g.paused && !tutHolds() && turnWindowUp() && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); if (!ev.repeat && turnPress()) sfx.click(); return; }   // P4 (#283): her question answers to Enter and Space (the first pill: both are the lie), her reply is hurried by them
  if (tutHolds() && !g.paused) { if ((ev.key === 'Enter' || ev.key === ' ') && !ev.repeat) { ev.preventDefault(); tutGot(); } else ev.preventDefault(); return; }   // a stopping thought (T7): Enter or Space goes page by page; Esc closes it (the stack)
  if (inspectOpen) {   // the inspect window: G drinks, Esc or Enter closes it (V11)
    if (ev.key.toLowerCase() === 'g') { ev.preventDefault(); actions.inspectDrink(''); return; }
    if (ev.key === 'Enter') { ev.preventDefault(); actions.inspectClose(''); return; }   // Esc is Later through the stack (T6)
  }
  if (caughtT(performance.now()) >= 0 && !g.paused) { ev.preventDefault(); caughtEnd(performance.now()); return; }   // her screen takes the key (V7)
  if (g.howto) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (g.voice) voiceOk(); else actions.howtoClose(''); } return; }   // Esc is the same through the stack (T6)   // the boys' chat: Let's go (Enter, Space or Esc); the night waits
  if (g.paused) return;
  if (n.switching) { ev.preventDefault(); return; }
  if (n.pre) { ev.preventDefault(); return; }     // busy with a pre-emptive action: hands full
  if (wakeUp()) { ev.preventDefault(); return; }
  if (handsUi?.now()) { ev.preventDefault(); return; }   // #634: the mouse only
  if (towelOn()) { ev.preventDefault(); if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) towelKey(); return; }   // #629
  if (rubOn()) { ev.preventDefault(); if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) { const was = rubNow()!.mode; rubKey(); if (rubNow()?.mode !== was) sfx.click(); } return; }   // he is with her (#621): the desk's keys are out of reach
  if (teaseOn() && ev.key !== 'Tab' && ev.key !== ' ' && !Object.values(HOTKEYS).some(h => h.indexOf(ev.key.toLowerCase()) > 0)) { ev.preventDefault(); if (ev.key === 'Enter' && !ev.repeat) teasePress(); return; }   // a desk tease (#602): the raid's own keys work (the skills, Space for a drop), nothing opens over her
  if (ev.key === 'Tab') { ev.preventDefault(); teaseBreak(); altTab(); return; }
  const k = ev.key.toLowerCase();
  const handsFree = !n.game || (n.game.kind === 'phone' && !!n.game.speaker);   // a call on speaker keeps your hands free
  if (k === 'h' && handsFree && on('headset')) { toggleHeadset(); return; }
  if (k === 'g' && !n.game) { monsterKey(); return; }   // Goblin Fuel: the Drink button on the YOU card, its G keycap (V3)
  if (k === 'l' && hover.key && n.monitor !== 'excel') { const [kind, a, b] = hover.key.split(':'); const id = kind === 'bag' ? a : S.g.heroes[Number(a)]?.gear[b as 'weapon']?.id; if (id) toggleLock(id); return; }
  if (k === 't' && n.monitor !== 'excel' && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {   // T: discard the hovered item (#257); on the confirm card, T again discards
    if (n.discardAsk) { ev.preventDefault(); actions.discardYes(''); return; }
    if (hover.key) {
      const [kind, a, b] = hover.key.split(':'), id = kind === 'bag' ? a : kind === 'gear' ? S.g.heroes[Number(a)]?.gear[b as 'weapon']?.id : null;
      if (id) {
        ev.preventDefault();
        if (kind === 'bag' && n.dropPopup) { clickBagSlot(id); return; }   // Bag full: as clicking it (swap it for the new drop)
        if (discardItem(id) === 'gone') setPanelPtr({ binAt: performance.now() });
        return;
      }
    }
  }
  // The phone is touch only (#54, 3.2): no keys answer it. A call on speaker leaves your hands free, so the skill
  // keys and the rest still work while it lasts.
  if (n.game && !(n.game.kind === 'phone' && n.game.speaker)) {
    const gm = n.game;
    if (gm.kind === 'monster' && (ev.key === ' ' || ev.code === 'Space')) { ev.preventDefault(); monsterTilt(true); return; }   // Space tilts the can, wherever it is (#61, #62)
    return;
  }
  if (n.monitor === 'excel') {   // Q4 (#183): any key types, Space presses whatever is gold, Ctrl+S, Ctrl+D, Alt+M; holding a key types once
    if (ev.repeat) { ev.preventDefault(); return; }
    if (q4Key(ev.key, ev.ctrlKey || ev.metaKey, ev.altKey)) ev.preventDefault();
    return;
  }
  if (beatPicture()) { ev.preventDefault(); if (ev.key === 'Enter' && !ev.repeat) beatClick(); return; }   // the Eclipse's event picture (E4): Enter as its click; the Space he still holds does nothing
  if (ev.key === 'Enter' && (n.fallen || n.still) && n.monitor === 'rpg' && n.monitorOff <= 0) {   // a read panel (#300): Enter as Space and a click
    ev.preventDefault();
    if (!ev.repeat) { if (n.fallen) pressFallen(); else skipStill(); }
    return;
  }
  if (picksHold()) { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(ev.key)) ev.preventDefault(); return; }   // run picks: the cards are up, the RPG holds; a click picks (Esc closes, above)
  if (k === 'r' && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { if (openPicks()) ev.preventDefault(); return; }   // run picks: R opens the cards (R was free, 0.274.0); nothing else
  if (ev.key === ' ' || ev.code === 'Space') {   // Space takes the oldest drop on the floor; held, one every 0.15 s (#189)
    ev.preventDefault();
    if (n.fallen) { if (!ev.repeat && n.monitor === 'rpg' && n.monitorOff <= 0) pressFallen(); return; }   // a wipe (#234, #256): Space skips it, when it may; on his card it reads it (#300)
    if (n.still) { if (!ev.repeat && n.monitor === 'rpg' && n.monitorOff <= 0) skipStill(); return; }   // a still (#256): from its card, Space finishes it or reads it (#300)
    if (!ev.repeat && n.monitor === 'rpg' && n.monitorOff <= 0 && n.location === 'dungeon') { if (relicOnFloor()) relicHold(true); else lootSpace(true); }
    return;
  }
  g.heroes.forEach((h, hi) => {
    const slot = HOTKEYS[h.id].indexOf(k);
    if (slot > 0 && !(ev.repeat && h.downed)) queueAbility(hi, slot, true);   // a dead hero's key held: one answer (#235)
  });
});
void sfx;
/** M: drink a Monster; while her footsteps are on and the cans are out, hide them instead. */
function monsterKey() {
  const n = N();
  if (!on('fuel')) return;   // Thursday on (#56)
  const coming = n.visit.stage !== 'idle' && n.visit.stage !== 'passing' && n.visit.stage !== 'in';
  if (coming && S.g.monsters > 0 && !n.cansHidden) hideCans();
  else if (!n.pre) drinkOrInspect();
}
/** The first reach for the drink shows what it is first (V11): Drink G in the window goes on to the break. */
function drinkOrInspect() {
  if (S.g.monsters > 0 && tutPending('fuel')) { tutDid('fuel'); inspectOpen = true; sfx.click(); return; }   // banked in the tutorial as fuel (#196)
  openMonster();
}

/** The shower panel covers the apartment map while she showers and you can hear it (docs/design/eye-candy.md). */

// ---------- The energy break (V5, #70; grid doc 7c): the renderer's window over the dimmed right screen ----------
const ebCanvas = el('ebArea') as HTMLCanvasElement, ebCtx = ebCanvas.getContext('2d')!;
let cudMouse: [number, number] | null = null;   // the cursor over her cuddle window (window px), or off it
// 0.225.0, view only: the cuddle's last view, and after its end a short hold of the frozen window and her last face (sleepy on a
// pass, annoyed on pulling away, a smile on a fail), as long as her visit lingers (T.CUDDLE_OUTRO_SEC). Nothing here is a rule.
let cudWas = false, cudLast: ReturnType<typeof cuddleView> | null = null, cudOutro: { v: ReturnType<typeof cuddleView>; end: string; until: number } | null = null;
let ebHits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] = [], ebOdd = false, ebBgLast = 0, ebWarmDone = '', ebIdle = false;
// the cable fix (V6, #71; grid doc 7d): its window, like the break's, while the cables are out. The dog's slam plays
// first (the room behind the monitor bakes meanwhile); when all are in it stays a moment ("Signal back"). Its close box
// hides it; a click on the dark monitor brings it back.
let cable: { u: object; at: number; done: number } | null = null, cablesHidden = false, cableShown = false;
function cableMode(now: number): boolean {
  const n = S.g.night, u = n?.unplugged;
  if (u && n && (!cable || cable.u !== u)) {
    const t0 = u.t0 ?? n.threat;
    cable = { u, at: now, done: 0 }; cablesHidden = false;
    PK.cableStart({ kinds: u.kinds, colors: u.colors, sockets: u.sockets, plugged: u.plugged }, (p, s) => plugIn(p, s), () => Math.max(0, N().threat - t0));
  }
  if (!u && cable && !cable.done) cable.done = now;
  if (cable && cable.done && now - cable.done > 1300) cable = null;
  const show = T.CABLE_SHOW_SEC * 1000;
  if (cable && !cable.done && now - cable.at <= show) PK.cableWarm(6);
  return !!cable && !cablesHidden && now - cable.at > show;
}
function drawEnergyBreak() {
  if (fuelTryOn()) { ebCanvas.style.display = 'none'; return; }   // #400: the try-out draws the break on its own canvas
  const now = performance.now(), cab = cableShown = PK.ready() && !!S.g.night && cableMode(now);
  const v = !cab && PK.ready() ? monsterView() : null, playing = !cab && PK.ready() && S.g.night?.game?.kind === 'cuddle';
  if (playing && !cudWas) cuddleFace('smile', now / 1000, true);   // a new cuddle opens on her smile
  if (!playing && cudWas && cudLast && S.g.night && ['cuddleGood', 'cuddleMeh', 'refused'].includes(S.g.night.visit.result)) cudOutro = { v: { ...cudLast, mx: null, my: null, near: false, done: true }, end: S.g.night.visit.result, until: now + T.CUDDLE_OUTRO_SEC * 1000 };
  if (cudOutro && cudWas && !playing && hover.src === 'cud') hover.key = '';   // the close box's tooltip goes with the close box
  cudWas = playing; if (playing) cudOutro = null;
  if (cudOutro && (now > cudOutro.until || !S.g.night || cab)) cudOutro = null;
  const cud = playing || !!cudOutro;
  ebCanvas.style.display = v || cab || cud ? 'block' : 'none';
  if (cud) {   // V9 (#74): the cuddle break in her window, 30 fps; 0.225.0: over the picture of the two of them (her face by the moment)
    const cv = playing ? (cudLast = cuddleView(cudMouse)) : cudOutro!.v;
    const face = cuddleFace(cuddleFaceWant(cv, playing ? null : cudOutro!.end), now / 1000);
    ebOdd = !ebOdd; if (!ebOdd) return;
    const bg = now - ebBgLast > 250 ? rsCanvas : null; if (bg) ebBgLast = now;
    const r = PK.cuddle(bg, cv, now / 1000, cuddlePic(face));
    ebCtx.drawImage(r.canvas, 0, 0); ebHits = r.hits;
    return;
  }
  cudMouse = null;
  if (cab) {
    ebOdd = !ebOdd; if (!ebOdd) return;
    const bg = now - ebBgLast > 250 ? rsCanvas : null; if (bg) ebBgLast = now;
    const r = PK.cables(bg, now / 1000);
    ebCtx.drawImage(r.canvas, 0, 0); ebHits = r.hits;
    return;
  }
  if (!v) {
    ebHits = [];
    // bake the break's scenes ahead in the browser's idle time (what the frames leave over), so opening it never stalls
    const n = S.g.night, key = n && on('fuel') && S.g.monsters > 0 ? String(Math.min(3, S.g.monsters)) + ':' + S.g.floorCans.length : '';
    if (key && PK.ready()) PK.ebPile(trimPile(S.g.floorCans, T.MONSTER_FLOOR_CANS_MAX - 1));   // #401: the toss's bake is for tonight's pile (room for one more)
    if (key && ebWarmDone !== key && PK.ready() && !ebIdle) {
      ebIdle = true;
      const rIC = (window as unknown as { requestIdleCallback?: (f: (d: { timeRemaining(): number }) => void, o?: { timeout: number }) => void }).requestIdleCallback;
      const job = (ms: number) => { ebIdle = false; if (ms > 1 && PK.ebWarm(Number(key.split(':')[0]), ms - 1)) ebWarmDone = key; };
      if (rIC) rIC(d => job(d.timeRemaining())); else setTimeout(() => job(3), 50);
    }
    return;
  }
  ebOdd = !ebOdd; if (!ebOdd) { PK.ebWarm(v.n, 6); return; }   // 30 fps (the cursor is a CSS cursor, at full rate); in between, bake what is still to come
  const bg = now - ebBgLast > 250 ? rsCanvas : null; if (bg) ebBgLast = now;   // the dimmed right screen behind it, four times a second
  const r = PK.ebreak(bg, v, now / 1000);
  ebCtx.drawImage(r.canvas, 0, 0);
  ebHits = r.hits;
}
const ebXY = (ev: PointerEvent) => canvasXY(ebCanvas, ev);
const inEbScene = (x: number, y: number) => x >= EB_SCENE.x && y >= EB_SCENE.y && x < EB_SCENE.x + EB_SCENE.w && y < EB_SCENE.y + EB_SCENE.h;
ebCanvas.addEventListener('pointerdown', ev => {
  if (!S.g.night || S.g.paused || ev.button !== 0) return;
  ev.preventDefault();
  if (cudOutro) return;   // the cuddle's end: nothing to click
  const [x, y] = ebXY(ev), h = ebHits.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  if (h) { actions[h.act]?.(h.arg); return; }
  if (cableShown) { if (inEbScene(x, y) && PK.cableDown(x - EB_SCENE.x, y - EB_SCENE.y)) { sfx.click(); ebCanvas.style.cursor = PK.ebCursor('grab'); } return; }
  if (inEbScene(x, y)) { monsterDown(x - EB_SCENE.x, y - EB_SCENE.y); ebCanvas.style.cursor = PK.ebCursor(monsterGrabbing() ? 'grab' : 'hand'); }
});
ebCanvas.addEventListener('pointermove', ev => {
  const [x, y] = ebXY(ev), p = toStage(ev), h = ebHits.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  if (cudOutro) { ebCanvas.style.cursor = 'default'; hover.key = ''; return; }   // the cuddle's end: a picture, nothing to click
  if (S.g.night?.game?.kind === 'cuddle') {   // your hand is the cursor over her window (drawn by the renderer)
    ebCanvas.style.cursor = h ? 'pointer' : cudMouse ? 'none' : 'default';
    hover.key = h ? 'text:Close (Esc)\nPull away: back to the game. She will not like it: her mood sours.' : ''; hover.x = p.x; hover.y = p.y; hover.src = 'cud';
    return;
  }
  if (cableShown) {
    const on = inEbScene(x, y) && PK.cableMove(x - EB_SCENE.x, y - EB_SCENE.y);
    ebCanvas.style.cursor = h ? 'pointer' : on ? PK.ebCursor(PK.cableDragging() ? 'grab' : 'hand') : 'default';
    hover.key = h ? 'text:Close\nHides the cables. Click the dark monitor to come back to them.' : ''; hover.x = p.x; hover.y = p.y; hover.src = 'eb';
    return;
  }
  monsterMove(x - EB_SCENE.x, y - EB_SCENE.y);
  ebCanvas.style.cursor = h ? 'pointer' : inEbScene(x, y) && PK.ready() ? PK.ebCursor(monsterGrabbing() ? 'grab' : 'hand') : 'default';
  hover.key = h ? 'text:Close (Esc)\nStop the break: puts the can down. Before it is open, nothing is lost.' : ''; hover.x = p.x; hover.y = p.y; hover.src = 'eb';
});
document.addEventListener('pointerup', () => { if (cableShown) PK.cableUp(); if (S.g.night?.game?.kind === 'monster') { monsterUp(); ebCanvas.style.cursor = PK.ready() ? PK.ebCursor('hand') : 'default'; } });

(window as unknown as Record<string, unknown>).__lnCables = () => PK.cablePoints();   // for the tests

// ---------- The Goblin Fuel try-out (#400; ui/fuelTry.ts) ----------
// The night's break on a canvas of its own over the whole frame: a plain dark frame (the break's monitor dark too), its window in
// the middle. At the end, a card in the break's own colours: the Trick pour's score, its tier, what went down, the best; AGAIN and
// BACK (with ?fuel, AGAIN only). Everything here is the break's palette and the baked atlas.
const fuelCanvas = el('fuelArea') as HTMLCanvasElement, fuelCtx = fuelCanvas.getContext('2d')!;
fuelCtx.imageSmoothingEnabled = false;
type FuelHit = { x: number; y: number; w: number; h: number; act: string };
let fuelHits: FuelHit[] = [], fuelOdd = false, fuelBgAt = -1e9, fuelHot = '';
const fuelLast = document.createElement('canvas'); fuelLast.width = 640; fuelLast.height = 360;
const FUEL_VOID = '#0a0814', FUEL_GOLD = '#f1a934', FUEL_MOON = '#f2efdc', FUEL_GREY = '#828b96';
function fuelDarkBg() { const c = document.createElement('canvas'); c.width = 492; c.height = 360; const g = c.getContext('2d')!; g.fillStyle = FUEL_VOID; g.fillRect(0, 0, 492, 360); return c; }
const fuelAt = (x: number, y: number) => fuelHits.find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) ?? null;
/** Every frame while the try-out is up (false when it is not: the frame draws as ever). */
function drawFuelTry(): boolean {
  const on = fuelTryOn();
  fuelCanvas.style.display = on ? 'block' : 'none';
  if (!on) { fuelHits = []; fuelHot = ''; return false; }
  hover.key = '';
  if (!PK.ready()) void PK.init();   // ?fuel: nothing else has asked the renderer to load yet
  fuelTick();
  const now = performance.now(), v = PK.ready() && fuelTryPhase() === 'play' ? monsterView() : null;
  if (v) {
    fuelOdd = !fuelOdd; if (!fuelOdd) { PK.ebWarm(v.n, 6); return true; }   // 30 fps, as in the night
    const bg = now - fuelBgAt > 250 ? fuelDarkBg() : null; if (bg) fuelBgAt = now;
    const r = PK.ebreak(bg, v, now / 1000), X = T.FUEL_TRY_EB_X;
    fuelCtx.fillStyle = FUEL_VOID; fuelCtx.fillRect(0, 0, 640, 360);
    fuelCtx.drawImage(r.canvas, X, 0);
    const lc = fuelLast.getContext('2d')!; lc.clearRect(0, 0, 640, 360); lc.drawImage(fuelCanvas, 0, 0);
    fuelHits = r.hits.map((h: { x: number; y: number; w: number; h: number; act: string }) => ({ x: h.x + X, y: h.y, w: h.w, h: h.h, act: h.act }));
    return true;
  }
  if (fuelTryPhase() === 'end') drawFuelCard();
  else { fuelCtx.fillStyle = FUEL_VOID; fuelCtx.fillRect(0, 0, 640, 360); fuelHits = []; }
  return true;
}
/** The end card over the break's last frame. */
function drawFuelCard() {
  const r = fuelTryReport(); if (!r) return;
  const g = fuelCtx, W = 196, H = 122, x0 = 320 - W / 2, y0 = 120;
  g.drawImage(fuelLast, 0, 0);
  g.fillStyle = FUEL_GREY; g.fillRect(x0 - 1, y0 - 1, W + 2, H + 2);
  g.fillStyle = '#17191e'; g.fillRect(x0, y0, W, H);
  g.fillStyle = '#363b44'; g.fillRect(x0 + 2, y0 + 2, W - 4, 1);
  const t = r.trick, tier = t.tier ? (t.tier === 4 ? 'GOBLIN MODE' : TIER_NAMES[t.tier - 1]) : '';
  drawText(g, 'micro', 'TRICK POUR', 320, y0 + 8, FUEL_GREY, { align: 'c' });
  drawText(g, 'headL', t.score.toLocaleString('en-US'), 320, y0 + 20, t.score ? FUEL_GOLD : FUEL_GREY, { align: 'c' });
  drawText(g, 'tiny', tier ? `${tier}: ${TIER_BONUS.slice(0, t.tier).join(', ')}` : 'No tier this time.', 320, y0 + 44, FUEL_MOON, { align: 'c' });
  const pct = Math.round(r.drunk * 100), thr = r.toss ? (r.toss.inBin ? ' In the bin.' : ' On the floor.') : '';
  drawText(g, 'tiny', `${pct}% went down.${thr}`, 320, y0 + 56, FUEL_GREY, { align: 'c' });
  drawText(g, 'micro', r.newBest ? 'NEW BEST!' : `BEST ${r.best.toLocaleString('en-US')}`, 320, y0 + 72, r.newBest ? FUEL_GOLD : FUEL_GREY, { align: 'c' });
  const bw = 64, bh = 18, by = y0 + H - bh - 10, link = fuelTryLink();
  const btns: [string, string, number][] = link ? [['fuelAgain', 'AGAIN', 320 - bw / 2]] : [['fuelAgain', 'AGAIN', 320 - bw - 6], ['fuelBack', 'BACK', 320 + 6]];
  fuelHits = [];
  for (const [act, label, bx] of btns) {
    const lead = act === 'fuelAgain', hot = fuelHot === act;
    g.fillStyle = lead ? FUEL_GOLD : FUEL_GREY; g.fillRect(bx, by, bw, bh);
    g.fillStyle = hot ? '#363b44' : '#24272e'; g.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
    drawText(g, 'tiny', label, bx + bw / 2, by + 5, lead ? FUEL_GOLD : FUEL_MOON, { align: 'c' });
    fuelHits.push({ x: bx, y: by, w: bw, h: bh, act });
  }
}
function fuelAct(act: string) {
  // #429: no UI tick anywhere in the Goblin Fuel break (its close box, the try-out's AGAIN and BACK)
  if (act === 'cancelMonster') { cancelMonster(); }
  else if (act === 'fuelAgain') { fuelMusicStop(); fuelAgain(); }
  else if (act === 'fuelBack') { fuelMusicStop(); fuelBack(); }
}
function fuelKey(ev: KeyboardEvent) {
  if (fuelTryPhase() === 'play') {
    if (ev.key === ' ' || ev.code === 'Space') { ev.preventDefault(); monsterTilt(true); }
    else if (ev.key === 'Escape' && !ev.repeat) { ev.preventDefault(); fuelAct('cancelMonster'); }
    return;
  }
  if (ev.repeat) return;
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); fuelAct('fuelAgain'); }
  else if (ev.key === 'Escape' && !fuelTryLink()) { ev.preventDefault(); fuelAct('fuelBack'); }
}
const fuelXY = (ev: PointerEvent) => canvasXY(fuelCanvas, ev);
fuelCanvas.addEventListener('pointerdown', ev => {
  if (!fuelTryOn() || ev.button !== 0) return;
  ev.preventDefault(); initAudio();
  const [x, y] = fuelXY(ev), h = fuelAt(x, y);
  if (h) { fuelAct(h.act); return; }
  if (fuelTryPhase() !== 'play') return;
  const ex = x - T.FUEL_TRY_EB_X;
  if (inEbScene(ex, y)) { monsterDown(ex - EB_SCENE.x, y - EB_SCENE.y); fuelCanvas.style.cursor = PK.ebCursor(monsterGrabbing() ? 'grab' : 'hand'); }
});
fuelCanvas.addEventListener('pointermove', ev => {
  if (!fuelTryOn()) return;
  const [x, y] = fuelXY(ev), h = fuelAt(x, y), ex = x - T.FUEL_TRY_EB_X;
  fuelHot = h?.act ?? '';
  if (fuelTryPhase() === 'play') monsterMove(ex - EB_SCENE.x, y - EB_SCENE.y);
  fuelCanvas.style.cursor = h ? 'pointer' : fuelTryPhase() === 'play' && inEbScene(ex, y) && PK.ready() ? PK.ebCursor(monsterGrabbing() ? 'grab' : 'hand') : 'default';
});
// ?fuel: the try-out straight away, no title behind it (playtest builds; a release build ignores it)
if (!RELEASE && new URLSearchParams(location.search).has('fuel')) openFuelTry(true);
(window as unknown as Record<string, unknown>).__lnFuel = () => ({ on: fuelTryOn(), link: fuelTryLink(), phase: fuelTryPhase(), report: fuelTryReport(), hits: fuelHits.map(h => ({ ...h })), canHot, can: canRect() });
function canRect() { const im = stillImage(FUEL_CAN); return im ? { x: T.FUEL_CAN_XY[0], y: T.FUEL_CAN_XY[1], w: im.width, h: im.height } : null; }

// Caught (V7, #72): the renderer's full-frame scare, then her screen held until a click or a key (or CAUGHT_HOLD_SEC).
// Clicks and keys during it go to it, never to the game under it.
const cfxCanvas = el('cfxArea') as HTMLCanvasElement, cfxCtx = cfxCanvas.getContext('2d')!;
const caughtCanvas = el('caughtArea') as HTMLCanvasElement, caughtCtx = caughtCanvas.getContext('2d')!;
function drawCaughtScreen() {
  const now = performance.now(); caughtTick(now);
  const t = PK.ready() ? caughtT(now) : -1;
  caughtCanvas.style.display = t >= 0 ? 'block' : 'none';
  drawAfterCaught(now);
  if (t < 0) return;
  hover.key = '';
  const c = caughtShot();
  caughtCtx.drawImage(PK.caught(c.rung, t, c.cost, stillImage(c.pic), c.line), 0, 0);
}
/** The dark (the monitor off, the plug) and the eye, over the frame; clicks pass through. The lean and the phone in his hand stay lit: only the desk and his room go dark. */
let cfxOn = false;
function drawAfterCaught(now: number) {
  const d = PK.ready() ? darkView(now) : null, e = PK.ready() ? eyeView(now) : null, on = !!d || !!e;
  if (on !== cfxOn) { cfxOn = on; cfxCanvas.style.display = on ? 'block' : 'none'; }
  if (!on) return;
  cfxCtx.clearRect(0, 0, 640, 360);
  if (d) cfxCtx.drawImage(PK.dark(d, herCanvas, rsCanvas), 0, 0);
  if (d?.kind === 'off') for (const c of [ebCanvas, phCanvas]) {   // what is in his hands stays lit, alone: a window (Goblin Fuel, a photo) and the phone, cut out of the dark by their own pixels
    if (c.style.display !== 'block') continue;
    const r = c.getBoundingClientRect(), f = cfxCanvas.getBoundingClientRect(), q = 640 / f.width;
    cfxCtx.save(); cfxCtx.imageSmoothingEnabled = false; cfxCtx.globalCompositeOperation = 'destination-out';
    cfxCtx.drawImage(c, Math.round((r.left - f.left) * q), Math.round((r.top - f.top) * q), Math.round(r.width * q), Math.round(r.height * q)); cfxCtx.restore();
  }
  if (d?.kind === 'off' && S.g.night?.lean) cfxCtx.clearRect(148, 0, 492, 360);
  if (e) cfxCtx.drawImage(PK.eye(e), 0, 0);
}
window.addEventListener('pointerdown', ev => {
  const now = performance.now();
  if (caughtT(now) < 0 || S.g.paused || (ev.target as HTMLElement).closest('#debug')) return;   // paused: the pause's buttons first
  ev.preventDefault(); ev.stopImmediatePropagation(); caughtEnd(now);
}, true);
// The plan (V9, #74): the renderer's blueprint off the wall over her panel; everything behind it dims. The sheet is
// drawn once; what is behind, four times a second (it is dimmed, and the plan is read, not played over).
const planCanvas = el('planArea') as HTMLCanvasElement, planCtx = planCanvas.getContext('2d')!;
const planFrame = document.createElement('canvas'); planFrame.width = 640; planFrame.height = 360;
let planHits: { x: number; y: number; w: number; h: number; act: string }[] = [], planAt = 0, planWas = false;
function drawPlanScreen() {
  const on = planOpen && PK.ready() && !!S.g.night && S.g.screen === 'night';
  if (on !== planWas) { planWas = on; planCanvas.style.display = on ? 'block' : 'none'; planAt = 0; if (!on) planHits = []; }
  if (!on) return;
  const now = performance.now(); if (now - planAt < 250) return; planAt = now;
  const f = planFrame.getContext('2d')!; f.drawImage(herCanvas, 0, 0); f.drawImage(rsCanvas, 148, 0);   // her panel and the right screen (the game screen is in it)
  const r = PK.plan(planFrame, owns('mirror') ? PLAN_MIRROR : PLAN, now / 1000);   // the hall mirror on it once you buy it (#77)
  planCtx.drawImage(r.canvas, 0, 0); planHits = r.hits; (window as unknown as { __lootnight: { planHits?: unknown } }).__lootnight.planHits = planHits;   // for the tests (the sweep, #505)
}
const planXY = (ev: PointerEvent) => canvasXY(planCanvas, ev);
const planHitAt = (ev: PointerEvent) => { const [x, y] = planXY(ev); return planHits.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) ?? null; };
planCanvas.addEventListener('pointerdown', ev => {   // the ✕ or a click outside the sheet closes it; a click on the sheet does nothing
  ev.preventDefault(); ev.stopPropagation();
  const h = planHitAt(ev);
  if (!h || h.act === 'planClose') { planOpen = false; sfx.click(); }
});
planCanvas.addEventListener('pointermove', ev => { const h = planHitAt(ev), p = toStage(ev); planCanvas.style.cursor = !h || h.act === 'planClose' ? 'pointer' : 'default'; hover.key = h?.act === 'planClose' ? 'text:Close (Esc)' : ''; hover.x = p.x; hover.y = p.y; hover.src = 'eb'; });

// Her questions when she leans in (#207): her PC-98 window, the renderer's. The canvas lets clicks through; the stage
// answers a click on a pill before anything under it.
el('phClose').addEventListener('pointermove', ev => {   // T6: the phone's X, "Close (Esc)"; on a ringing call it says what it does
  const p = toStage(ev), g = S.g.night?.game, call = g?.kind === 'phone' && g.stage === 'ringing' && isCall(g.app);
  hover.key = call ? 'text:Decline (Esc)\nShe gives up. Mom calls back.' : 'text:Close (Esc)'; hover.x = p.x; hover.y = p.y; hover.src = 'eb';
});
el('phClose').addEventListener('pointerleave', () => { hover.key = ''; });
const askCanvas = el('askArea') as HTMLCanvasElement, askCtx = askCanvas.getContext('2d')!;
let askHits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip?: string }[] = [], askBlock: { x: number; y: number; w: number; h: number }[] = [], askHover = -1, askHoverKey = '';
function drawHerAsk() {
  const l = S.g.night?.lap, lean = !!l && PK.ready() && !(l.stage === 'arrive' && l.t > 0.8) && !(l.stage === 'leave' && l.t < 0.5);
  const d = !lean && S.g.night && !S.g.paused && PK.ready() ? herDialog() : null;   // #378: every other moment she waits on you
  const on = lean || !!d;
  askCanvas.style.display = on ? 'block' : 'none';
  if (!on) { if (askHits.length) stage.style.cursor = ''; askHits = []; askBlock = []; return; }
  let r;
  if (lean && l) {
    const q = LAP_QS[l.q];
    r = PK.herAsk({ stage: l.stage, line: l.line, answers: l.order.map(k => q.a[k]), timer: l.t / T.LAP_ASK_SEC, secs: Math.max(0, l.t), hover: askHover }, performance.now() / 1000);
  } else r = PK.herAsk({ win: { ...d, hover: askHoverKey } }, performance.now() / 1000);
  askCtx.clearRect(0, 0, 640, 360); askCtx.drawImage(r.canvas, 0, 0); askHits = r.hits; askBlock = r.block; (window as unknown as { __lootnight: { askHits?: unknown; askBlock?: unknown } }).__lootnight.askHits = askHits; (window as unknown as { __lootnight: { askBlock?: unknown } }).__lootnight.askBlock = askBlock;
}
// Her sticky note (J4, 0.234.0; docs/design/evenings.md §3): on the bezel, a click zooms it to a card (stepped, NOTE_ZOOM_SEC),
// another click anywhere closes it (and does nothing else), Esc too. The night runs on under it. Over the desk and the
// monitor, under the phone in your hand; hidden while paused. Clicks reach it through the stage, as her lap questions'.
const noteCanvas = el('noteArea') as HTMLCanvasElement, noteCtx = noteCanvas.getContext('2d')!;
let noteHits: { x: number; y: number; w: number; h: number; act: string; arg: string }[] = [], noteAt = 0, noteKey = '';
function noteK() { return Math.min(1, Math.floor((performance.now() - noteAt) / 1000 / T.NOTE_ZOOM_SEC * 4) / 4); }
function drawNoteLayer() {
  const n = S.g.night, on = S.g.screen === 'night' && !S.g.paused && !!n && noteUp() && PK.ready() && !(n.note?.state === 'stuck' && tutorialBlocked());   // a scene owns the screen: the small note is not drawn and takes no click (#380, folds in #337); an open card stays
  noteCanvas.style.display = on ? 'block' : 'none';
  if (!on || !n?.note) { noteHits = []; noteKey = ''; return; }
  const v = { state: n.note.state as 'stuck' | 'open', k: n.note.state === 'open' ? noteK() : 0, text: n.note.text }, key = JSON.stringify(v);
  if (key === noteKey) return;
  noteKey = key; const r = PK.note(v); noteCtx.clearRect(0, 0, 640, 360); noteCtx.drawImage(r.canvas, 0, 0); noteHits = r.hits;
}
const noteHitAt = (ev: PointerEvent) => { if (noteCanvas.style.display !== 'block') return null; const p = toStage(ev), x = p.x / 2, y = p.y / 2; return noteHits.find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) ?? null; };
stage.addEventListener('pointerdown', ev => {
  const h = noteHitAt(ev); if (!h) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  if (h.act === 'noteClose') { noteClose(); sfx.click(); return; }   // the click that closes does nothing else
  if (nightHeld()) { heldRefused(); return; }   // before Let's go, as everything else
  if (noteRead()) { noteAt = performance.now(); sfx.click(); }
}, true);
stage.addEventListener('pointermove', ev => { if (noteCanvas.style.display !== 'block') return; const h = noteHitAt(ev); if (h?.act === 'noteOpen') stage.style.cursor = 'pointer'; }, true);
// The Eclipse's drop beat (E4, #537; systems/beat.ts): over the whole frame the pink ring round the pointer, his thought, the Sweet star's slip,
// and the event picture with her line (it takes the one click). Clicks go through it otherwise.
const beatCanvas = el('beatArea') as HTMLCanvasElement, beatCtx = beatCanvas.getContext('2d')!;
let beatAt = 0, beatWas = '';
const BEAT_LINE = "Okay. That's pretty.", BEAT_THOUGHT = '(Both. I can do both.)';
const beatXY = { x: 74, y: 120 };
document.addEventListener('pointermove', ev => { if (!S.g.night?.beat) return; const p = toStage(ev); beatXY.x = p.x / STAGE_K; beatXY.y = p.y / STAGE_K; }, true);
function drawBeatLayer() {
  const n = S.g.night, b = n?.beat, slip = b?.stamp != null && b.stamp < T.BEAT_STAMP_SEC, on = S.g.screen === 'night' && !S.g.paused && !!b && PK.ready() && (b.s === 'on' || b.s === 'cg' || slip);
  beatCanvas.style.display = on ? 'block' : 'none';
  if (!on || !n || !b) { if (!b || b.s === 'done') beatWas = ''; return; }
  const now = performance.now() / 1000, cg = b.s === 'cg'; beatCanvas.style.pointerEvents = cg ? 'auto' : 'none'; beatCanvas.style.cursor = cg ? 'pointer' : '';
  if (beatWas !== b.s) { beatWas = b.s; beatAt = now; talkReset(); }
  const t = now - beatAt, typed = Math.floor(Math.max(0, t - 0.7) * T.PROLOGUE_CPS); if (cg) talkTick(BEAT_LINE, typed);
  const v = n.visit, look = b.s === 'on' && !v.result && eyesBusy(), out = b.stamp != null && b.stamp > T.BEAT_STAMP_SEC - 0.25 ? (T.BEAT_STAMP_SEC - b.stamp) / 0.25 : 1;
  beatCtx.clearRect(0, 0, 640, 360);
  if (b.s === 'on' && !v.result && t < 3.2 + 0.4) {   // his thought as she calls: it stops nothing
    const tn = Math.floor(t * T.THOUGHT_CPS); beatCtx.drawImage(PK.thought({ weight: 'pass', page: BEAT_THOUGHT, n: tn }, now).canvas, 0, 0);
  }
  const r = PK.beat({ ring: b.s === 'on' && !v.result && (look || b.look > 0) ? { ...beatXY, k: b.look / T.BEAT_LOOK_SEC } : null, slip: !cg && slip ? { in: Math.min(1, b.stamp! / 0.18) * out, stamp: b.stamp! > 0.45 } : null,
    cg: cg ? { img: stillImage(BEAT_CG), line: BEAT_LINE, n: typed, done: typed >= BEAT_LINE.length, t } : null }, now);
  beatCtx.drawImage(r.canvas, 0, 0);
}
/** The one click (Enter and Esc too): types her line out, then ends it. The Space he is still holding never does. */
function beatClick() { const typed = Math.floor(Math.max(0, performance.now() / 1000 - beatAt - 0.7) * T.PROLOGUE_CPS); if (typed < BEAT_LINE.length) { beatAt = performance.now() / 1000 - 0.7 - BEAT_LINE.length / T.PROLOGUE_CPS; return; } if (beatClose()) sfx.click(); }
beatCanvas.addEventListener('pointerdown', ev => { if (!beatPicture()) return; ev.preventDefault(); ev.stopPropagation(); beatClick(); });
// A desk tease (#602; systems/desktease.ts): her picture over the whole frame, the raid under it. The page tells the rules what his hand does.
const teaseCanvas = el('teaseArea') as HTMLCanvasElement, teaseCtx = teaseCanvas.getContext('2d')!;
let bedPicWas = false, teaseWas = '', teaseLast: [number, number] | null = null;
const teasesLive = () => !navigator.webdriver || !!(window as unknown as { __lnTeases?: boolean }).__lnTeases;   // under automation only when a test asks
setBedPic(() => teasesLive() && bedPicReady());
setRubReady(s => teasesLive() && rubReady(s) && !phWas && !planOpen && !inspectOpen && !tutHolds());
setTeaseReady(id => teasesLive() && teasePics(id) && !phWas && !planOpen && !inspectOpen && !tutHolds());
setTowelReady(() => teasesLive() && towelPics(), () => !phWas && !planOpen && !inspectOpen && !tutHolds());
// The foot massage (#621; systems/massage.ts): on the same layer, over everything on the desk. His pointer is the ring in the picture.
let rubWas = false, rubLine = '', rubStrokeAt = 0;
const rubXY = (ev: PointerEvent): [number, number] => { const p = canvasXY(teaseCanvas, ev); return [p[0] - 17, p[1] - 15]; };
function drawRub(): boolean {
  const v = rubView(), r = v?.r; if (!v || !r) { if (rubWas) { rubWas = false; rubLine = ''; talkReset(); } return false; }
  rubWas = true; hover.key = ''; askHoverKey = '';
  if (!S.g.paused) {
    const key = r.lk + r.line; if (key !== rubLine) { rubLine = key; talkReset(); } if (r.lt > 0 && r.line) talkTick(r.line, v.typed);
    for (const k of rubDid()) sfx.rub(k);
    const now = performance.now() / 1000; if (r.rub && now > rubStrokeAt) { const f = Math.min(1, r.v / 210); rubStrokeAt = now + 0.24 - 0.08 * f; sfx.rubStroke(f); }
  }
  teaseCanvas.style.cursor = r.mode === 'play' ? 'none' : 'default'; teaseCtx.drawImage(PK.massage(v), 0, 0); return true;
}
const bedLiveNow = () => bedReady() && (!navigator.webdriver || !!(window as unknown as { __lnBed?: boolean }).__lnBed);   // under automation only when a test asks
setBedLive(bedLiveNow, bedReady);
// The bed ladder (#625; systems/bedLadder.ts): on the same layer, over whatever the night ended on.
let bedWas = false, bedLine = '', bedClock = 0;
function drawBed(): boolean {
  const now = performance.now() / 1000, dt = Math.min(0.05, now - bedClock); bedClock = now; if (bedOn() && !S.g.paused && !(window as unknown as { __bedHold?: boolean }).__bedHold) bedTick(dt);
  const v = bedView(); if (!v || !PK.ready()) { if (bedWas) { bedWas = false; bedLine = ''; teaseCanvas.style.zIndex = ''; talkReset(); } return false; }
  const b = v.b; bedWas = true; hover.key = ''; askHoverKey = ''; teaseCanvas.style.zIndex = '37'; teaseCanvas.style.display = 'block';
  const key = b.mode + b.line; if (key !== bedLine) { bedLine = key; talkReset(); } if (b.lt > 0 && b.line) talkTick(b.line, v.typed);
  for (const k of bedDid()) sfx.bed(k);
  teaseCanvas.style.cursor = ['hair', 'duvet', 'mine'].includes(b.mode) ? 'none' : bedOnLamp() ? 'pointer' : 'default'; teaseCtx.drawImage(PK.bed(v), 0, 0); return true;
}
// The towel (#629; systems/towel.ts): on the same layer, over everything on the desk.
let towelWas = false, towelLine = '';
function drawTowelScene(): boolean {
  const v = towelView(); if (!v) { if (towelWas) { towelWas = false; towelLine = ''; talkReset(); } return false; }
  const w = v.w; towelWas = true; hover.key = ''; askHoverKey = '';
  if (!S.g.paused) { const key = w.mode + w.line; if (key !== towelLine) { towelLine = key; talkReset(); } if (w.lt > 0 && w.line) talkTick(w.line, v.typed); for (const k of towelDid()) sfx.towel(k); }
  teaseCanvas.style.cursor = towelTeasing(w) || w.mode === 'caught' ? 'none' : 'default'; teaseCtx.drawImage(PK.towel(v), 0, 0); return true;
}
// The scenes of his hands (#634 to #636; src/hands): on the same layer, over everything on the desk. Dev panel only.
let handWas = false, handLine = '';
function drawHandScene(): boolean {
  const v = handsUi?.view(), h = v?.h; if (!v || !h || S.g.screen !== 'night' || !PK.ready() || !PK.hands) { if (handWas) { handWas = false; handLine = ''; talkReset(); } return false; }
  handWas = true; hover.key = ''; askHoverKey = ''; teaseCanvas.style.display = 'block';
  if (!S.g.paused) { const key = h.line + h.lk; if (key !== handLine) { handLine = key; talkReset(); } if (h.lt > 0 && h.line) talkTick(h.line, v.typed); for (const k of handsUi!.did()) handsUi!.play(k); }
  teaseCanvas.style.cursor = v.pointer; teaseCtx.drawImage(PK.hands(v), 0, 0); return true;
}
// Friday's desk tease (#631; systems/clasp.ts): a scene of its own under the desk teases' rules.
let claspWas = false, claspLine = '';
function drawClaspScene(): boolean {
  const v = claspView(); if (!v || S.g.screen !== 'night' || !PK.ready()) { if (claspWas) { claspWas = false; claspLine = ''; talkReset(); } return false; }
  const c = v.c; claspWas = true; hover.key = ''; askHoverKey = ''; teaseCanvas.style.display = 'block';
  if (!S.g.paused) { const key = c.mode + c.line; if (key !== claspLine) { claspLine = key; talkReset(); } if (c.lt > 0 && c.line) talkTick(c.line, v.typed); for (const k of claspDid()) sfx.clasp(k); }
  teaseCanvas.style.cursor = c.mode === 'play' || c.mode === 'lace' ? 'none' : 'default'; teaseCtx.drawImage(PK.clasp(v), 0, 0); return true;
}
function drawTeaseLayer() {
  if (drawBed()) return; if (drawHandScene()) return;
  if (S.g.screen === 'night' && PK.ready() && towelOn()) { teaseCanvas.style.display = 'block'; drawTowelScene(); return; }
  drawTowelScene();
  if (S.g.screen === 'night' && PK.ready() && rubOn()) { teaseCanvas.style.display = 'block'; drawRub(); return; }
  drawRub(); if (drawClaspScene()) return;
  const live = S.g.screen === 'night' && PK.ready() && caughtT(performance.now()) < 0, bed = live && bedPicUp(), v = live && !bed ? deskTeaseView() : null; teaseCanvas.style.display = v || bed ? 'block' : 'none';
  if (bed !== bedPicWas) { bedPicWas = bed; askCanvas.style.zIndex = bed ? '36' : ''; if (!bed) { hover.key = ''; askHoverKey = ''; if (S.g.night) S.g.night.looking = false; } }   // her question and its answer over the picture
  if (bed) { const b = bedPicView()!; S.g.night!.looking = true; if (!askHits.length) askHoverKey = ''; if (!askHoverKey) hover.key = ''; teaseCanvas.style.cursor = askHoverKey ? 'pointer' : 'default'; if (b.say) talkTick(b.say.line, b.say.n); teaseCtx.drawImage(PK.tease(b).canvas, 0, 0); return; }   // #603: she fills his eyes, wherever the pointer is
  if (!v) { if (teaseWas) { teaseWas = ''; teaseLast = null; talkReset(); } return; }
  const t = teaseNow()!, key = `${t.s}${t.line}`; if (key !== teaseWas) { teaseWas = key; talkReset(); }
  if (!S.g.paused) talkTick(v.say.line, v.say.n);
  hover.key = ''; teaseCanvas.style.cursor = t.id === 'mouse' && t.s !== 'won' ? 'none' : t.held ? 'grabbing' : t.id === 'legs' && t.s === 'do' && teaseLast && onKnee(teaseLast[0], teaseLast[1], 1.25) ? 'grab' : 'default';   // Tuesday: his pointer is gone
  teaseCtx.drawImage(PK.tease(v).canvas, 0, 0);
}
teaseCanvas.addEventListener('pointerdown', ev => {
  ev.preventDefault(); ev.stopPropagation(); if (ev.button !== 0 || S.g.paused) return;
  if (bedOn()) { bedMove(...rubXY(ev)); bedDown(); try { teaseCanvas.setPointerCapture(ev.pointerId); } catch { /* the pointer is gone */ } return; }
  if (handsUi?.now()) { handsUi.move(...rubXY(ev)); handsUi.down(); try { teaseCanvas.setPointerCapture(ev.pointerId); } catch { /* the pointer is gone */ } return; }   // #634
  if (towelOn()) { towelMove(...rubXY(ev)); towelDown(); try { teaseCanvas.setPointerCapture(ev.pointerId); } catch { /* the pointer is gone */ } return; }
  if (rubOn()) { rubMove(...rubXY(ev)); const was = rubNow()!.mode; rubDown(); if (rubNow()?.mode !== was) sfx.click(); try { teaseCanvas.setPointerCapture(ev.pointerId); } catch { /* the pointer is gone */ } return; }
  if (bedPicUp()) { bedPicClose(); return; }   // a press beside her answer: back to the raid, she still stands in the doorway
  if (claspNow()) { claspMove(...rubXY(ev)); claspDown(); try { teaseCanvas.setPointerCapture(ev.pointerId); } catch { /* the pointer is gone */ } return; }   // #631
  const t = teaseNow(), [x, y] = canvasXY(teaseCanvas, ev); if (!t) return;
  if (t.s === 'do' && t.id === 'mouse') { teasePull(); return; }
  if (t.s === 'do' && t.id === 'legs') { if (onKnee(x, y, 1.25)) { teaseHold(true); try { teaseCanvas.setPointerCapture(ev.pointerId); } catch { /* the pointer is gone */ } } return; }
  teasePress();
});
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) teaseCanvas.addEventListener(k, () => { bedUp(); handsUi?.up(); towelUp(); claspUp(); rubUp(); if (!S.g.paused) teaseHold(false); });
window.addEventListener('pointermove', ev => {
  if (bedOn() && !S.g.paused && !(ev.target as HTMLElement)?.closest?.('#debug')) { bedMove(...rubXY(ev)); if (!(ev.buttons & 1) && bedScene()?.down) bedUp(); return; }
  if (handsUi?.now() && !S.g.paused && !(ev.target as HTMLElement)?.closest?.('#debug')) { handsUi.move(...rubXY(ev)); if (!(ev.buttons & 1)) handsUi.up(); return; }
  if (towelOn() && !S.g.paused && !(ev.target as HTMLElement)?.closest?.('#debug')) { towelMove(...rubXY(ev)); if (!(ev.buttons & 1) && towelNow()?.down) towelUp(); return; }
  if (rubOn() && !S.g.paused && !(ev.target as HTMLElement)?.closest?.('#debug')) { rubMove(...rubXY(ev)); if (!(ev.buttons & 1)) rubUp(); return; }
  if (claspNow() && !S.g.paused && !(ev.target as HTMLElement)?.closest?.('#debug')) { claspMove(...rubXY(ev)); if (!(ev.buttons & 1) && claspNow()?.down) claspUp(); return; }
  if (!teaseOn() || S.g.paused || (ev.target as HTMLElement)?.closest?.('#debug')) { teaseLast = null; return; }
  const p = canvasXY(teaseCanvas, ev), was = teaseLast; teaseLast = [p[0], p[1]];
  if (was) teaseMouse(p[0] - was[0], p[1] - was[1]);
}, true);
document.addEventListener('pointerleave', () => { teaseLast = null; });
const askHitAt = (ev: PointerEvent) => { if (askCanvas.style.display !== 'block') return null; const p = toStage(ev), x = p.x / 2, y = p.y / 2; return askHits.find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) ?? null; };
// The window covers the desk: a click on it that is not a pill does nothing, and nothing under it is clickable through it (dialogue.md 2b).
const askCovers = (ev: PointerEvent) => { if (askCanvas.style.display !== 'block') return false; const p = toStage(ev), x = p.x / 2, y = p.y / 2; return askBlock.some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); };
stage.addEventListener('pointerdown', ev => { const h = askHitAt(ev); if (!h) { if (askCovers(ev)) { ev.preventDefault(); ev.stopImmediatePropagation(); } return; } ev.preventDefault(); ev.stopImmediatePropagation(); if (S.g.paused) return; const l = S.g.night?.lap; if (h.act === 'lapAns') { if (l) actions.lapAns(String(l.order[Number(h.arg)])); return; } if (nightHeld()) { heldRefused(); return; } actions[h.act]?.(h.arg); herDirty = true; }, true);
stage.addEventListener('pointermove', ev => { const h = askHitAt(ev); askHover = h ? Number(h.arg) : -1; askHoverKey = h ? `${h.act}:${h.arg}` : ''; if (askCanvas.style.display === 'block') { stage.style.cursor = h ? 'pointer' : ''; if (h?.tip && herTip(h.tip)) { const p = toStage(ev); hover.key = `text:${herTip(h.tip)}`; hover.x = p.x; hover.y = p.y; hover.src = 'her'; ev.stopImmediatePropagation(); } else if (askCovers(ev)) { hover.key = ''; ev.stopImmediatePropagation(); } } }, true);

// The morning (V10, #75): her CG by how the night ended, the summary and the caption, all the renderer's. Still, so it
// is drawn again only when something changes (the renderer keeps the last picture).
const morningCanvas = el('morningArea') as HTMLCanvasElement, morningCtx = morningCanvas.getContext('2d')!;
let morningHits: { x: number; y: number; w: number; h: number; act: string; arg?: string }[] = [], morningHover = false;
let endWin: { win?: number[]; shots?: number[][]; pic?: string } = {};   // for the tests: the window, the photos and the picture behind them
let unplugAt = -1;   // the unplugged morning came up by itself then: its keys wait a moment
let resultsAt = -1, resultsLanded = 0;   // the night's results (#205): when they came up; how many medallions have landed
let bedShown = false, bedMorning = false;   // tonight's bed scene, and this morning's picture alone, have been
let morningAt = -1, morningFor = '';   // when her morning line began typing, and for which morning
function drawMorningScreen() {
  const res = S.g.screen === 'results' && !!S.g.results;
  const cl = S.g.screen === 'cliff' && !!S.g.cliff;
  const on = (res || cl || (S.g.screen === 'morning' && !!S.g.morning)) && PK.ready();
  morningCanvas.style.display = on ? 'block' : 'none';
  if (!res) { resultsAt = -1; resultsLanded = 0; bedShown = false; }
  if (S.g.screen !== 'morning') { morningAt = -1; bedMorning = false; }
  if (!on) return;
  if (res && S.g.results!.ending === 'unplugged') { toMorning(); unplugAt = performance.now() / 1000; drawMorningScreen(); return; }   // she pulled the plug: no night's end, straight to the empty bed (#643)
  if (bedOn() && !bedScene()!.dev) return;   // in bed with her (#626), over this
  if (res && S.g.results!.bed && !bedShown && bedLiveNow()) {   // the night ends in bed: the scene first, then the results
    bedShown = true; const r = S.g.results!; bedStart(r.bed!, { clock: r.endClock, late: r.endClock >= herBedtime(r.day), mem: (S.g.bedMem ??= {}), done: () => { sfx.level(); resultsAt = -1; drawMorningScreen(); } }); return;   // drawn in the same frame, so her picture never blinks (#643)
  }
  if (res) {   // the night's end (#643): how did he do? Each earned star chimes as its medallion lands
    const now = performance.now() / 1000; if (resultsAt < 0) resultsAt = now;
    const v = resultsView(), r = PK.results(v, now - resultsAt, morningHover, resultsArt());
    r.lands.forEach((l, k) => { if (l && k >= resultsLanded) { resultsLanded = k + 1; if (v.stars[k].got) sfx.star(k); } });
    morningCtx.drawImage(r.canvas, 0, 0); morningHits = r.hits; endWin = { win: r.win, shots: [], pic: resultsArt()?.kind ?? 'sky' }; return;
  }
  if (cl) { const r = PK.cliff(cliffScreenView(), morningHover); morningCtx.drawImage(r.canvas, 0, 0); morningHits = r.hits; return; }   // the week-one cliffhanger (#312)
  if (relicWaits()) {   // the Reliquary first (E3, #536): one of its four, then her morning
    const r = PK.reliquary(reliquaryView(true), performance.now() / 1000); morningCtx.drawImage(r.canvas, 0, 0); morningHits = r.hits; return;
  }
  if (morningScene() === 'chest' && !bedMorning) { bedMorning = true; if (bedLiveNow()) { bedStart('morning', { talk: S.g.morning!.talk!, mem: {}, done: drawMorningScreen }); return; } }   // her two lines, the picture alone
  const mv = morningView(), nowS2 = performance.now() / 1000;   // her morning line types in (J6), with the blip
  if (morningAt < 0 || morningFor !== mv.her.line + mv.when) { morningAt = nowS2; morningFor = mv.her.line + mv.when; talkReset(); }
  mv.her.n = Math.floor((nowS2 - morningAt) * T.PROLOGUE_CPS); if (mv.her.line) talkTick(mv.her.line, mv.her.n);
  const r = PK.morning(morningScene(), mv, morningHover, morningPic(morningScene()), starPics());
  morningCtx.drawImage(r.canvas, 0, 0); morningHits = r.hits; endWin = { win: r.win, shots: r.shots, pic: morningScene() };
}
const morningHitAt = (ev: PointerEvent) => { const [x, y] = canvasXY(morningCanvas, ev); return morningHits.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) ?? null; };
morningCanvas.addEventListener('pointerdown', ev => { initAudio(); const h = morningHitAt(ev); if (h) { ev.preventDefault(); sfx.click(); actions[h.act]?.((h as { arg?: string }).arg ?? ''); } });
morningCanvas.addEventListener('pointermove', ev => { { const q = morningHitAt(ev); morningHover = !!q; setRelicHot(q?.act === 'relicPick' ? q.arg as HeroId : null); } morningCanvas.style.cursor = morningHover ? 'pointer' : 'default'; });
morningCanvas.addEventListener('pointerleave', () => { morningHover = false; });

// The small pieces (V11, #76; grid doc 7k), the renderer's. Full frame (#modalArea): pause and How to hide, with their
// buttons; the microsleep's lids (#microArea, no input of its own: any click or key wakes you). Over the right screen
// (#rsSmall): away from the PC and the Goblin Fuel inspect window. What is behind a dimmed piece is the frame the game
// shows (her panel and the right screen), dimmed four times a second, or once for the pieces that stop the night.
const frameCanvas = document.createElement('canvas'); frameCanvas.width = 640; frameCanvas.height = 360;
function composeFrame() { const f = frameCanvas.getContext('2d')!; f.drawImage(herCanvas, 0, 0); f.drawImage(rsCanvas, 148, 0); return frameCanvas; }
const modalCanvas = el('modalArea') as HTMLCanvasElement, modalCtx = modalCanvas.getContext('2d')!;
const microCanvas = el('microArea') as HTMLCanvasElement, microCtx = microCanvas.getContext('2d')!;
const rsSmallCanvas = el('rsSmall') as HTMLCanvasElement, rsSmallCtx = rsSmallCanvas.getContext('2d')!;
type SmHit = { x: number; y: number; w: number; h: number; act: string; arg: string; tip?: string };
let modalHits: SmHit[] = [], rsSmallHits: SmHit[] = [], modalWas = '', modalAt = 0, rsSmallAt = 0, rsSmallBg = 0, microAt = 0, inspectOpen = false;
let recordOpen = false, recordTab = 0;   // pause, How to play: the tutorial's record (#194)
/** The record: every callout banked so far by group, How to hide's tiles met so far, tonight's three stars. */
function recordView() {
  const n = S.g.night;
  return { groups: tutRecord(), tab: recordTab, tiles: RECORD_TILES.filter(([id]) => banked(id)).map(([, tile]) => tile), tonight: n ? `Tonight: floor ${n.deepTarget}, unseen, happy` : '', off: tutIsOff() };
}
/** Let's go on the boys' chat at 20:00 (the week, #56; #108): the phone goes down, the chat stays in The Boys' until the
 *  next call; How to hide next on a night with a new tile, else the night starts. */
function voiceOk() {
  const v = S.g.voice;
  if (!v || launchHolds()) return;   // nothing starts the night before Age of Judgment has loaded (#127); then Let's go (#142)
  chatDown(); if (S.g.night?.photo) S.g.night.photo = null; sfx.click();
}
/** What the next can does (F2), from tuning.ts at draw time: the rush, its bill at tonight's multiplier, the warnings (crimson: '-'). */
function fuelLines(): [string, string][] {
  const m = rushAttackMult(), f = fuel(), mult = billMult(f.cans), fast = m >= 2 ? 'twice as fast' : `${Math.round((m - 1) * 100)}% faster`;
  const out: [string, string][] = [['+', `A rush for ${T.RUSH_ROOMS} rooms: the party attacks ${fast}, skills come back sooner. Tiredness to 0.`],
    ['-', `Then the crash: Tiredness +${T.CRASH_TIRED * mult} and ${T.CRASH_ROOMS * mult} rooms slower.`]];
  if (!rushOnBosses()) out.push(['-', 'A boss fight pauses it.']);
  if (f.cans >= T.FUEL_FAINT_AT - 1) out.push(['-', 'A 4th can knocks you out. The night ends.']);
  else if (f.cans === T.FUEL_FAINT_AT - 2) out.push(['-', 'One more and the next bill is x4.']);
  return out;
}
function inspectView() {
  const pct = (v: number) => Math.round(Math.abs(v) * 100);
  return {
    cans: S.g.monsters, max: Math.max(T.MONSTER_DRAWER, S.g.monsters),
    bullets: fuelLines(),
    pour: `Pour it well: ${pct(T.MONSTER_DRINK_FULL)}% down for ${T.RUSH_ROOMS} rooms of rush, ${pct(T.MONSTER_DRINK_HALF)}% for ${T.RUSH_ROOMS_HALF}.`,
    shop: { price: T.SHOP_PRICE.fuel, cans: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][T.SHOP_FUEL_CANS] ?? String(T.SHOP_FUEL_CANS) }, tag: rules().isNew.includes('fuel') ? 'New tonight' : '',
  };
}
function drawSmallPieces() {
  const g = S.g, n = g.night, now = performance.now(), t = now / 1000, ready = PK.ready() && !!n && g.screen === 'night';
  // O6 (§7): the inspect window no longer opens by itself at the first yawn: the `fuel` step rings the can (systems/tutwatch.ts) and the player's [G] opens it (drinkOrInspect)
  if (inspectOpen && (!ready || n.game || n.pre || n.switching)) inspectOpen = false;
  // pause, How to hide
  if (!g.paused) recordOpen = false;
  const modal = !ready ? '' : g.paused ? (recordOpen ? `record${recordTab}` : 'pause') : n.photo ? 'photo' : '';   // her photo beside the phone (#92); the How-to cards are gone (#195)
  if (modal !== modalWas) { modalWas = modal; modalCanvas.style.display = modal ? 'block' : 'none'; modalAt = 0; if (!modal) modalHits = []; }
  if (modal && now - modalAt >= 66) {
    modalAt = now;
    if (modal === 'photo') modalCtx.clearRect(0, 0, modalCanvas.width, modalCanvas.height);
    const r = modal === 'pause' ? PK.pause(t, pointerPref()) : modal.startsWith('record') ? PK.record(recordView(), t) : PK.photo(n!.photo!.key, n!.photo!.t, { first: n!.photo!.first, time: fmtClock(n!.photo!.clock), boys: n!.photo!.boys });
    modalCtx.drawImage(r.canvas, 0, 0); modalHits = r.hits;
  }
  // the microsleep: the lids close over the frame; shut, zzz
  const lid = ready && !g.paused ? (n.blink.state === 'open' ? 0 : n.blink.state === 'closed' ? 1 : n.blink.lid) : 0;
  microCanvas.style.display = lid > 0 ? 'block' : 'none';
  if (lid > 0 && (lid >= 1 || now - microAt >= 50)) {   // closing: 20 fps (the frame through the lids, greyed); shut: the renderer keeps it
    microAt = now;
    microCtx.drawImage(PK.micro(lid >= 1 ? null : composeFrame(), lid, t).canvas, 0, 0);
  }
  // over the right screen: away from the PC, the inspect window
  const p = ready ? n.pre : null, away = !!p && p.away && !g.paused;
  leanTurnTick(ready && !g.paused ? n : null, now);
  const rs = away ? 'away' : inspectOpen && !g.paused ? 'inspect' : ready && n.lean && !g.paused ? 'lean' : ready && leanTurn > 0 && !g.paused ? 'turn' : '';   // lean in (#77): his view through the crack; the turn (#381)
  rsSmallCanvas.style.display = rs ? 'block' : 'none';
  if (rs === 'lean') rsSmallCanvas.style.cursor = 'none'; else if (rsSmallCanvas.style.cursor === 'none') rsSmallCanvas.style.cursor = '';   // leaning, the pointer is his head (only then: the hover's pointer stays)
  if (!rs) { rsSmallHits = []; return; }
  if (rs !== 'turn' && now - rsSmallAt < 33) return; rsSmallAt = now;
  if (rs === 'lean') { const lv = leanView(t); leanLastView = lv; rsSmallCtx.drawImage(PK.lean({ ...lv, art: leanArt(lv.act), roomPix: leanRooms(), bathProps: { img: stillImage('lean_bath_props'), at: BATH_PROPS }, bed: LEAN_BED, bedShadow: stillImage('lean_bed_shadow'), hint: leanHintOn(), hand: stillImage('lean_hand'), seePx: T.LEAN_SEE_PX }), 0, 0); leanSee(PK.leanSeen()); rsSmallHits = []; return; }
  if (rs === 'turn') { drawLeanTurn(t); rsSmallHits = []; return; }
  const bg = now - rsSmallBg > 250 ? rsCanvas : null; if (bg) rsSmallBg = now;
  const what = p?.id === 'charge' ? 'Charging your phone' : p?.id === 'towel' ? 'Bringing her a towel' : p?.id === 'wine' ? 'Bringing her wine' : 'Away from the PC';   // the away card says why (V13)
  const r = rs === 'away'
    ? PK.away(bg, { what, left: p!.t, total: p!.max, pic: p?.id === 'towel' ? stillImage(TOWEL_ART) : p?.id === 'wine' ? stillImage(WINE_ART) : null }, t)
    : PK.inspect(bg, inspectView(), t);
  rsSmallCtx.drawImage(r.canvas, 0, 0); rsSmallHits = r.hits;
}

// ---- the lean's turn (A, #381; claude/loot-night-lean-control.md): holding the door is him turning to the crack. Over LEAN_DELAY the battle slides off
// to the right and the inside of the door (leaf and frame, the slit shut) slides in from the left, whole grid px, in step with him in the webcam.
// Let go early: it plays back. Let go while leaning: back in LEAN_OUT_SEC. View only: the rules' leanHold sets the way in.
let leanTurn = 0, leanTurnAt = 0, leanLastView: ReturnType<typeof leanView> | null = null;
function leanTurnTick(n: Night | null, now: number) {
  const dt = leanTurnAt ? Math.min(0.1, (now - leanTurnAt) / 1000) : 0; leanTurnAt = now;
  const want = !n ? 0 : n.lean ? 1 : n.peeking && n.leanHold > 0 ? Math.min(1, n.leanHold / T.LEAN_DELAY) : 0;
  leanTurn = want >= leanTurn ? want : Math.max(want, leanTurn - dt / T.LEAN_OUT_SEC);
  if (!leanTurn) leanLastView = null;
  setLeanTurn(leanTurn); (window as unknown as { __lootnight: { leanTurn?: number } }).__lootnight.leanTurn = leanTurn;   // for the tests
  if (leanTurn > 0 && hover.src === 'her') hover.key = '';   // turning to the crack: the door's tip goes
}
/** E: the gold move hint, until the player has moved his head once (banked in the settings like the shown tutorials). */
const leanHintOn = () => !leanMoved() && !tutFlagged('leanmove') && !tutIsOff();
function drawLeanTurn(t: number) {
  const k = leanTurn, off = Math.round(k * 492), lv = leanLastView;
  const door = PK.lean({ act: lv?.act ?? 'none', stage: lv?.stage ?? 0, u: lv?.u ?? leanU(LEAN_FLAT.start), slit: T.LEAN_SLIT, look: 'busy', bar: 0, t, open: 0, ui: false, hand: stillImage('lean_hand') });
  rsSmallCtx.clearRect(0, 0, 492, 360);
  rsSmallCtx.drawImage(rsCanvas, off, 0);            // the battle slides off to the right
  rsSmallCtx.drawImage(door, off - 492, 0);          // the inside of the door slides in from the left
}
const smXY = (c: HTMLCanvasElement, ev: PointerEvent) => canvasXY(c, ev);
const smHitAt = (hits: SmHit[], x: number, y: number) => hits.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) ?? null;
for (const [c, hits] of [[modalCanvas, () => modalHits], [rsSmallCanvas, () => rsSmallHits]] as const) {
  c.addEventListener('pointerdown', ev => {
    ev.preventDefault(); initAudio();
    const h = smHitAt(hits(), ...smXY(c, ev));
    if (h) { sfx.click(); actions[h.act]?.(h.arg); modalAt = 0; }
  });
  c.addEventListener('pointermove', ev => {
    const h = smHitAt(hits(), ...smXY(c, ev)), p = toStage(ev); c.style.cursor = h ? 'pointer' : 'default';
    hover.key = h?.tip ? `text:${h.tip}` : ''; hover.x = p.x; hover.y = p.y; hover.src = 'eb';   // T6: an X reads "Close (Esc)", the inspect window's "Later (Esc)"
  });
}

// The tutorial (#194; spec claude/loot-night-tutorial-handoff.md): the callout up now (systems/tutorial.ts), drawn by
// the renderer over the frame: the ring round its target, the callout beside it; or his thought (T7) across the bottom.
// The pointer goes through to what it points at, except on the callout (its close box closes it); a stopping thought takes
// every click (the next page). Let's go's ask (#173) has the same look; it is a gate, not banked.
const coachCanvas = el('coachArea') as HTMLCanvasElement, coachCtx = coachCanvas.getContext('2d')!;
let coachHits: SmHit[] = [], coachAt = 0, gotHot = false, tutRectNow: [number, number, number, number] | null = null;
type R4 = [number, number, number, number];
/** A rectangle in a canvas's own pixels, in frame pixels (the coach canvas's 640 x 360). */
function frameOf(id: string, cw: number, ch: number, r: R4): R4 | null {
  const e = el(id), b = e.getBoundingClientRect(), k = coachCanvas.getBoundingClientRect();
  if (!b.width || !k.width || getComputedStyle(e).display === 'none') return null;
  const fx = (v: number) => ((b.left + (v / cw) * b.width - k.left) / k.width) * 640, fy = (v: number) => ((b.top + (v / ch) * b.height - k.top) / k.height) * 360;
  const x0 = Math.round(fx(r[0])), y0 = Math.round(fy(r[1])), x1 = Math.round(fx(r[0] + r[2])), y1 = Math.round(fy(r[1] + r[3]));
  return [x0, y0, x1 - x0, y1 - y0];
}
type Hit4 = { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string };
const unionOf = (hs: Hit4[]): R4 | null => { if (!hs.length) return null; const x0 = Math.min(...hs.map(h => h.x)), y0 = Math.min(...hs.map(h => h.y)), x1 = Math.max(...hs.map(h => h.x + h.w)), y1 = Math.max(...hs.map(h => h.y + h.h)); return [x0, y0, x1 - x0, y1 - y0]; };
/** What a callout rings, in frame pixels: found among the hit regions of the canvas it lives on. */
/** The layer a target lives on, in frame pixels: the step's lit area and outline stop at its edge (#473). */
function layerClip(r: R4): R4 {
  const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
  if (askCanvas.style.display === 'block' && askBlock[0]) {   // #378: her dialogue window is its own layer (bottom center, over the desk and the monitor)
    const b = askBlock[0], f = frameOf('askArea', 640, 360, [b.x, b.y, b.w, b.h]);
    if (f && cx >= f[0] && cy >= f[1] && cx < f[0] + f[2] && cy < f[1] + f[3]) return f;
  }
  for (const [id, w, h] of [['rpgArea', 334, 232], ['spArea', 140, 232], ['herArea', 148, 360], ['rsArea', 492, 360]] as [string, number, number][]) {
    const f = frameOf(id, w, h, [0, 0, w, h]);
    if (f && cx >= f[0] && cy >= f[1] && cx < f[0] + f[2] && cy < f[1] + f[3]) return f;
  }
  return [0, 0, 640, 360];
}
/** What a step outlines (#473; claude/loot-night-step-look.md section 1): the target's own pixels where the game has them (a town
 *  building's click mask, the lying phone's body through the desk camera), else the rectangle itself. `rect` is the target's hit
 *  region (tutRect); the shape's bounds may be tighter. */
let phoneShapeMemo: { k: string; sh: ReturnType<typeof PK.phoneShape> } | null = null;
function tutShape(key: string, arg: string, rect: R4 | null): StepShape | null {
  if (!rect) return null;
  const spot = key === 'plot' ? arg : ['portal', 'merchant', 'forge', 'appraiser', 'auction'].includes(key) ? key : null;
  if (spot) {
    const h = liveHitsNow().find(x => x.act === 'townSpot' && x.arg === spot) as (Hit4 & { mask?: (x: number, y: number) => boolean }) | undefined, org = frameOf('rpgArea', 334, 232, [0, 0, 0, 0]);
    if (h?.mask && org) return { rect, mask: (fx, fy) => h.mask!(fx - org[0], fy - org[1]), clip: layerClip(rect) };
  }
  if ((key === 'phoneDesk' || key === 'phone') && deskHits.some(h => h.act === 'phone')) {
    const pk = rect.join(','); if (phoneShapeMemo?.k !== pk) phoneShapeMemo = { k: pk, sh: PK.phoneShape() };   // its pixels once per place (the per-pixel pass costs a few ms)
    const sh = phoneShapeMemo.sh, org = frameOf('rsArea', 492, 360, [0, 0, 0, 0]), bb = sh && frameOf('rsArea', 492, 360, sh.bounds);
    if (sh && org && bb) return { rect: bb, mask: (fx, fy) => { const i = fy - org[1] - sh.y, j = fx - org[0] - sh.x; return i >= 0 && j >= 0 && i < sh.h && j < sh.w && sh.mask[i * sh.w + j] === 1; }, clip: layerClip(bb) };
  }
  return { rect, clip: layerClip(rect) };
}
let lookCache: { key: string; look: StepLook } | null = null;
/** The step's dim, outline and lit area for these shapes, built once per shape (a moving target rebuilds it). */
function stepLookFor(shapes: (StepShape | null)[], tag: string): StepLook {
  const key = tag + '|' + shapes.map(s => s ? s.rect.join(',') + ':' + s.clip.join(',') + (s.mask ? 'm' : '') : '-').join(';');
  if (!lookCache || lookCache.key !== key) lookCache = { key, look: buildLook(shapes, T.STEP_PAD, T.STEP_RAMP) };
  return lookCache.look;
}
/** The look's arguments to PK.step for these shapes (#473): the dim, the composed frame under it, the numbers, the first target's outline bounds. */
function stepLookArgs(shapes: (StepShape | null)[], tag: string) {
  const p1 = T.STEP_PAD + 1, sh = shapes[0], cl = sh?.clip;   // the first target's outline's bounds, kept inside its layer (the arrow points at them)
  let bounds: R4 | undefined;
  if (sh && cl) { const x0 = Math.max(sh.rect[0] - p1, cl[0]), y0 = Math.max(sh.rect[1] - p1, cl[1]), x1 = Math.min(sh.rect[0] + sh.rect[2] + p1, cl[0] + cl[2]), y1 = Math.min(sh.rect[1] + sh.rect[3] + p1, cl[1] + cl[3]); bounds = [x0, y0, x1 - x0, y1 - y0]; }
  return { rects: shapes.map(q => q?.rect ?? null), look: stepLookFor(shapes, tag), frame: gridFrame('coachArea'), ramp: T.STEP_RAMP, shade: T.STEP_SHADE, pad: T.STEP_PAD, boxW: T.STEP_BOX_W, monitorPal: (S.g.night?.monitor === 'excel' ? 'desk' : 'rpg') as 'rpg' | 'desk', bounds };
}
function tutRect(key: string, arg: string): R4 | null {
  const live = (f: (h: Hit4) => boolean) => { const r = unionOf(liveHitsNow().filter(f)); return r && frameOf('rpgArea', 334, 232, r); };
  const panel = (f: (h: Hit4) => boolean) => { const r = unionOf(panelHitsNow().filter(f)); return r && frameOf('spArea', 140, 232, r); };
  const desk = (f: (h: Hit4) => boolean) => { const r = unionOf(deskHits.filter(f)); return r && frameOf('rsArea', 492, 360, r); };
  const her = (f: (h: Hit4) => boolean) => { const a = askCanvas.style.display === 'block' ? unionOf((askHits as Hit4[]).filter(f)) : null; if (a) return frameOf('askArea', 640, 360, a); const r = unionOf(herHits.filter(f)); return r && frameOf('herArea', 148, 360, r); };   // #378: her pills are in the dialogue window
  const hero = (id: string) => S.g.heroes.findIndex(h => h.id === id);
  switch (key) {
    case 'letsgo': return letsGoRect();
    case 'portal': return live(h => h.act === 'townSpot' && h.arg === 'portal') ?? panel(h => h.act === 'portal');
    case 'skill1': return live(h => h.act === 'ability' && h.arg === `${hero('knight')},1`);
    case 'pickPlate': return live(h => h.act === 'rpOpen');   // run picks: the PICK plate
    case 'windupSkill': return live(h => h.act === 'ability' && h.arg === arg) ?? live(h => h.act === 'ability');
    case 'drop': return live(h => h.act === 'lootTake' && h.arg === arg);
    case 'bagItem': return panel(h => h.act === 'bagCell' && h.arg === arg);
    case 'wearer': {   // #475 (gear's drag variant): the party card of the hero who can wear the item, in the side panel: where it is dropped
      const e = S.g.bag.find(x => x.id === arg); if (!e || e.kind !== 'item') return null;
      const who = S.g.heroes.findIndex(h => canWear(h, e.item));
      return who < 0 ? null : panel(h => h.act === 'heroTab' && h.arg === String(who));
    }
    case 'gearSlot': return panel(h => h.act === 'gearCell' && h.arg === arg);   // a hero's gear slot (O1's gear step)
    case 'paths': return live(h => h.act === 'path');
    case 'skulls': {   // T5 (3.2): the skulls on the card with the most (live.js pathCard2: 3 pips 6 px apart in its top right)
      const ps = N().paths ?? [], d = (i: number) => { const c = ps[i]?.cond; return c ? CONDITIONS[c].danger : 0; };
      const k = ps.map((_, i) => i).sort((a, b) => d(b) - d(a))[0];
      const h = k == null || !d(k) ? null : liveHitsNow().find(x => x.act === 'path' && String(x.arg) === String(k));
      return h ? frameOf('rpgArea', 334, 232, [h.x + h.w - 23, h.y + 2 + 5, 6 * (d(k!) - 1) + 5, 5]) : null;
    }
    case 'toTown': return live(h => h.act === 'toTown');
    case 'merchant': return live(h => h.act === 'townSpot' && h.arg === 'merchant');
    case 'plot': return live(h => h.act === 'townSpot' && h.arg === arg);
    case 'treeTab': return panel(h => h.act === 'townTab' && h.arg === 'tree');
    case 'forge': return live(h => h.act === 'townSpot' && h.arg === 'forge');   // O6 (§7): Tuesday's town
    case 'appraiser': return live(h => h.act === 'townSpot' && h.arg === 'appraiser');
    case 'auction': return live(h => h.act === 'townSpot' && h.arg === 'auction');
    case 'keysSkill': { const h = keysHero(); return h ? live(x => x.act === 'ability' && x.arg === `${S.g.heroes.indexOf(h)},1`) : null; }   // O6 (§7): the first skill of a hero who isn't Dutch
    case 'flow': return frameOf('rpgArea', 334, 232, [3, 17, 72, 9]);
    case 'statusRl': return live(h => h.arg === 'status:rl');   // #430: the status row's real-life icons
    case 'partyBar': return live(h => h.act === 'heroTab');   // O2: the zone step rings the party bar (drag him back there)
    case 'zoneMark': { const i = hero(arg), h = liveHitsNow().find(x => x.act === 'heroTab' && String(x.arg) === String(i)); return h ? frameOf('rpgArea', 334, 232, [h.x - 2, h.y - 2, 7, 7]) : null; }   // #318: his mark on the bar (hud.js zoneMark)
    case 'trash': return panel(h => h.act === 'trash');
    case 'taskExcel': return desk(h => h.act === 'showExcel');
    case 'taskRpg': return desk(h => h.act === 'showRpg');
    case 'sleep': return desk(h => h.act === 'sleep');
    case 'clock': return desk(h => h.tip === 'clock' || h.tip === 'witching');
    case 'tired': return desk(h => h.tip === 'tired');
    case 'drink': return desk(h => h.tip === 'drink');
    case 'pips': { const r = PK.pipsRect(); return r && N()?.location === 'dungeon' ? frameOf('rpgArea', 334, 232, r) : null; }   // F5 (#487): the Fuel's step lights the rooms its rush covers
    case 'phoneDesk': { const r = desk(h => h.act === 'phone'); return r && r[0] < 148 ? [148, r[1], r[2] - (148 - r[0]), r[3]] : r; }   // clipped to the desk (her panel is the frame's left 148 px)   // O5: the phone as it lies on the desk (its hit region), not the corners' bounding box
    case 'phone': return deskHits.some(h => h.act === 'phone') ? PK.coachRect('phone') : frameOf('phHand', 126, 252, [0, 0, 126, 252]);   // on the desk: its corners through the desk's camera
    case 'phoneHand': return frameOf('phHand', 126, 252, [0, 0, 126, 252]);
    case 'dog': return desk(h => h.act === 'dogHead');
    case 'report': return [171, 72, 202, 96];   // Excel's report (the game screen at 157, 8; the report at 14, 64)
    case 'heard': return her(h => h.tip === 'heard');
    case 'noise': return her(h => h.tip === 'noise');   // O6 (§7): her panel's Noise row
    case 'hearts': return her(h => h.tip === 'patience');
    case 'goodwill': return her(h => h.tip === 'goodwill');
    case 'wake': return her(h => h.tip === 'wake');
    case 'plate': return her(h => h.act === 'takePlate');
    case 'coming': return her(h => h.tip === 'coming');
    case 'ask': return her(h => h.tip === 'ask');
    case 'herChat': {   // the cuddle ask: Come here. A question of hers: her whole window, a little in so the outline lies on it; the step's box never covers what she asked (#560)
      if (askCanvas.style.display !== 'block') return null;
      const yes = her(h => h.act === 'cuddle' && h.arg === '1'); if (yes) return yes;
      const w = askBlock[0]; return w && askHits.some(h => ['chatAnswer', 'lapSitAnswer', 'quipAnswer'].includes(h.act)) ? frameOf('askArea', 640, 360, [w.x + 6, w.y + 6, w.w - 12, w.h - 13]) : null;
    }
    case 'chatPrep': {   // the chat Lesson (#196) rings the next step: Excel, then the headset, then her answers
      const n = N();
      if (n.monitor !== 'excel' && !n.switching) return desk(h => h.act === 'showExcel');
      if (n.headset) return [52, 198, 50, 46];
      return her(h => h.act === 'chatAnswer') ?? her(h => h.tip === 'heard');
    }
    case 'door': return frameOf('herArea', 296, 720, doorRect());   // the door in the webcam view (camera px)
    case 'head': return [52, 198, 50, 46];
    case 'webcam': return [4, 4, 140, 236];
    case 'leanDoor': return PK.coachRect('lean');
    case 'slit': return PK.coachRect('leanview');
    case 'eye': return PK.coachRect('tell');
    default: return null;
  }
}
/** A callout's lines, filled in for now: its words as picked when it showed (T5: a variant, its slots), then the old fills. */
function tutLines(id: string): string[] {
  const n = N(), c = tutCur(), body = c && c.id === id ? c.body : TUT[id].body;
  const fill = (s: string) => s.replace('{target}', targetLine(S.g.day ?? 0)).replace(/\{floor\}/g, String(n.deepTarget)).replace('{windup}', windupLine()).replace('{keys}', keysLine()).replace('{sleep}', rules().end ? `Ends the night. Tonight it ends by itself at ${fmtClock(rules().end)}.` : 'Ends the night and banks the run.');
  return fill(body).split(' / ');
}
/** A do step's own thought (O5, §2): the box's top, in parentheses; none: only the gold strip. */
function tutThought(id: string): string | undefined {
  const c = tutCur(), t = c && c.id === id ? c.thought : TUT[id].thought;
  return t ? t.replace(/\{floor\}/g, String(N().deepTarget)) : undefined;
}
/** Tuesday's `keys` step (O6, §7): the hero it names and his key. */
function keysLine(): string {
  const h = keysHero();
  return h ? `Press [${HOTKEYS[h.id][1].toUpperCase()}] to use ${HERO_NAME[h.id]}'s skill.` : 'Press a hero\'s key to use his skill.';
}
/** The wind-up's line names the best answer the player owns, with its key (B1, #492: Bash on key 1 from Monday; its key from HOTKEYS). */
function windupLine(): string {
  const e = N().enemies.find(x => x.hp > 0 && (x.wind ?? 0) > 0), a = smashAnswer(e);
  if (!a) return 'Enemy is charging a big attack. Brace for it.';
  const h = S.g.heroes[a[0]], key = HOTKEYS[h.id][a[1]].toUpperCase();
  if (h.id === 'knight' && a[1] === 1) return `Enemy is charging an attack. Press [${key}] to stop it before this bar fills.`;
  if (h.id === 'knight') return `Press [${key}] before the bar fills. Taunt pulls it onto Dutch.`;
  return `This attack hits your party. Press [${key}] to Ward: a shield absorbs part of the damage.`;
}
let lastTut: { id: string; rect: number[]; arrow: unknown; target: number[] | null; shape: number[] | null; fallback: boolean; overflow: boolean; rows: number; goldRows: number } | null = null;   // for the tests: the callout, its arrow and its target
const ARROW_O = { gap: T.TUT_ARROW_GAP, amp: T.TUT_ARROW_AMP, bobSec: T.TUT_ARROW_BOB_SEC };   // the tutorial's arrow (T4, #268)
const DIR_SIDE = { up: 'below', down: 'above', left: 'right', right: 'left' } as const;   // an arrow pointing up sits below its target
/** T5 (#284): a keycap on a callout performs its key's action itself, the same handler the real key reaches. */
function pressKey(name: string) {
  const key = name === 'Space' ? ' ' : name.length === 1 ? name.toLowerCase() : name, code = name === 'Space' ? 'Space' : name === 'Tab' ? 'Tab' : /^\d$/.test(name) ? 'Digit' + name : name.length === 1 ? 'Key' + name.toUpperCase() : name;
  window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true }));
  document.dispatchEvent(new KeyboardEvent('keyup', { key, code, bubbles: true, cancelable: true }));   // a tap, not a hold: Space held keeps taking every drop (lootSpace), G held keeps drinking
}
/** The hint's gold (#302): Moonwell's own, from the renderer's palette (gold = what you can tap now). */
let hintGold = '';
/** What a hint rings, in frame pixels: the Lesson's own target (skill slot 1, the drop, the bag item), each path card. */
function hintRects(id: string, arg: string): R4[] {
  if (id === 'path') return liveHitsNow().filter(h => h.act === 'path').map(h => frameOf('rpgArea', 334, 232, [h.x, h.y, h.w, h.h])).filter((r): r is R4 => !!r);
  const r = tutRect(TUT[id].target!, arg); return r ? [r] : [];
}
/** The hint (#302): a 1 px gold outline round each target, on and off every HINT_BLINK_SEC, whole grid pixels. */
function drawHint(hn: NonNullable<ReturnType<typeof tutHint>>) {
  coachCtx.clearRect(0, 0, 640, 360);
  if (!hintGold) hintGold = PK.palettes().moonwell[28];
  if (hn.ghost == null) ghostCopy = null;
  if (hn.on) outlineHint(hn);
  drawGhost(hn);   // gear's ghost hand (#304)
}
function outlineHint(hn: NonNullable<ReturnType<typeof tutHint>>) {
  coachCtx.fillStyle = hintGold;
  for (const [x, y, w, h] of hintRects(hn.id, hn.arg)) {
    coachCtx.fillRect(x - 1, y - 1, w + 2, 1); coachCtx.fillRect(x - 1, y + h, w + 2, 1);
    coachCtx.fillRect(x - 1, y, 1, h); coachCtx.fillRect(x + w, y, 1, h);
  }
}
/** The ghost hand (#304, §2): at GHOST_AT_SEC into gear's hint the open gauntlet carries a 50% checkered copy of the item (the
 *  panel's own pixels of its cell) to the right hero's slot (his gear slot if he is the hero picked, else his party card:
 *  a drop there equips him too) over GHOST_DRAG_SEC, holds, and thins out (a sparser checker) over GHOST_FADE_SEC. Once
 *  per showing; a press on the panel stops it (the pointer is the player's). Whole grid pixels, nothing scaled. */
let ghostCopy: { id: string; c: HTMLCanvasElement; sparse: HTMLCanvasElement } | null = null;
function ghostTarget(itemId: string): R4 | null {
  const e = S.g.bag.find(x => x.id === itemId); if (!e || e.kind !== 'item') return null;
  const n = N(), sel = S.g.heroes[n.heroTab], ph = panelHitsNow();
  const panelR = (h: Hit4 | undefined) => (h ? frameOf('spArea', 140, 232, [h.x, h.y, h.w, h.h]) : null);
  if (sel && canWear(sel, e.item)) return panelR(ph.find(h => h.act === 'gearCell' && h.arg === e.item.slot));
  const who = S.g.heroes.findIndex(h => canWear(h, e.item));
  return who < 0 ? null : panelR(ph.find(h => h.act === 'heroTab' && h.arg === String(who)));
}
function drawGhost(hn: NonNullable<ReturnType<typeof tutHint>>) {
  const k = hn.ghost; if (k == null) return;
  const src = tutRect('bagItem', hn.arg), dst = ghostTarget(hn.arg), cell = panelHitsNow().find(h => h.act === 'bagCell' && h.arg === hn.arg);
  if (!src || !dst || !cell) return;
  if (ghostCopy?.id !== hn.arg) {   // the item's own pixels, checkered: every other one (50%), and every fourth for the fade
    const sp = (el('spArea') as HTMLCanvasElement).getContext('2d')!, img = sp.getImageData(cell.x, cell.y, cell.w, cell.h);
    const make = (keep: (i: number, j: number) => boolean) => {
      const c = document.createElement('canvas'); c.width = cell.w; c.height = cell.h; const g = c.getContext('2d')!, o = g.createImageData(cell.w, cell.h);
      for (let j = 0; j < cell.h; j++) for (let i = 0; i < cell.w; i++) if (keep(i, j)) { const q = (j * cell.w + i) * 4; o.data.set(img.data.subarray(q, q + 4), q); }
      g.putImageData(o, 0, 0); return c;
    };
    ghostCopy = { id: hn.arg, c: make((i, j) => (i + j) % 2 === 0), sparse: make((i, j) => i % 2 === 0 && j % 2 === 0) };
  }
  const u = Math.min(1, k / T.GHOST_DRAG_SEC), e = u * u * (3 - 2 * u), fade = (k - T.GHOST_DRAG_SEC - T.GHOST_HOLD_SEC) / T.GHOST_FADE_SEC;
  const cx = Math.round(src[0] + src[2] / 2 + (dst[0] + dst[2] / 2 - src[0] - src[2] / 2) * e), cy = Math.round(src[1] + src[3] / 2 + (dst[1] + dst[3] / 2 - src[1] - src[3] / 2) * e);
  coachCtx.drawImage(fade >= 0.5 ? ghostCopy.sparse : ghostCopy.c, cx - (cell.w >> 1), cy - (cell.h >> 1));
  if (fade < 0.5) { const hand = ptrSprite('gauntletOpen'); coachCtx.drawImage(hand.c, cx - hand.hot[0], cy - hand.hot[1]); }
}
let stepPreviewOn = false;   // O1's stills: the preview owns the coach canvas
/** His thought about her open photo is up (`selfie`, #604): it goes in front of the photo, at its foot, and the photo stays lit. */
const overPhoto = () => !!S.g.night?.photo && tutCur()?.id === 'selfie';
function drawCoachScreen() {
  if (stepPreviewOn) return;
  const g = S.g, now = performance.now(), live = tutCur(), ghost = live ? null : tutGhost(), c = live ?? ghost;   // the ghost: the keycap's 0.15 s flash after the action landed
  const want = letsGoHint() === 2 && PK.ready() && phWas;   // Let's go asks for you (#173): its ring and callout, no close box, clicks go through
  const on0 = want || (!!c && PK.ready() && g.screen === 'night' && !g.paused && !g.howto && !(g.night?.scare) && caughtT(now) < 0 && !inspectOpen && !tutorialBlocked());   // O2: under a scene the step waits, not drawn
  if (on0) coachCanvas.style.display = 'block';   // shown before it is measured (hidden, it has no size)
  const go = want ? letsGoRect() : null;
  const hn = !c && !go ? tutHint() : null;   // a hint (#302): the thing itself blinks gold, no callout, no arrow; clicks go through (pointer-events: none)
  const hintOn = !!hn && hn.shown && PK.ready() && g.screen === 'night' && !g.paused && !g.howto && !(g.night?.scare) && caughtT(now) < 0 && !inspectOpen;
  if (hintOn) { gate = null; coachCanvas.style.display = 'block'; coachHits = []; tutRectNow = null; if (now - coachAt >= 66) { coachAt = now; drawHint(hn!); } return; }
  const on = !!go || (on0 && !!c);
  coachCanvas.style.display = on ? 'block' : 'none'; coachCanvas.style.zIndex = on && overPhoto() ? '46' : '';   // #604: his thought in front of her photo (#modalArea is 45)
  if (!on) { gate = null; coachHits = []; tutRectNow = null; return; }
  coachAt = now;   // #473: redrawn every frame (the dimmed copy of the frame follows the live layers, her slowed walk included; the arrow's bob is a whole pixel a step by the clock, T4 #268)
  // O2 (#458): every step in one look (PK.step): the dim with its target cut out and ringed, the box at the bottom centre
  const stepOf = (kind: 'do' | 'see' | 'story', page: string | undefined, gold: string | undefined, shapes: (StepShape | null)[], side: string | undefined, bt: number, tag: string, extra: { keyed?: boolean; n?: number; done?: boolean; low?: boolean } = {}) => {
    const a = stepLookArgs(shapes, tag); gateLook = a.look;
    return PK.step({ kind, page, gold, side, bt, t: now / 1000, nudge: tutNudgeY(), flash: !!ghost, ...a, holes: overPhoto() ? [PK.photoRect(S.g.night!.photo!.key)] : tipHoles(), ...extra }, now / 1000);
  };
  let r: ReturnType<typeof PK.step>, rects: (R4 | null)[] = [], shapesNow: (StepShape | null)[] = [];
  if (go) { const d = TUT.letsgo; rects = [go]; shapesNow = [{ rect: go, clip: layerClip(go) }]; r = stepOf('do', undefined, d.body, shapesNow, d.side ?? 'right', now / 1000, 'letsgo'); }
  else {
    const d = c!.def, kind = (c as { kind: 'do' | 'see' | 'story' }).kind, lines = tutLines(c!.id);
    const vi = (c as { variant?: number }).variant ?? -1, keys = d.target ? [d.target, ...((vi >= 0 ? d.variants?.[vi]?.also : undefined) ?? d.also ?? [])] : [];   // #475: what its action needs besides: all lit, the arrow and the box go to the first
    rects = keys.map(k => tutRect(k, c!.arg));
    const shapes = shapesNow = keys.map((k, i) => tutShape(k, c!.arg, rects[i]));
    tutTargetSeen(!d.target || !!rects[0]);
    if (kind === 'do') {
      const keyed = !!d.key && /\[[^\]]+\]/.test(lines.join(' '));
      r = stepOf('do', tutThought(c!.id), lines.join(' '), shapes, d.dir ? DIR_SIDE[d.dir] : d.side, c!.t, c!.id, { keyed });
    } else {
      const pg = tutPage()!, page = lines[Math.min(pg.page, lines.length - 1)] ?? '', typed = Math.min(page.length, pg.typed);
      if (d.form === 'thought') talkTick(page, typed, T.THOUGHT_VOICE, now / 1000, T.THOUGHT_VOL);   // his blip as it types
      r = stepOf(kind, page, undefined, shapes, d.side ?? 'below', c!.t, c!.id, { n: typed, done: typed >= page.length, low: overPhoto() });
    }
  }
  tutRectsNow = go ? [] : rects.filter((x): x is R4 => !!x); tutRectNow = tutRectsNow[0] ?? null;   // the tests' L.tut.rect(): the first target
  coachCtx.clearRect(0, 0, 640, 360); coachCtx.drawImage(r.canvas, 0, 0);
  const kindNow = go ? 'do' : (c as { kind: string }).kind;
  coachHits = go ? [] : kindNow === 'do' ? r.hits : [{ x: 0, y: 0, w: 640, h: 360, act: 'tutGot', arg: '', tip: '' }];   // a see step or a story page: a click anywhere goes on
  lastTut = { id: go ? 'letsgo' : c!.id, rect: r.rect, arrow: r.arrow, target: rects[0] ?? null, shape: shapesNow[0]?.rect ?? null, fallback: r.fallback, overflow: r.overflow, rows: r.rows, goldRows: r.goldRows };
  setTutArrow(r.arrow ? r.arrow.side : r.fallback ? 'none, box at the bottom centre (no side fits)' : 'none');   // #473: a fallback shows in the debug overlay
  gate = { look: gateLook, box: r.rect, arrow: r.arrow ? [r.arrow.x - 3, r.arrow.y - 3, 18, 18] : null, kind: kindNow as 'do' | 'see' | 'story' };   // #475: where the step answers (its lit area and its box); the arrow's rectangle is for the tooltips to avoid
  tipAvoidSet(gate);
}
/** Dim means dead (#475; claude/loot-night-step-look.md section 3b). While a step is up its lit area (the targets' own shapes and
 *  their outlines) and its box answer; everything else is dead: no hover, no tooltip, no "can click" pointer, no click, right
 *  click, drag or wheel reaching what is underneath, and only the step's own keys. The one gate is `deadAtFrame`; the pointer's
 *  moves, clicks, wheel, keys, the pointer's state and the tooltips all ask it. The step's box answers its own clicks (the
 *  keycap, the nudge); a see step or a story page takes every click as its "go on". The target's own hover and tooltip work as
 *  without a step. Never a trap: a do step whose target is not on screen has nothing dead. */
let tutRectsNow: R4[] = [];
let gate: { look: StepLook | null; box: R4; arrow: R4 | null; kind: 'do' | 'see' | 'story' } | null = null, gateLook: StepLook | null = null;
const stepDoUp = () => { const c = tutCur(); return !!c && c.kind === 'do' && coachCanvas.style.display === 'block' && !S.g.paused; };
const stepUp = () => !!gate && !stepPreviewOn && coachCanvas.style.display === 'block' && !S.g.paused;
const inR = (r: R4 | null, x: number, y: number) => !!r && x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];
/** A frame pixel under the dim: not in the lit area, not on its outline, not on the step's box. */
function deadAtFrame(fx: number, fy: number): boolean {
  if (!stepUp()) return false;
  const x = Math.floor(fx), y = Math.floor(fy);
  if (x < 0 || y < 0 || x >= 640 || y >= 360) return false;
  const g = gate!;
  if (g.kind === 'do' && !g.look?.bounds) return false;   // its target is not on screen: nothing is dead
  if (inR(g.box, x, y)) return false;
  const k = y * 640 + x;
  return !(g.look && (g.look.lit[k] || g.look.outline[k]));
}
const deadAt = (ev: { clientX: number; clientY: number }) => { const [x, y] = frameXY(ev); return deadAtFrame(x, y); };
/** A press that landed on the lit area carries its moves and its release (a drag, the lean's held door), wherever they go. */
let heldThrough = false, ptrAt: { x: number; y: number } | null = null, deadMode = false;
/** Every hover state there is, cleared: nothing under the dim is hovered. */
function quietHover() {
  if (hover.key) hover.key = '';
  livePointer(null); setPanelPtr({ hover: null });
  if (herHover) { herHover = ''; herDirty = true; }
  deskPhoneHover = false; askHover = -1; q4Hover(null);
}
const setDeadMode = (d: boolean) => { if (d !== deadMode) { deadMode = d; document.documentElement.classList.toggle('dim-dead', d); } };   // the system cursor: plain over the dim
// the pointer's moves: over the dim they stop here, before any canvas's own handler (the pointer's own listener, on the same
// node, still runs: stopPropagation, not stopImmediatePropagation)
window.addEventListener('pointermove', ev => {
  ptrAt = { x: ev.clientX, y: ev.clientY };
  const dead = ev.isTrusted && !heldThrough && deadAt(ev);
  setDeadMode(dead);
  if (!dead) return;
  quietHover(); ev.stopPropagation();
}, { capture: true });
const swallowOffTarget = (ev: PointerEvent | MouseEvent) => {
  if (!ev.isTrusted || !stepUp() || (ev.target as HTMLElement).closest?.('#debug')) return;   // the tests' synthetic action buttons aren't a player's click
  const see = gate!.kind !== 'do';
  if (see && ev.type === 'pointerdown') return;   // a see step or a story page: its own handler below takes the press (a click anywhere goes on)
  if (!see && coachHits.length && smHitAt(coachHits, ...smXY(coachCanvas, ev as PointerEvent))) return;   // the keycap: its own handler
  if (!see && !deadAt(ev)) { if (ev.type === 'pointerdown') heldThrough = true; return; }
  ev.preventDefault(); ev.stopImmediatePropagation();
  if (ev.type === 'pointerdown') { tutWrong('click off target'); ptrRefused(true); coachAt = 0; }   // the keycap nudges, and the pointer says "not now" for 0.6 s
};
// never pointerup: a held button is always let go
for (const t of ['pointerdown', 'click', 'contextmenu', 'wheel'] as const) window.addEventListener(t, swallowOffTarget as EventListener, { capture: true, passive: false });
for (const t of ['pointerup', 'pointercancel'] as const) window.addEventListener(t, () => { heldThrough = false; }, { capture: true, passive: true });
/** The keys a do step answers to: its own (its keycap's), or none. `cover` is typing: every key. */
function stepKeys(): string[] | 'all' {
  const c = tutCur(); if (!c) return [];
  if (c.id === 'cover') return 'all';
  const also = c.def.allow ?? [], want = c.def.key; if (!want) return also;
  if (want !== '*') return [want, ...also];
  const m = /\[([^\]]+)\]/.exec(tutLines(c.id).join(' ')); return m ? [m[1], ...also] : also;
}
window.addEventListener('keydown', ev => {
  if (!stepDoUp() || ev.key === 'Escape' || (ev.target as HTMLElement).closest?.('#debug')) return;
  if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(ev.key) || ev.code === 'Backquote' || ev.key === 'F11') return;   // a modifier alone does nothing; the dev panel and fullscreen are not the game's keys
  const want = stepKeys(); if (want === 'all') return;
  const k = ev.key === ' ' ? 'Space' : ev.key.length === 1 ? ev.key.toUpperCase() : ev.key;
  if (want.some(w => w.toUpperCase() === k.toUpperCase())) return;
  ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) { tutWrong('key ' + k); coachAt = 0; }
}, true);
/** The tooltips' rectangles to step round (the step's box and arrow), frame px; and the holes in the dim for the cards the renderer
 *  drew under it (a tooltip draws above the dim). */
function tipAvoidSet(g: NonNullable<typeof gate>) { PK.tipAvoid([g.box, ...(g.arrow ? [g.arrow] : [])]); }
function tipHoles(): R4[] {
  const t = lastRpgTip; if (!t) return [];
  const [id, w, h] = t.area === 'ba' ? ['rpgArea', 334, 232] as const : ['spArea', 140, 232] as const;
  const p = PK.tipPlace(t, w, h), f = frameOf(id, w, h, [p.x, p.y, p.w + 3, p.h + 4]);   // the card and its shadow
  return f ? [f] : [];
}
// a control under the pointer: the cursor is a hand, so a click visibly lands (P4, #283)
let coachTipOn = false;
window.addEventListener('pointermove', ev => {
  const h = coachHits.length > 0 && coachCanvas.style.display === 'block' ? smHitAt(coachHits, ...smXY(coachCanvas, ev)) : null, hot = h?.act === 'tutGot';
  if (hot !== gotHot) { gotHot = hot; coachAt = 0; el('stage').style.cursor = hot ? 'pointer' : ''; }
  if (h?.tip) { const p = toStage(ev); hover.key = `text:${h.tip}`; hover.x = p.x; hover.y = p.y; hover.src = 'eb'; coachTipOn = true; }   // T6: a Lesson's X reads "Skip this tip (Esc)"
  else if (coachTipOn) { coachTipOn = false; hover.key = ''; }
});
// a Pointer goes when its target is hovered: it has done its job
window.addEventListener('pointermove', ev => {
  if (!tutRectNow || coachCanvas.style.display !== 'block') return;
  const [x, y] = smXY(coachCanvas, ev), [rx, ry, rw, rh] = tutRectNow;
  if (x >= rx && x < rx + rw && y >= ry && y < ry + rh) tutTargetHovered();
});

// ---------- Esc (T6, #285; claude/loot-night-esc-closes-first.md): one stack, one handler ----------
/** The windows over the game, in draw order (bottom first). Each: is it up, its Esc setting, and its end function, which
 *  is its X's (or its safe button's) own code path. Ambient things (Pointers, tooltips, the feed, the away chair) are
 *  not windows. Excel's own Esc (the macros pane, HR's mail) comes after the stack; then the pause. */
const nightNow = () => (S.g.screen === 'night' && !S.g.paused ? S.g.night : null);
const sidePanelUp = () => { const n = nightNow(); return !!n && n.monitor !== 'excel' && !n.switching && n.monitorOff <= 0; };
const HER_PILLS = new Set(['turnAnswer', 'herAsk', 'lapAns', 'lapSitAnswer', 'chatAnswer', 'quipAnswer', 'cuddle', 'takePlate', 'comingBabe']);
const escEnd = (act: string) => () => { sfx.click(); actions[act]?.(''); };
layerDefs([
  { id: 'her-question', esc: 'pass', what: "her question: the turn, a chat, a snack, a cuddle, bed, towel or wine, the lap (the player must answer)", up: () => !!nightNow() && ((herHits.some(h => HER_PILLS.has(h.act)) || askHits.some(h => HER_PILLS.has(h.act))) || askCanvas.style.display === 'block'), end: () => {} },
  { id: 'plan', esc: 'close', what: 'the apartment plan on the wall', up: () => !!nightNow() && planOpen && PK.ready(), end: () => { planOpen = false; sfx.click(); } },
  { id: 'service', esc: 'close', what: 'a town service: Forge, Merchant, Appraiser, Auction', up: () => { const n = nightNow(); return sidePanelUp() && !!n!.svc && n!.location === 'town'; }, end: escEnd('svcClose') },
  { id: 'item-details', esc: 'close', what: 'the item clicked in the bag', up: () => { const n = nightNow(); return sidePanelUp() && !!n!.selected && !n!.discardAsk && !n!.dropPopup && S.g.bag.some(e => e.id === n!.selected); }, end: escEnd('closeSel') },
  { id: 'read-card', esc: 'pass', what: "a read panel in Age of Judgment: a still's card or the Gaoler's Thrown out card, waiting for a click (#300)", up: () => !!nightNow() && (stillWaits() || thrownWaits()), end: () => {} },
  { id: 'bag-full', esc: 'pass', what: 'Bag full: new drop (both answers lose something)', up: () => sidePanelUp() && !!nightNow()!.dropPopup, end: () => {} },
  { id: 'discard', esc: 'safe', what: 'the discard card: Esc is Keep', up: () => sidePanelUp() && !nightNow()!.dropPopup && !!nightNow()!.discardAsk, end: () => discardKeep() },
  { id: 'bed-picture', esc: 'close', what: "come to bed's big picture (#603): Esc puts it away, the visit goes on", up: () => !!nightNow() && bedPicUp(), end: () => bedPicClose() },
  ...(handsUi ? [{ id: 'hands', esc: 'close' as const, what: 'a scene of his hands (#634 to #636): Esc goes back to the raid', up: () => !!nightNow() && !!handsUi!.now(), end: () => handsUi!.esc() }] : []),
  { id: 'towel', esc: 'close', what: 'the towel (#629): Esc gives it to her; once she has it, back to the raid', up: () => !!nightNow() && towelOn(), end: () => towelEsc() },
  { id: 'rub', esc: 'close', what: 'the foot massage (#621): Esc goes back to the raid, nothing lost', up: () => !!nightNow() && rubOn(), end: () => rubLeave() },
  { id: 'desk-tease', esc: 'close', what: 'her at his desk (#602): Esc breaks it off, nothing lost', up: () => !!nightNow() && teaseOn(), end: () => teaseBreak() },
  { id: 'drop-beat', esc: 'close', what: 'the Eclipse\'s event picture: Esc, as its one click', up: () => !!nightNow() && beatPicture(), end: () => beatClick() },
  { id: 'reliquary', esc: 'close', what: 'the Reliquary\'s window over the town: it waits', up: () => !!nightNow()?.relicOpen && relicWaits(), end: () => relicClose() },
  { id: 'flee', esc: 'close', what: 'the Flee window: Esc is STAY', up: () => !!nightNow()?.flee, end: () => { fleeStay(); } },
  { id: 'run-picks', esc: 'close', what: 'the run picks\' three cards: Esc closes them, the pick still waits', up: () => !!nightNow() && picksHold(), end: escEnd('rpClose') },
  { id: 'curio', esc: 'close', what: 'the curio card in the corridor: Esc walks past', up: () => { const n = nightNow(); return sidePanelUp() && !!n && n.phase === 'curio' && n.curio?.stage === 'ask'; }, end: escEnd('curioLeave') },
  { id: 'preMenu', esc: 'close', what: "the pre-emptive menu (door or phone)", up: () => !!nightNow()?.preMenu && !nightNow()!.pre, end: escEnd('preMenu') },
  { id: 'phone', esc: 'close', what: 'the phone in hand (any screen): Esc puts it down, as its X', up: () => phWas && !launchHolds() && !S.g.paused, end: () => { const a = el('phClose').dataset.act; sfx.click(); if (a) actions[a]?.(''); } },
  { id: 'energy-break', esc: 'close', what: 'the Goblin Fuel scene (drawer, can, toss)', up: () => nightNow()?.game?.kind === 'monster', end: escEnd('cancelMonster') },
  { id: 'cuddle-break', esc: 'close', what: 'the cuddle break', up: () => nightNow()?.game?.kind === 'cuddle', end: escEnd('cuddleQuit') },
  { id: 'inspect', esc: 'safe', what: 'the Goblin Fuel inspect window: Esc is Later', up: () => inspectOpen && !S.g.paused, end: escEnd('inspectClose') },
  // O2 (#458): a do step has no close: Esc falls through to the pause menu, opened over it
  { id: 'thought', esc: 'safe', what: 'a see step or a story page (O2): Esc ends it, as its last click would', up: () => tutHolds() && !S.g.paused, end: () => { sfx.click(); tutGot(true); } },
  // a passing thought (T7) is ambient, as a Pointer: Esc passes it by
  { id: 'lets-go', esc: 'safe', what: "the boys' chat: Let's go", up: () => S.g.screen === 'night' && S.g.howto && !S.g.paused, end: () => { if (S.g.voice) voiceOk(); else actions.howtoClose(''); } },
  { id: 'desk98', esc: 'close', what: "the first Monday's desktop: a joke's window (#619)", up: () => !!nightNow() && !!launchDesk()?.open, end: () => { actions.desk98('close'); } },
  { id: 'photo', esc: 'close', what: 'her photo window, or a screenshot of the boys (over their chat at 20:00 too, E6)', up: () => !!nightNow()?.photo, end: () => closePhoto() },
  { id: 'note', esc: 'close', what: 'her sticky note, open as a card (J4)', up: () => !!nightNow() && noteOpen(), end: () => { noteClose(); sfx.click(); } },
]);
/** Esc on the night: her screen first (as built), the pause's own levels, then the stack, Excel's own Esc, the pause. */
function escKey(n: NonNullable<typeof S.g.night>) {
  const g = S.g, now = performance.now();
  if (caughtT(now) >= 0 && !S.g.paused) { caughtEnd(now); return; }          // her screen takes the key (V7)
  if (g.paused) { if (recordOpen) recordOpen = false; else g.paused = false; return; }   // inside the pause: back a level, then resume
  const r = escPress(now);
  if (r.did === 'end') { plog('esc', { w: r.id }); return; }               // one press, one thing: it closed something, it never also pauses
  if (n.monitor === 'excel' && !n.switching && !n.game && (n.q4.focus || q4PromoOn())) { q4Key('Escape', false, false); return; }   // Q4: Esc leaves the macros (or closes HR's mail)
  g.paused = true;
}
(window as unknown as Record<string, unknown>).__lnEsc = { stack: () => layerStack(performance.now()), table: layerTable, log: escLog, sync: () => layersSync(performance.now()), set: { plan: (v: boolean) => { planOpen = v; }, inspect: (v: boolean) => { inspectOpen = v; }, record: (v: boolean) => { recordOpen = v; } }, recordOpen: () => recordOpen };   // for the tests

/** Let's go's pill in frame pixels, while it asks for you (letsGoHint 2); else null. */
function letsGoRect(): [number, number, number, number] | null {
  const h = phHits.filter(x => x.act === 'voiceOk').sort((a, b) => a.y - b.y)[0];
  if (!h) return null;
  const pr = phCanvas.getBoundingClientRect(), cr = coachCanvas.getBoundingClientRect();
  if (!pr.width || !cr.width) return null;
  const fx = (v: number) => ((pr.left + (v / phCanvas.width) * pr.width - cr.left) / cr.width) * 640;
  const fy = (v: number) => ((pr.top + (v / phCanvas.height) * pr.height - cr.top) / cr.height) * 360;
  const x0 = Math.round(fx(h.x)), y0 = Math.round(fy(h.y)), x1 = Math.round(fx(h.x + h.w)), y1 = Math.round(fy(h.y + h.h));
  return [x0, y0, x1 - x0, y1 - y0];
}
window.addEventListener('pointerdown', ev => {
  if (!coachHits.length || coachCanvas.style.display !== 'block') return;
  const [x, y] = smXY(coachCanvas, ev), h = smHitAt(coachHits, x, y);
  if (!h) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  if (!h.act) { tutDead('hit ' + (h.arg || 'frame')); coachAt = 0; return; }
  if (h.act === 'tutBody') { if (tutBody()) sfx.click(); coachAt = 0; return; }   // #387: the guard's click does nothing, and makes no sound
  if (h.act === 'tutWrong') { tutWrong(h.arg || 'body'); coachAt = 0; return; }   // no click sound: the nudge has its own tick
  if (h.act === 'stepKey') { tutKeycapPressed(); sfx.click(); pressKey(h.arg); coachAt = 0; return; }   // O2: the keycap does what its key does
  sfx.click(); actions[h.act]?.(h.arg ?? ''); coachAt = 0;
}, true);
setTutNudgeSound(() => sfx.tick());
// the tutorial lives in the browser game only: under automation (the Playwright bots) it stays off unless a test asks
// for it (window.__lnTutorials); the headless sims never turn it on (#194: bots and sims run with tutorials off)
setTutLive(!navigator.webdriver || !!(window as unknown as { __lnTutorials?: boolean }).__lnTutorials);
setTutChime(() => pcSound.tutorial());
setTutBlock((id, d) => inspectOpen || planOpen || !!S.g.night?.pre?.away || (!!S.g.night?.photo && id !== 'selfie') || (d.form === 'thought' && phWas && id !== 'selfie'));   // O5: `selfie` is his thought over her open photo   // T7: a thought never covers the phone in hand
setTutHand(() => !!inv?.moved);   // P1 (#525): an item lifted in his hand (a bag drag in progress): `gear` does not open over it
// A1 (0.247.0): what only the page knows owns the screen (her caught picture, the cuddle's last look), and whether a
// callout's target is on screen when its turn comes (else it is skipped, not banked)
setWaitSound(kind => { if (kind === 'her') play('dlg_blip', { bus: 'loud' }); else sfx.uiSelect(); });   // A2 (0.248.0): her soft blip for her windows, the RPG's select tick for its own
setTutScene(() => (caughtT(performance.now()) >= 0 ? 'caught' : afterCaught(performance.now()) ? 'the eye or the dark' : cudOutro && performance.now() < cudOutro.until ? 'the cuddle ending' : null));
setTutTargetOn((id, arg) => tutTargetOn(id, arg));
/** Is a callout's target on screen now (A1)? Measured through the coach canvas, which has no size while hidden: shown for the measure, unseen. */
function tutTargetOn(id: string, arg: string): boolean {
  const d = TUT[id]; if (!d?.target) return true;
  const hidden = coachCanvas.style.display !== 'block', vis = coachCanvas.style.visibility;
  if (hidden) { coachCanvas.style.visibility = 'hidden'; coachCanvas.style.display = 'block'; }
  try { return !!tutRect(d.target, arg); } finally { if (hidden) { coachCanvas.style.display = 'none'; coachCanvas.style.visibility = vis; } }
}

// Tooltips (V11, #76; grid doc 7k): the look of where the pointer is. The desk's glass on the desk, Windows 98's yellow
// on the PC's taskbar, her paper on her panel and her windows, the RPG's leather card in the game screen (drawn by the
// battle area or the panel). Items keep their DOM card (the side panel's item details).
const tipCanvas = el('tipArea') as HTMLCanvasElement, tipCtx = tipCanvas.getContext('2d')!;
const PC_TIPS = new Set(['tab:rpg', 'tab:excel', 'sleep', 'witching', 'clock', 'music', 'wallet']);   // the PC's yellow Win98 tips (the tray's speaker, #167)
type TipModel = { style: 'desk' | 'pc' | 'her'; title?: string; key?: string; lines: [string, string][]; note?: string };
/** The DOM tooltip's HTML as card lines: the name, plain lines, and its coloured notes as + (green), - (red) or a note. */
function htmlLines(html: string): [string, string][] {
  const box = document.createElement('div'); box.innerHTML = html;
  const root = box.querySelector('.tooltip') ?? box, out: [string, string][] = [];
  for (const e of Array.from(root.children) as HTMLElement[]) {
    const t = (e.textContent ?? '').replace(/\s+/g, ' ').trim(); if (!t) continue;
    const col = e.style.color;
    if (e.classList.contains('tt-name')) out.push(['h', t]);
    else if (e.classList.contains('tt-class')) out.push(['c', t]);   // the hero's class, drawn in its class colour
    else if (col === 'rgb(255, 138, 128)') out.push(['-', t]);
    else if (col === 'rgb(159, 224, 138)') out.push(['+', t]);
    else if (e.classList.contains('tt-sub') || e.classList.contains('tt-hint')) out.push(['n', t]);
    else out.push(['b', t]);
  }
  return out;
}
const titled = (s: string): TipModel => {
  const p = tipParts(s); if (p.title) return { style: 'her', title: p.title, lines: p.lines.map(l => ['', l] as [string, string]) };
  const m = /^([^:.]{2,24}): (.+)$/.exec(s); return m ? { style: 'her', title: m[1], lines: [['', m[2][0].toUpperCase() + m[2].slice(1)]] } : { style: 'her', lines: [['', s]] };
};
/** A tooltip string (ui/tipText.ts) in the desk's glass or Windows' yellow: its title, then its lines. */
const tipModel = (style: 'desk' | 'pc', s: string): TipModel => { const p = tipParts(s); return { style, title: p.title, lines: p.lines.map(l => ['', l] as [string, string]) }; };
function realTip(): TipModel | null {
  const k = hover.key, n = S.g.night;
  if (!k || !n) return null;
  if (hover.src === 'desk' && k.startsWith('desk:')) {
    const id = k.slice(5);
    if (PC_TIPS.has(id)) return tipModel('pc', deskTip(id));
    if (id === 'drink' && S.g.monsters > 0) {
      const pct = (v: number) => Math.round(Math.abs(v) * 100);
      return { style: 'desk', title: 'Goblin Fuel', key: 'Drink (G)', lines: [...fuelLines(), ['', `Empty cans stay on the desk. If she comes in, G hides them. You have ${S.g.monsters}.`]], note: `${S.g.monsters} of ${Math.max(T.MONSTER_DRAWER, S.g.monsters)} in the drawer.` };
    }
    return tipModel('desk', deskTip(id));
  }
  if (hover.src === 'eb' && k.startsWith('text:')) return tipModel('desk', k.slice(5));
  if ((hover.src === 'her' || hover.src === 'cud') && k.startsWith('text:')) return titled(k.slice(5));
  if (hover.src === 'her' && k.startsWith('pre:')) { const L = htmlLines(tooltipHtml()), h = L.find(l => l[0] === 'h'); return { style: 'her', title: h?.[1], lines: L.filter(l => l[0] !== 'h').map(([, t]) => ['', t] as [string, string]) }; }
  return null;
}
let lastRpgTip: RpgTip | null = null;   // for the tests (#206)
/** A tooltip string as the RPG card's lines: the title as its head, the rest plain. */
function cardLines(s: string): [string, string][] { const p = tipParts(s); return [...(p.title ? [['h', p.title] as [string, string]] : []), ...p.lines.map((l, k) => (/^[+-] /.test(l) ? [l[0], l.slice(2)] : [k < p.lines.length - 1 ? 'p' : 'b', l]) as [string, string])]; }   // "+ " and "- ": the map card's moss and crimson bullets (#451)
/** #475: the step's box and arrow in an area's own px (a card tooltip steps round them). */
function tipAvoidIn(area: 'ba' | 'sp'): R4[] | undefined {
  if (!gate || !stepUp()) return undefined;
  const o = area === 'ba' ? frameOf('rpgArea', 334, 232, [0, 0, 0, 0]) : frameOf('spArea', 140, 232, [0, 0, 0, 0]);
  return o ? [gate.box, ...(gate.arrow ? [gate.arrow] : [])].map(r => [r[0] - o[0], r[1] - o[1], r[2], r[3]] as R4) : undefined;
}
function rpgTipNow(): RpgTip | null {
  const t = rpgTipRaw(); if (t) t.avoid = tipAvoidIn(t.area); return t;
}
function rpgTipRaw(): RpgTip | null {
  const k = hover.key;
  if (k && hover.src === 'rpg' && /^(bag|gear):/.test(k)) {   // an item (#206): the RPG's card, not the old DOM box
    const L = itemTipLines(k); return L ? { area: hover.area as 'ba' | 'sp', x: hover.ax, y: hover.ay, w: 132, lines: L } : null; }
  if (!k || hover.src !== 'rpg' || !/^(text|skill|hero):|^(autosalvage|trash)$/.test(k)) return null;
  const text = k.startsWith('text:') ? k.slice(5) : k === 'autosalvage' ? autoSalvageTip() : k === 'trash' ? TRASH_TIP : '';
  const heroI = k.startsWith('hero:') ? S.g.heroes[Number(k.slice(5))] : undefined;   // a party card (#318): name, class, role, his two bonuses
  const lines: [string, string][] = text ? cardLines(text) : heroI ? [['h', heroI.name], ['c', HERO_CLASS[heroI.id]], ['b', heroRole(heroI.id).role], ...zoneLines(heroI)] : htmlLines(tooltipHtml());
  const dock = hover.area === 'ba' && k.startsWith('skill:') ? 'band' as const : undefined;   // #259: a skill's tip stays off the fight
  return lines.length ? { area: hover.area as 'ba' | 'sp', x: hover.ax, y: hover.ay, w: hover.area === 'sp' ? 132 : 150, dock, lines } : null;
}
function drawTips() {
  const dead = !!ptrAt && !heldThrough && deadAt({ clientX: ptrAt.x, clientY: ptrAt.y });   // #475: the pointer rests on the dim (a step opened under it): nothing is hovered
  if (dead) quietHover();
  setDeadMode(dead);
  const g = S.g, quiet = !g.night || inv?.moved || g.screen !== 'night' || g.paused || g.howto || dead;
  const real = quiet || !PK.ready() ? null : realTip(), rpg = quiet || !PK.ready() ? null : rpgTipNow();
  setRpgTip(rpg); lastRpgTip = rpg;
  tipCanvas.style.display = real ? 'block' : 'none';
  if (real) { tipCtx.clearRect(0, 0, 640, 360); tipCtx.drawImage(PK.tip(real, Math.round(hover.x / 2), Math.round(hover.y / 2)), 0, 0); }
  setHtml('tooltipLayer', quiet || real || (rpg && rpgTipShown()) ? '' : tooltipHtml());
  if (gate && stepUp()) fitDomTip();
}
/** #475: the DOM tooltip (path cards, the town, the tree) steps round the step's box and arrow, as the canvas ones do. */
function fitDomTip() {
  const t = document.querySelector('#tooltipLayer .tooltip') as HTMLElement | null; if (!t || !gate) return;
  const w = t.offsetWidth, h = t.offsetHeight, av = [gate.box, ...(gate.arrow ? [gate.arrow] : [])];
  const hit = (l: number, tp: number) => av.some(([ax, ay, aw, ah]) => l / 2 < ax + aw + 1 && ax - 1 < (l + w) / 2 && tp / 2 < ay + ah + 1 && ay - 1 < (tp + h) / 2);   // stage px are twice the grid's
  const l0 = parseFloat(t.style.left), t0 = t.style.top ? parseFloat(t.style.top) : NaN;
  if (Number.isNaN(l0) || Number.isNaN(t0) || !hit(l0, t0)) return;
  const cl = (l: number, tp: number): [number, number] => [Math.max(8, Math.min(1280 - w - 8, l)), Math.max(8, Math.min(720 - h - 8, tp))];
  for (const [l, tp] of [cl(l0, hover.y + 20), cl(hover.x - w - 16, t0), cl(hover.x - w - 16, hover.y + 20), cl(l0, hover.y - h - 12)]) if (!hit(l, tp)) { t.style.left = l + 'px'; t.style.top = tp + 'px'; t.style.bottom = ''; return; }
}

// #235: Paweł's two calls on a dead hero (the tombstone look, the cry through Excel), switched for the review stills and tests
(window as unknown as Record<string, unknown>).__lnDown = { look: DOWN_LOOK, set: (o: { tomb?: boolean; excel?: boolean }) => Object.assign(DOWN_LOOK, o), blinkOnceAge, fell: (i: number) => { const h = S.g.heroes[i]; h.hp = 0; h.downed = true; heroFell(h); }, palettes: () => PK.palettes() };
// The text check (#247): in dev (or with localStorage "lootnight.textcheck" = "1", for the tests on the build), a character a
// face lacks (a hollow box is drawn) or a display size that was not baked warns in the console, once each.
const textCheckOn = (() => { try { return import.meta.env.DEV || localStorage.getItem('lootnight.textcheck') === '1'; } catch { return import.meta.env.DEV; } })();
PK.textDev(textCheckOn);
(window as unknown as Record<string, unknown>).__lnText = { layout: (s: string, f: string, ls = 0) => PK.layout(s, f, ls), missing: () => PK.missingGlyphs() };   // for the tests (#247)
(window as unknown as Record<string, unknown>).__lnHover = () => ({ key: hover.key, src: hover.src, tipHtml: (document.getElementById('tooltipLayer')?.innerHTML ?? '').length, real: !!realTip(), rpg: !!lastRpgTip, live: livePointerAt(), panel: panelHoverNow(), her: herHover, desk: deskPhoneHover, ask: askHover, box: gate?.box ?? null, arrow: gate?.arrow ?? null, holes: tipHoles(), up: stepUp() });   // for the tests (#475): every hover state there is, and the step's box and the card's holes
(window as unknown as Record<string, unknown>).__lnTips = { hits: () => ({ live: liveHitsNow(), panel: panelHitsNow(), desk: deskHits }), now: () => ({ real: realTip(), rpg: lastRpgTip, key: hover.key }) };   // for the tests (#222): where the tooltips are, and the one showing
(window as unknown as Record<string, unknown>).__lnPhone = () => { const r = phCanvas.getBoundingClientRect(); return phHits.map(h => ({ act: h.act, arg: h.arg, x: r.left + (h.x + h.w / 2) * r.width / phCanvas.width, y: r.top + (h.y + h.h / 2) * r.height / phCanvas.height })); };   // for the tests
(window as unknown as Record<string, unknown>).__lnCoach = () => coachHits;   // for the tests: the close box, then the callout
(window as unknown as Record<string, unknown>).__lnLayers = presentLayers;
(window as unknown as Record<string, unknown>).__lnTitleFs = () => (PK.ready() ? PK.titleFs() : null);
(window as unknown as Record<string, unknown>).__lnTown = (id: string) => (PK.ready() ? PK.townPoint(id) : null);   // a point on a building's own pixels (#230)
// The equip payoff (#303): the browser's hook on every equip (the sims never set it). The save's first upgrade adds its "+N".
setEquipFx((hero, from, to) => {
  const first = to > from && !S.g.tipsSeen.includes('fx:firstUp');
  if (first) S.g.tipsSeen.push('fx:firstUp');
  equipFxNote(hero, from, to, first);
});
(window as unknown as Record<string, unknown>).__lnEquipFx = { list: equipFxs, clock: (t: number | null) => setEquipFxClock(t == null ? null : () => t) };   // tests: hold its clock at t s
(window as unknown as Record<string, unknown>).__lnStillStep = (t: number) => { const n = S.g.night; let guard = 0; while (n?.still && n.still.t < t - 1e-9 && guard++ < 2000) step(Math.min(1 / 60, t - n.still.t)); return n?.still ? n.still.t : null; };   // a still at a moment, its card's wait counting (#300, review GIFs)
(window as unknown as Record<string, unknown>).__lnFallenSeek = (t: number) => { const n = S.g.night; let guard = 0; while (n?.fallen && n.fallen.t < t - 1e-9 && guard++ < 2000) step(Math.min(1 / 60, t - n.fallen.t)); return n?.fallen ? n.fallen.t : null; };   // the death screen at a moment (#234, tests)
(window as unknown as Record<string, unknown>).__lnCrowd = () => (PK.ready() ? PK.crowdInfo() : null);   // the crowd and its chat (#231)
(window as unknown as Record<string, unknown>).__lnCrowdRun = (seed: number, secs: number, every: number, levels?: Record<string, number>) => (PK.ready() ? PK.crowdRun(seed, secs, every, levels) : null);   // a fresh crowd run (#233)
(window as unknown as Record<string, unknown>).__lnTownMaps = (x: number, y: number, w: number, h: number) => (PK.ready() ? PK.townMaps(x, y, w, h) : null);   // the town's tag and depth maps (#231)
(window as unknown as Record<string, unknown>).__lnCrowdShow = (v: string | null) => PK.crowdShow(v);   // review stills: only the traders and guards (#236)
(window as unknown as Record<string, unknown>).__lnCrowdQuarters = (split: number) => PK.crowdQuarters(split);   // the crowd test's spread (#236)
(window as unknown as Record<string, unknown>).__lnBenchTown = (n: number) => (PK.ready() ? PK.benchTown(n) : null);   // the town's frame cost (#231)
(window as unknown as Record<string, unknown>).__lnPresent = present;   // for the tests: its cost (#229)   // for the tests (#229): where each visible canvas went, grid px
(window as unknown as Record<string, unknown>).__lnScale = () => ({ ...presentScale(), ms: presentMs(), fits: fits.n, mqFits: fits.mq, frameFits: fits.frame, frameXY: (x: number, y: number) => frameXY({ clientX: x, clientY: y }), backing: () => (document.getElementById('pixels') as HTMLCanvasElement).toDataURL() });
(window as unknown as Record<string, unknown>).__lnShakeDx = shakeDx;
/** O1 (#457): a step drawn over the live frame for the stills (nothing wires it yet): its targets by the callouts' keys. */
(window as unknown as Record<string, unknown>).__lnStep = {
  show: (o: Parameters<typeof PK.step>[0] & { targets?: [string, string][]; tag?: string }) => {
    stepPreviewOn = true; coachCanvas.style.display = 'block';   // shown before it is measured (hidden, it has no size)
    const keys = o.targets ?? [], rects = o.rects ?? keys.map(([k, a]) => tutRect(k, a));
    const shapes = o.rects ? o.rects.map(r => r && { rect: r, clip: layerClip(r) }) : keys.map(([k, a], i) => tutShape(k, a, rects[i]));
    const r = PK.step({ ...o, ...stepLookArgs(shapes, o.tag ?? keys.map(k => k.join(':')).join('+')) }, performance.now() / 1000);
    stepPreviewOn = true; coachCanvas.style.display = 'block'; coachCtx.clearRect(0, 0, 640, 360); coachCtx.drawImage(r.canvas, 0, 0);
    return { rect: r.rect, arrow: r.arrow, rows: r.rows, goldRows: r.goldRows, fallback: r.fallback, overflow: r.overflow, rects, shapeBounds: shapes.map(q => q?.rect ?? null) };
  },
  hide: () => { stepPreviewOn = false; coachCanvas.style.display = 'none'; },
  shadeMap: (name: 'her' | 'moon' | 'desk') => PK.stepShadeMap(name, T.STEP_SHADE),   // #473: a palette's slots and their shades (the contact sheet, the palette test)
};
(window as unknown as Record<string, unknown>).__lnThought = { draw: (o: Parameters<typeof PK.thought>[0]) => PK.thought(o, performance.now() / 1000).canvas.toDataURL(), rows: (p: string) => PK.thoughtRows(p) };   // T7 stills and the fit check, before the box is wired
(window as unknown as Record<string, unknown>).__lnLapLight = { log: lapLightLog, now: lapLightNow };   // the lap's light (0.256.0), for the tests   // for the tests: the shake's hops (#114)
(window as unknown as Record<string, unknown>).__lnCaught = () => ({ t: caughtT(performance.now()), ...caughtShot() });   // for the tests
el('screen').addEventListener('pointerdown', () => { if (S.g.night?.unplugged && cablesHidden) { cablesHidden = false; sfx.click(); } });
// ---------- The desk (V3, #68; grid doc §7): the renderer's right screen behind the monitor's live canvases ----------
const rsCanvas = el('rsArea') as HTMLCanvasElement, rsCtx = rsCanvas.getContext('2d')!;
const rsSrc = document.createElement('canvas'); rsSrc.width = 474; rsSrc.height = 232;
const dogOvCtx = (el('dogOv') as HTMLCanvasElement).getContext('2d')!;
let deskShake = 0;
let deskHits: { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string }[] = [], deskLast = 0, deskPhoneHover = false, deskBuilt = false;
function drawDesk() {
  const n = S.g.night, on = !!n && PK.ready();
  rsCanvas.style.display = on ? 'block' : 'none';
  if (!on) { deskHits = []; deskBuilt = false; return; }
  const now = performance.now();
  // 15 fps, in two halves on the frames the battle area and the panel skip (they draw at 30): building the desk and
  // lighting it cost a few ms each, so neither shares a frame with them; after 200 ms a half runs anyway
  const free = now - liveDrewAt() >= 8;
  if (deskBuilt) {
    if (!free && now - deskLast < 200) return;
    deskBuilt = false;
    const r = PK.desk(rsSrc, null, now / 1000, 2);
    if (r) {
      rsCtx.drawImage(r.canvas, 0, 0); deskHitsSet(r.hits);
      if (feedAt) rsCtx.drawImage(feedCanvas, feedAt[0], feedAt[1]);   // the feed in the right screen too, for what dims it (the breaks, the cards)
      dogOvCtx.clearRect(0, 0, 492, 360); if (r.overlay) dogOvCtx.drawImage(r.overlay, 0, 0);   // the dog's hearts, marks and sounds, over the monitor
      deskShake = r.shake;
    }
    return;
  }
  if (now - deskLast < 66 || (!free && now - deskLast < 200)) return;
  deskLast = now;
  // what the monitor shows, for the desk's light: the renderer's battle area and panel, or the monitor (Excel, off)
  const sc = rsSrc.getContext('2d')!; sc.imageSmoothingEnabled = false;
  if (liveShown()) { sc.drawImage(el('rpgArea') as HTMLCanvasElement, 0, 0); sc.drawImage(el('spArea') as HTMLCanvasElement, 334, 0); }
  else sc.drawImage(monCanvas, 0, 0, monCanvas.width, monCanvas.height, 0, 0, 474, 232);
  PK.desk(rsSrc, deskView(deskPhoneHover), now / 1000, 1);
  deskBuilt = true;
}
// The game chat (#138): its own layer over the desk (above the desk, the dog's overlay and everything on it, under
// the full-screen overlays), drawn at 30 fps; it scrolls back by drag and wheel (#140).
const feedCanvas = el('feedArea') as HTMLCanvasElement, feedCtx = feedCanvas.getContext('2d')!, feedScroll = new Scroller();
let feedAt: number[] | null = null, feedKey = '', feedLast = 0, feedChip: number[] | null = null;
function drawFeed() {
  const n = S.g.night, on = !!n && PK.ready() && S.g.screen === 'night' && !feedHidden();   // the first launch has no game chat (#273)
  feedCanvas.style.display = on ? 'block' : 'none';
  if (!on) { feedAt = null; feedScroll.reset(); return; }
  const now = performance.now();
  if (now - feedLast < 33 && !feedScroll.drag) return;
  feedLast = now;
  const fv = feedView(), key = `${n!.log.length}|${n!.log.at(-1)?.text}|${fv.rows.length}|${fv.you}|${feedScroll.off}|${!!feedScroll.drag}`;
  if (key === feedKey) return;
  feedKey = key;
  const r = PK.feed(fv.rows, fv.you, feedScroll.off, !!feedScroll.drag);
  feedScroll.meta(r);
  if (r.off !== feedScroll.off && !feedScroll.drag) { feedKey = ''; }   // settled on an edge: drawn there next frame
  const [x, y, w, h] = r.rect;
  if (!feedAt || feedAt.join() !== r.rect.join()) {
    feedCanvas.width = w; feedCanvas.height = h;
    Object.assign(feedCanvas.style, { left: `${x * 2}px`, top: `${y * 2}px`, width: `${w * 2}px`, height: `${h * 2}px` });
  }
  feedAt = r.rect; feedChip = r.chip;
  feedCtx.clearRect(0, 0, w, h); feedCtx.drawImage(r.canvas, 0, 0);
}
const feedY = (ev: PointerEvent | WheelEvent) => canvasXY(feedCanvas, ev);
feedCanvas.addEventListener('pointerdown', ev => {
  if (!S.g.night || S.g.paused || ev.button !== 0) return;
  ev.preventDefault(); ev.stopPropagation();
  const [x, y] = feedY(ev), c = feedChip;
  if (c && x >= c[0] && x < c[0] + c[2] && y >= c[1] && y < c[1] + c[3]) { feedScroll.reset(); feedKey = ''; sfx.click(); return; }   // back to the newest
  feedScroll.start(y); feedCanvas.setPointerCapture(ev.pointerId); feedCanvas.style.cursor = 'grabbing';
});
feedCanvas.addEventListener('pointermove', ev => { if (feedScroll.drag) { feedScroll.move(feedY(ev)[1]); feedKey = ''; } else { const [x, y] = feedY(ev), c = feedChip; feedCanvas.style.cursor = c && x >= c[0] && x < c[0] + c[2] && y >= c[1] && y < c[1] + c[3] ? 'pointer' : 'grab'; } });
const feedUp = () => { if (!feedScroll.drag) return; feedScroll.end(); feedKey = ''; feedCanvas.style.cursor = 'grab'; };
feedCanvas.addEventListener('pointerup', feedUp); feedCanvas.addEventListener('pointercancel', feedUp);
feedCanvas.addEventListener('wheel', ev => { if (!S.g.night || S.g.night.lean) return; ev.preventDefault(); ev.stopPropagation(); feedScroll.wheel(ev.deltaY < 0 ? 1 : -1); feedKey = ''; }, { passive: false });
function deskHitsSet(hits: typeof deskHits) {
  deskHits = hits; (window as unknown as { __lootnight: { deskHits?: unknown } }).__lootnight.deskHits = deskHits;   // where things sit on the desk, for the tests
  const ph = deskHits.find(h => h.act === 'phone'), px = el('deskPhone');   // a DOM stand-in for the coach mark
  if (ph) {   // the part of it on screen: it lies half off the desk's left edge
    const x0 = Math.max(0, ph.x), y0 = Math.max(0, ph.y);
    Object.assign(px.style, { left: `${x0 * 2}px`, top: `${y0 * 2}px`, width: `${(ph.x + ph.w - x0) * 2}px`, height: `${(Math.min(ph.y + ph.h, 360) - y0) * 2}px` });
  }
}
const rsXY = (ev: PointerEvent) => canvasXY(rsCanvas, ev);
function deskHitAt(ev: PointerEvent) { const [x, y] = rsXY(ev); for (let i = deskHits.length - 1; i >= 0; i--) { const h = deskHits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h; } return null; }
rsCanvas.addEventListener('pointerdown', ev => {
  if (!S.g.night || S.g.paused || ev.button !== 0) return;
  const h = deskHitAt(ev);
  if (!h || !h.act || h.act === 'phone') return;   // the phone: the swipe handler above
  ev.preventDefault();
  actions[h.act]?.(h.arg);
});
let strokeAt: { x: number; t: number } | null = null;
rsCanvas.addEventListener('pointermove', ev => {
  const h = deskHitAt(ev), p = toStage(ev);
  if (h?.act === 'dogHead') {   // V6 (#71): stroke his head; grid px across it, his favourite spot counts more (systems/pets.ts)
    const [x, y] = rsXY(ev), [hx, hy] = h.arg.split(',').map(Number), now = performance.now(), sp = DOG_SPOTS[N().dog.sweet] ?? DOG_SPOTS[0];
    rsCanvas.style.cursor = PK.ebCursor('hand'); hover.key = '';
    if (strokeAt && !S.g.paused) {
      const dx = Math.abs(x - strokeAt.x), dt = Math.max(1, now - strokeAt.t) / 1000, sweet = Math.hypot(x - hx - sp[0], y - hy - sp[1]) < 13;
      if (dx > 0.3) { petStroke(dx, dx / dt, sweet); dogStroked(sweet, x); }
    }
    strokeAt = { x, t: now };
    return;
  }
  strokeAt = null;
  rsCanvas.style.cursor = h?.act ? (h.act === 'phone' ? 'grab' : 'pointer') : 'default';
  deskPhoneHover = h?.act === 'phone';
  hover.key = h?.tip && deskTip(h.tip) ? `desk:${h.tip}` : ''; hover.x = p.x; hover.y = p.y; hover.src = 'desk';   // the tooltip's look follows the key (V11)
});
rsCanvas.addEventListener('pointerleave', () => { deskPhoneHover = false; strokeAt = null; });

// ---------- The phone in your hand (V8, #73; grid doc 7f): the renderer's phone over the battle area and the desk ----------
const phCanvas = el('phHand') as HTMLCanvasElement, phCtx = phCanvas.getContext('2d')!;
let phHits: { x: number; y: number; w: number; h: number; act: string; arg: string }[] = [], phLast = 0, phWas = false;
let phNope: { x: number; y: number; w: number; h: number }[] = [];   // P1: the Shop's grey prices (too dear now)
const PH_RISE_MS = 320;
let phCloseArt = false, phFirstWas = false;
function drawPhone() {
  const n = S.g.night, on = !!n && phoneShown() && PK.ready() && !S.g.paused;
  if (!phCloseArt && PK.ready()) {   // the close box in pixels (#104): the renderer's, drawn into the frame (#229) like a canvas
    phCloseArt = true; const b = el('phClose'), box = [PK.closeBox(false), PK.closeBox(true)];
    pxPicture(b, () => box[b.matches(':hover') ? 1 : 0]);
  }
  if (on !== phWas) { phWas = on; phCanvas.style.display = on ? 'block' : 'none'; el('phClose').style.display = on ? 'block' : 'none'; if (!on) phHits = []; }
  if (!on) return;
  // the first boot (#152, Paweł; #273 moved it): the phone in your hand sits on the right of the desk, off her panel
  // (her panel is only the shut door until the turn) and off the launch's middle, so the whole launch shows on the
  // monitor; after Let's go it goes, and every later time it comes up in its usual spot (the desk shows no phone either
  // way: it is in your hand)
  const first = S.g.voice?.launch === 'full';
  if (first !== phFirstWas) {
    phFirstWas = first;
    const left = 984 - phCanvas.offsetWidth - 12, top = 224;   // the desk is 984 wide; its right edge, at the usual height (0.199.0: 300 pushed its bottom 84 px off the frame and hid the Let's go button)
    phCanvas.style.left = first ? `${left}px` : ''; phCanvas.style.top = first ? `${top}px` : '';
    el('phClose').style.left = first ? `${left + phCanvas.offsetWidth - 4}px` : ''; el('phClose').style.top = first ? `${top - 12}px` : '';
  }
  const now = performance.now(), k = Math.min(1, (now - (n!.phUp ?? 0)) / PH_RISE_MS), dy = Math.round((1 - (1 - (1 - k) ** 3)) * 540);
  const na = nudgeAge(), shake = na < 0.4 ? Math.round(Math.sin(na * 55) * 6 * (1 - na / 0.4)) : 0;   // a refused click: the phone shakes (#173)
  phCanvas.style.transform = dy || shake ? `translate(${shake}px, ${dy}px)` : '';
  if (shake) phLast = 0;
  el('phClose').style.visibility = launchHolds() ? 'hidden' : '';   // the launch (#127): not escapable, it sets the mood; its 40 s are the night's waiting
  el('phClose').dataset.act = voiceUp() ? 'voiceOk' : n!.game?.kind === 'phone' ? 'closeGame' : phoneAction() ? 'preCancel' : 'preMenu';
  if (now - phLast < 33) return;   // 30 fps is plenty for a phone
  phLast = now;
  const vm = phoneView() as ReturnType<typeof phoneView> & { scroll?: number; drag?: boolean; who?: string };
  const sk = `${vm.screen}|${n!.phApp ?? ''}|${vm.who ?? ''}`;
  if (sk !== phScreenKey) { phScreenKey = sk; phScroll.reset(); }   // another chat: from its newest
  vm.scroll = phScroll.off; vm.drag = !!phScroll.drag;   // scrolled back (#140)
  const r = PK.phone(vm, now / 1000);
  phCtx.clearRect(0, 0, phCanvas.width, phCanvas.height); phCtx.drawImage(r.canvas, 0, 0);
  phHits = r.hits; phNope = r.nope ?? [];
  if (r.scroll) { phScroll.meta(r.scroll); phScrollRect = [6, r.scroll.y0 + 6, 112, r.scroll.y1 - r.scroll.y0]; } else phScrollRect = null;
}
// the phone's chats scroll back (#140): drag the thread (a tap on a photo still opens it), or the wheel over it
const phScroll = new Scroller();
let phScrollRect: number[] | null = null, phScreenKey = '', phPending: { act: string; arg: string } | null = null;
Object.assign((window as unknown as { __lootnight: object }).__lootnight, { feedScroll, phScroll, hold, party: { say: partySay, bubble: bubbleNow, bank: partyBank }, texts: { in: textIn, view: textsView, up: phoneUp }, desk: { view: () => deskView() }, away: { state: awayState, texts: awayTexts } });   // for the tests
/** P4 (#283): the windows that take the input now, topmost first. At most one of the night's own is open on any frame (the window test and the turn test read this). */
function modalsNow(): string[] {
  const g = S.g, n = g.night, out: string[] = [];
  if (proOn()) out.push('opener');
  if (g.screen !== 'night' || !n) return out;
  if (caughtT(performance.now()) >= 0) out.push('caught');
  if (tutHolds() && !g.paused) out.push('thought');
  if (g.howto) out.push('howto');
  if (inspectOpen) out.push('inspect');
  if (turnWindowUp()) out.push('turn');
  if (n.game) out.push(`game:${n.game.kind}`);
  return out;
}
(window as unknown as { __lootnight: Record<string, unknown> }).__lootnight.modals = modalsNow;
(window as unknown as { __lootnight: Record<string, unknown> }).__lootnight.doorSprite = doorSpriteNow;
(window as unknown as { __lootnight: Record<string, unknown> }).__lootnight.daydream = () => { const d = daydreamNow(); return d && { cx: d.cx, cy: d.cy, r: d.r, fog: d.fog }; };   // the shower daydream's picture (0.243.0), for the tests
(window as unknown as { __lootnight: Record<string, unknown> }).__lootnight.leanHer = () => PK.leanHer();
(window as unknown as { __lootnight: Record<string, unknown> }).__lootnight.leanSeen = () => PK.leanSeen();
(window as unknown as { __lootnight: Record<string, unknown> }).__lootnight.leanRooms = () => !!leanRooms();   // the lean's pictures are in, for the tests
Object.assign((window as unknown as { __lootnight: object }).__lootnight, { tp: { start: tpStart, finish: tpFinish, step: updateTownPortal, view: tpView, locked: tpLocked }, waits: { log: waitLog, frozen: rpgFrozen },
  tut: { blocked: tutorialBlocked, clear: tutClear, target: (id: string, arg = '') => tutTargetOn(id, arg), targetRect: (key: string, arg = '') => tutRect(key, arg), hint: tutHint, ghostStop: tutGhostStop, pin: tutPin, lines: tutLines, show: tut, did: tutDid, reset: tutReset, ids: () => Object.keys(TUT), dead: tutDeadLog, close: tutClose, arrow: () => lastTut, T, queue: tutQueue, def: (id: string) => TUT[id], log: tutLog, cur: tutCur, banked, record: tutRecord, rect: () => tutRectNow, hits: () => ({ live: liveHitsNow(), panel: panelHitsNow(), desk: deskHits, her: herHits }) } });   // the tutorial, for the tests (#194)
const inThread = (x: number, y: number) => { const r = phScrollRect; return !!r && x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; };
const phXY = (ev: PointerEvent | WheelEvent) => canvasXY(phCanvas, ev);
const phHitAt = (x: number, y: number) => { for (let i = phHits.length - 1; i >= 0; i--) { const h = phHits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h; } return null; };
phCanvas.addEventListener('pointerdown', ev => {
  if (!S.g.night || S.g.paused || ev.button !== 0) return;
  ev.preventDefault();
  const [px, py] = phXY(ev), h = phHitAt(px, py);
  if (inThread(px, py) && h?.act !== 'phScroll') {   // grab the thread: a drag scrolls it, a tap is the tap
    phScroll.start(py); phPending = h ? { act: h.act, arg: h.arg } : null; phCanvas.setPointerCapture(ev.pointerId); phLast = 0; return;
  }
  if (!h) return;
  if (h.act === 'slide') { drag = { id: 'answer', axis: 'x', dir: 1, dist: 148, x0: ev.clientX, y0: ev.clientY, t0: performance.now(), p: 0 }; return; }   // slide to answer: drag the knob
  if (h.act === 'faceHold') { setHold(true); return; }   // Face ID: hold
  actions[h.act]?.(h.arg);
});
phCanvas.addEventListener('pointermove', ev => {
  const [px, py] = phXY(ev);
  if (phScroll.drag) { phScroll.move(py); phLast = 0; phCanvas.style.cursor = 'grabbing'; return; }
  phCanvas.style.cursor = phHitAt(px, py) ? 'pointer' : inThread(px, py) ? 'grab' : 'default';
});
const phUp = () => { if (!phScroll.drag) return; const moved = phScroll.end(), p = phPending; phPending = null; phLast = 0; if (!moved && p) actions[p.act]?.(p.arg); };
phCanvas.addEventListener('pointerup', phUp); phCanvas.addEventListener('pointercancel', phUp);
phCanvas.addEventListener('wheel', ev => { if (!inThread(...phXY(ev))) return; ev.preventDefault(); phScroll.wheel(ev.deltaY < 0 ? 1 : -1); phLast = 0; }, { passive: false });   // a message at a time

// ---------- Render ----------
const skipIntroBtn = el('skipIntro');
let logScreen = '';
/** The playtest log's `screen` event (#275): where he is, logged when it changes, so the last line before a quit says where he stopped. */
function noteScreen(g: typeof S.g): string {
  const n = g.night;
  const name = g.screen !== 'night' ? (g.screen === 'title' && proOn() ? 'opener' : g.screen) : !n ? 'night' : g.paused ? (recordOpen ? 'record' : 'pause') : g.howto ? 'chat' : n.game ? 'game:' + n.game.kind : n.monitor === 'excel' ? 'excel' : n.location === 'town' ? 'town' : n.phase === 'mapChoice' ? 'map' : 'dungeon';
  if (name !== logScreen) { logScreen = name; plog('screen', { name }); }
  return name;
}
const verTagEl = el('verTag');
/** #389: the build's version in every scene, bottom edge, drawn last. The title draws its own BUILD line; a release shows it on the title and the pause only. */
const verTagShown = (scr: string) => scr !== 'title' && (!RELEASE || scr === 'pause' || scr === 'record');
let underLast = -1e9;
function render() {
  checkDpr();   // #229
  const g = S.g;
  const n = g.night;
  updateFuelMusic();   // #409 Goblin Fuel's music: the break's loop, stingers and jingle (the try-out's too)
  if (fuelTryOn()) fuelTitleTheme();   // #418
  if (fuelTryOn() || fuelCanvas.style.display === 'block') { if (drawFuelTry()) { drawDebug(performance.now()); layersSync(performance.now()); drawTips(); present(); ptrTick(); return; } }   // #400: the try-out, alone
  const scr = noteScreen(g);
  verTagEl.style.display = verTagShown(scr) ? 'block' : 'none';
  skipIntroBtn.style.display = T.TEST_SKIP_INTRO && ((g.screen === 'night' && !!n && nightHeld()) || proOn()) ? 'block' : 'none';   // testing only (#191)
  // the webcam and her panel (V4, #69): 15 fps, a webcam's own rate (reading the webcam back and dithering it costs a
  // few ms), on the frames the battle area and the panel skip; a click or a hover on the panel shows at once
  const tNow = performance.now(), covered0 = PK.ready() && caughtT(tNow) >= 0, under = PK.ready() && (withHer() || bedOn() || !!claspNow()), skip = under && tNow - underLast < 1000; if (under && !skip) underLast = tNow;   // under: she covers the whole frame (#621), so what is behind her is drawn once a second
  const covered = covered0 || skip;   // her caught screen covers the whole frame (V7): nothing under it draws
  herVoice();
  if (!covered && (herDirty || (tNow - herLast >= 62 && (tNow - liveDrewAt() >= 8 || tNow - herLast >= 150)))) { herLast = tNow; herDirty = false; drawDoor(doorCtx); drawHerPanel(); }
  // under the energy break the right screen is dimmed behind its window: drawn four times a second, for the dim
  const behind = !((n?.game?.kind === 'monster' || n?.game?.kind === 'cuddle') && PK.ready()) || performance.now() - ebBgLast > 200;
  if (behind && !covered) {
    drawLiveRpg(el('rpgArea') as HTMLCanvasElement);
    drawLivePanel(el('spArea') as HTMLCanvasElement);   // #53: the Skill Tree tab in the renderer
    drawDesk();    // V3 (#68): the right screen round the monitor, drawn by the renderer
  }
  if (!skip) drawFeed();   // the game chat (#138), its own layer
  if (!skip) drawPhone();   // V8 (#73): the phone in your hand, drawn by the renderer
  if (fanSrc && !proOn() && (S.g.screen !== 'night' || launchT() < 0 || launchFired.some(([, c]) => c === 'ps_drop'))) fanOut(T.DEN_FAN_OUT_SEC);   // the PC's fan from the den, till the game sounds
  updateLaunchSound();   // the launch's sound and music (#127), on its clock
  updateMusic();   // the RPG's music (#159): town, dungeon, boss
  drawEnergyBreak();   // V5 (#70): the energy break over the right screen, drawn by the renderer
  { const di = el('deskInner'), a = deskShake * 6, tt = performance.now() / 1000;   // the dog's slam: the whole desk jolts (V6)
    di.style.transform = a > 0.2 ? `translate(${Math.round(Math.sin(tt * 61) * a)}px, ${Math.round(Math.cos(tt * 47) * a * 0.7)}px)` : ''; }
  document.querySelector('.keyboard')?.classList.toggle('rogue', S.g.heroes.some(h => h.id === 'rogue'));   // V2 (#67): the battle area in the new look
  if (!skip) drawMonitor(monCtx, liveShown());
  drawNoiseFx();   // N3 (#447): the chips at the source and his shout (clears itself with no night)
  if (n) {
    el('headHit').style.display = on('headset') ? 'block' : 'none';   // Tuesday's (#56): nothing to click on Monday (#103)
    el('ui').classList.toggle('cv', livePanelShown());   // the panel, its item window and Bag full, the item cards and the run end card are the renderer's (#206)
    drawLapFx();
    if (onLap() && PK.ready()) {   // the lap sit (#86): the back of her head over the battle's left third; you play around her
      const lc = (el('lapFx') as HTMLCanvasElement).getContext('2d')!; lc.imageSmoothingEnabled = false;
      lc.drawImage(PK.lap(performance.now() / 1000, { say: undefined /* #378: her line is in the dialogue window */, mouse: n.lapMouse > 0, img: allLoaded([LAP_BACK]) ? stillImage(LAP_BACK) : null }), 0, 0, 1280, 720);   // the back of her head: the picture (0.253.0) or the code's
    }
    drawHerAsk();
    el('desk').classList.toggle('yawn', n.yawn > 0);
    el('ui').classList.toggle('off', n.monitor === 'excel' || n.monitorOff > 0 || !!n.switching);   // the side panel is on the screen: it goes with it
  }
  if ((g.screen !== 'night' || g.paused || g.howto) && !proOn()) stopAmbience();   // her TV does not follow you to the title or the morning
  if (g.screen === 'results' || g.screen === 'morning') tutFlag('night1');   // the first night played to its end: her note's first-night cues are done (#195)
  drawMorningScreen();   // V10 (#75): the morning, drawn by the renderer
  drawTitleScreen();   // the title screen (#198): the renderer's, its sound and its press
  drawPrologueScreen();   // the opener (#271)
  drawNoteLayer();   // her sticky note (J4)
  drawTeaseLayer();   // a desk tease (#602)
  drawBeatLayer();   // the Eclipse's drop beat (E4, #537)
  if (!g.night || g.screen !== 'night') planOpen = false;
  drawPlanScreen();   // V9 (#74): the plan off the wall, drawn by the renderer
  drawCoachScreen();   // V11 (#76): the coach mark, the renderer's; never over the caught screen
  devHerTick(); drawDebug(performance.now());
  drawCaughtScreen();   // V7 (#72)
  drawSmallPieces();   // V11 (#76): pause, How to hide, the microsleep, away from the PC, the Goblin Fuel inspect
  layersSync(performance.now());   // T6 (#285): which windows are up now, and since when (the Esc guard)
  drawTips();   // V11 (#76): the tooltip in the look of where the pointer is; the DOM one for items
  present();   // #229: everything above, into the one picture on screen
  ptrTick();   // P1: what is under a still pointer can change
}

/** The dev panel (the flicker fix): the panel is shown only while on, and read DEBUG_LIVE_SEC apart, not every frame. Its four
 *  parts are four boxes and setHtml rebuilds a box only when its text changed: the live lines a few times a second,
 *  the buttons and the sound board almost never (a number that moved every frame used to rebuild all of it). */
let dbgLiveAt = -1e9;
function drawDebug(now: number) {
  const on = !!S.g.debug;
  const disp = on ? '' : 'none', box = el('debug');
  if (box.style.display !== disp) box.style.display = disp;   // only on a change: a style write each frame would dirty its layout
  if (!on) { dbgLiveAt = -1e9; return; }
  if (now - dbgLiveAt < T.DEBUG_LIVE_SEC * 1000) return;
  dbgLiveAt = now;
  const p = debugParts();
  box.classList.toggle('right', dbg.right);
  for (const [id, html] of [['dbgTabs', p.tabs], ['dbgLive', p.live], ['dbgBody', p.body]]) setHtml(id, html);
}
/** The Sound tab's filter: hides the cues (and empty groups) that don't contain the typed text. */
function filterSfx() {
  const f = document.getElementById('dbgSfxFilter') as HTMLInputElement | null; if (!f) return;
  f.value = sfxFilter;
  const q = sfxFilter.trim().toLowerCase();
  for (const s of el('dbgBody').querySelectorAll('section')) {
    let any = false;
    for (const b of s.querySelectorAll<HTMLElement>('button[data-act="dbgSfx"]')) { const hit = !q || (b.dataset.arg ?? '').toLowerCase().includes(q); b.style.display = hit ? '' : 'none'; any ||= hit; }
    (s as HTMLElement).style.display = any ? '' : 'none';
  }
}
let sfxFilter = '';
/** The dev panel's lean-in scroll speed slider (#390; a Vite dev build only: import.meta.env.DEV is false in every built page, so the markup and this are gone). */
function syncLeanGain() {
  const s = document.getElementById('dbgLeanGain') as HTMLInputElement | null; if (!s) return;
  s.min = String(T.LEAN_SPEED_RANGE[0]); s.max = String(T.LEAN_SPEED_RANGE[1]); s.value = String(leanSpeed());
  const v = document.getElementById('dbgLeanGainV'); if (v) v.textContent = leanSpeed() + ' px/s';
}
/** #399: the Trick pour's tier sliders (dev only), live; each kept between its neighbours. */
function syncTrickTiers() {
  for (let k = 0; k < 4; k++) {
    const s = document.getElementById('dbgTrick' + k) as HTMLInputElement | null; if (!s) return;
    if (document.activeElement !== s) s.value = String(T.TRICK_TIERS[k]);
    const v = document.getElementById('dbgTrick' + k + 'V'); if (v) v.textContent = T.TRICK_TIERS[k].toLocaleString('en-US');
  }
}
if (import.meta.env.DEV) document.addEventListener('input', ev => {
  const t = ev.target as HTMLInputElement;
  if (t.id === 'dbgLeanGain') { setLeanSpeed(Number(t.value)); syncLeanGain(); }
  const m = /^dbgTrick(\d)$/.exec(t.id);
  if (m) { const k = Number(m[1]), TT = T.TRICK_TIERS, lo = k ? TT[k - 1] + 100 : 100, hi = k < 3 ? TT[k + 1] - 100 : 60000; TT[k] = Math.max(lo, Math.min(hi, Number(t.value))); syncTrickTiers(); }
});
document.addEventListener('input', ev => { const t = ev.target as HTMLInputElement; if (t.id === 'dbgRushMult') { setRushAttackMult(Number(t.value)); syncRushMult(); } if (t.id === 'dbgRushBoss') setRushOnBosses((t as HTMLInputElement).checked); });   // F2: the rush's attack speed, live
/** The dev panel's reading-time sliders (V1, visit-length §2): T's three numbers, live until a reload. */
const READ_KEYS = { dbgHerReadBase: 'HER_READ_BASE_SEC', dbgHerReadChar: 'HER_READ_PER_CHAR_SEC', dbgVisitStayMax: 'VISIT_STAY_MAX_SEC' } as const;
document.addEventListener('input', ev => { const t = ev.target as HTMLInputElement, k = READ_KEYS[t.id as keyof typeof READ_KEYS]; if (k) { (T as Record<string, unknown>)[k] = Number(t.value); syncReadTime(); } });
function syncReadTime() {
  for (const [id, k] of Object.entries(READ_KEYS)) {
    const s = document.getElementById(id) as HTMLInputElement | null; if (!s) continue;
    if (document.activeElement !== s) s.value = String(T[k]);
    const v = document.getElementById(id + 'V'); if (v) v.textContent = T[k] + ' s';
  }
}
/** The dev panel's rush slider (F2): its value and label. */
function syncRushMult() {
  const s = document.getElementById('dbgRushMult') as HTMLInputElement | null; if (!s) return;
  if (document.activeElement !== s) s.value = String(rushAttackMult());
  const v = document.getElementById('dbgRushMultV'); if (v) v.textContent = 'x' + rushAttackMult().toFixed(2);
  const b = document.getElementById('dbgRushBoss') as HTMLInputElement | null; if (b) b.checked = rushOnBosses();
}
document.addEventListener('input', ev => { const t = ev.target as HTMLElement; if (t.id === 'dbgSfxFilter') { sfxFilter = (t as HTMLInputElement).value; filterSfx(); } });
/** Force the next drawDebug to rebuild (a click on a tab or a switch shows at once, not DEBUG_LIVE_SEC later). */
const dbgNow = () => { dbgLiveAt = -1e9; };

// ---------- The in-game pointer (P1; claude/loot-night-pointer-handoff.md, ui/pointer.ts) ----------
// What is under the hotspot, in the handoff's words: the topmost thing decides. The monitor's picture (the game screen and the
// taskbar) belongs to the PC where nothing from real life is on top of it: Age of Judgment's sword, or Windows 98's own CSS
// cursors; everything else is real life, the game's pointer. The base state comes from what each canvas already says with
// its CSS cursor (pointer, grab, grabbing, none: what "system" shows), sharpened where the game knows more.
const PTR_PIC = { x: 157, y: 8, w: 474, h: 249, task: 241 };   // frame grid px: the right screen's game area and taskbar (desk.js RSZ, + her panel's 148)
const PTR_REAL = new Set(['fuelArea', 'herArea', 'doorCanvas', 'headHit', 'ebArea', 'rsSmall', 'phHand', 'phClose', 'feedArea', 'modalArea', 'planArea', 'morningArea', 'titleArea', 'prologueArea', 'caughtArea', 'teaseArea', 'skipIntro']);
const PTR_CSS: [string, string][] = [['button', 'pointer'], ['#doorCanvas', 'pointer'], ['#headHit', 'pointer'], ['#phClose', 'pointer'], ['#caughtArea', 'pointer'], ['#feedArea', 'grab'], ['.her-btn', 'pointer'], ['input', 'text']];
let ptrEbHand = '', ptrEbGrab = '';
/** The CSS cursor the browser would show here without P1: the nearest inline one up the tree, else the stylesheet's. */
function ptrCss(e: Element | null): string {
  for (let a = e; a && a !== document.documentElement; a = a.parentElement) {
    const v = (a as HTMLElement).style?.cursor; if (v) return v;
    for (const [sel, c] of PTR_CSS) if (a.matches(sel)) return c;
  }
  return 'default';
}
function ptrBase(css: string): { base: PtrBase; native?: string; hide?: boolean } {
  if (!ptrEbHand && PK.ready()) { ptrEbHand = PK.ebCursor('hand'); ptrEbGrab = PK.ebCursor('grab'); }
  if (css === 'none') return { base: 'point', hide: true };
  if (css === 'pointer' || css === 'zoom-in') return { base: 'click' };
  if (css === 'grab') return { base: 'grab' };
  if (css === 'grabbing') return { base: 'hold' };
  if (css === ptrEbHand) return { base: 'grab' };   // the energy break's and the dog's pixel hand: the game's hand now
  if (css === ptrEbGrab) return { base: 'hold' };
  if (css.startsWith('url(')) return { base: 'point', native: css };   // Excel's pointers, the webcam's eye: as built
  return { base: 'point' };
}
/** A real-life layer that doesn't take the pointer but is drawn over the monitor (a Lesson's callout, her lap questions,
 *  her head on your lap): opaque under the hotspot. */
function ptrOpaque(c: HTMLCanvasElement, ev: { clientX: number; clientY: number }): boolean {
  if (c.style.display !== 'block') return false;
  const [x, y] = canvasXY(c, ev); if (x < 0 || y < 0 || x >= c.width || y >= c.height) return false;
  try { return c.getContext('2d')!.getImageData(Math.floor(x), Math.floor(y), 1, 1).data[3] >= 200; } catch { return false; }
}
/** #475: over a step's dim the pointer is the plain point of its world (no hand, no grab, no cell cross, no "not now" from what is
 *  underneath): what answers is the lit area. A press carried through (a drag, the lean) keeps what it is doing. */
function ptrZone(e: Element | null, cx: number, cy: number): PtrZone {
  const z = ptrZoneRaw(e, cx, cy);
  if (heldThrough || z.world === 'hide' || !deadAt({ clientX: cx, clientY: cy })) return z;
  return { world: z.world === 'native' ? 'game' : z.world, base: 'point', wait: z.wait, win: z.world === 'win' ? 'arrow' : undefined };
}
function ptrZoneRaw(e: Element | null, cx: number, cy: number): PtrZone {
  const ev = { clientX: cx, clientY: cy }, g = S.g, n = g.night;
  if (plugDark() && !g.paused) return { world: 'hide', base: 'point' };   // the PC is dead: nothing of it is left on the screen
  if (n?.lean && !g.paused) return { world: 'hide', base: 'point' };   // B (#381): leaned in, no pointer anywhere; the mouse is his head
  if (!e) return { world: 'game', base: 'point' };
  if (e.closest('#debug')) return { world: 'game', base: ptrBase(ptrCss(e)).base };   // the dev panel: a tool, in the game's pointer
  // a callout (Lesson, Pointer, his thought) over anything: real life; its controls answer
  if (coachCanvas.style.display === 'block' && !e.closest('#modalArea, #morningArea, #titleArea, #prologueArea, #caughtArea') && !deadAt(ev) && ptrOpaque(coachCanvas, ev)) {
    const h = coachHits.length ? smHitAt(coachHits, ...smXY(coachCanvas, ev as PointerEvent)) : null;
    return { world: 'game', base: h ? 'click' : 'point' };
  }
  if (noteCanvas.style.display === 'block') { const h = noteHitAt(ev as PointerEvent); if (h) return { world: 'game', base: h.act === 'noteOpen' ? (nightHeld() ? 'nope' : 'click') : 'point' }; }   // her note (J4): the note can be clicked; the open card: a click anywhere closes it
  if (askCanvas.style.display === 'block' && askHitAt(ev as PointerEvent)) return { world: 'game', base: 'click' };   // her lap questions' pills (they take clicks through the stage, over whatever is under them)
  const css = ptrCss(e), b = ptrBase(css);
  if (b.hide) return { world: 'hide', base: 'point' };   // the lean, the cuddle's hand: kept as built
  if (b.native && !(e.id === 'monitor')) return { world: 'native', base: 'point', native: b.native };   // the webcam's eye
  const id = (e as HTMLElement).id;
  const inScreen = !!e.closest('#screen'), [fx, fy] = frameXY(ev);
  const onPic = fx >= PTR_PIC.x && fx < PTR_PIC.x + PTR_PIC.w && fy >= PTR_PIC.y && fy < PTR_PIC.y + PTR_PIC.h;
  const monitorWorld = !PTR_REAL.has(id) && !e.closest('#preUi, #stageTop') && (inScreen || (id === 'rsArea' && onPic));
  // real life drawn over the monitor without taking the pointer: her lap questions and her head on your lap, the microsleep
  const overReal = microCanvas.style.display === 'block' || (monitorWorld && (ptrOpaque(askCanvas, ev) || ptrOpaque(el('lapFx') as HTMLCanvasElement, ev)));
  if (!monitorWorld || overReal || !n || g.screen !== 'night') {
    let base = b.base;
    if (overReal && askCanvas.style.display === 'block' && askHitAt(ev as PointerEvent)) base = 'click';
    else if (overReal) base = 'point';
    if (id === 'phHand' && n) { const [px, py] = phXY(ev as PointerEvent); if (phNope.some(h => px >= h.x && px < h.x + h.w && py >= h.y && py < h.y + h.h)) base = 'nope'; }
    if (nightHeld() && (base === 'click' || base === 'grab') && !e.closest('#phHand, #phClose, #modalArea, #debug, #skipIntro')) base = 'nope';   // before Let's go: nothing else answers
    return { world: 'game', base };
  }
  // the monitor's picture: the PC decides
  if (n.monitorOff > 0) return { world: 'game', base: 'point' };   // a dark monitor (off, NO SIGNAL): its message box isn't the PC
  const lt = launchT();
  if (lt >= 0 && lt < T.LAUNCH_SEC && lt < PTR_AOJ_LOGO) return { world: 'win', base: 'point', win: 'arrow' };   // the first boot's desktop and the studios' logos: still Windows
  if (n.switching) return { world: 'aoj', base: 'point', wait: true };   // the alt-tab's blackout: the game changing display modes
  if (fy >= PTR_PIC.task) return { world: 'win', base: 'point', win: 'arrow' };   // the taskbar: Windows 98
  if (n.monitor === 'excel') return { world: 'win', base: 'point', win: q4On() && e.id === 'monitor' ? q4CursorKind(...q4XY(ev as PointerEvent)) : 'arrow' };   // Excel: Windows 98's own (the cell cross over the report)
  // Age of Judgment
  let base = b.base;
  if (id === 'spArea') {
    const [x, y] = canvasXY(e as HTMLCanvasElement, ev), h = panelHitAt(x, y);
    if (h?.act === 'bagCell' || h?.act === 'heroTab' || (h?.act === 'gearCell' && S.g.heroes[n.heroTab]?.gear[h.arg as 'weapon'])) base = 'grab';
    else if (panelNopeAt(x, y)) base = 'nope';
  } else if (id === 'rpgArea' && base === 'click') {
    const [x, y] = canvasXY(e as HTMLCanvasElement, ev), h = liveHitAt(x, y);
    if (h?.act === 'lootTake' || h?.act === 'goldTake') base = 'grab';   // loot and gold on the floor: you pick them up (Paweł, 0.205.0)
    else if (h?.act === 'ability') {
      const [hi, si] = h.arg.split(',').map(Number), hero = S.g.heroes[hi];
      if (!hero || hero.hp <= 0 || abilitiesLocked() || !abilityUnlocked(hero, si)) base = 'nope';   // Hands busy, Eyes busy, She has the mouse, a dead hero's, not bought
    }
  }
  if (nightHeld() && (base === 'click' || base === 'grab')) base = 'nope';
  const still = n.still, fl = fallenNow();
  const wait = n.phase === 'descend' || (!!still && still.skip == null && still.t < T.STILL.skipAt) || (!!fl && !fl.town && !fallenSkippable());   // the floor fade's dark beat, a still's or a wipe's part you can't skip
  return { world: 'aoj', base, wait };
}
const PTR_AOJ_LOGO = 17;   // the launch's title (aoj.js LAUNCH: 'title' from 17 s): from the Age of Judgment logo on, the sword
ptrInit({
  zone: ptrZone,
  wait: () => { const n = S.g.night, lt = launchT(); return !!n && (!!n.switching || (lt >= T.LAUNCH_FAST_FROM && lt < T.LAUNCH_SEC) || launchStarting()); },   // input ignored everywhere: the alt-tab's blackout, the fast load (every night since 0.220.0)
  scale: () => { const p = presentScale(); return { k: p.k, dpr: p.dpr }; },
});
(window as unknown as { __lootnight: Record<string, unknown> }).__lootnight.pointer = { info: ptrInfo, hits: () => ({ live: liveHitsNow(), panel: panelHitsNow(), desk: deskHits, ask: askHits, coach: coachHits }), sheet: (k: number) => ptrSheet(k).map(q => ({ name: q.name, url: q.c.toDataURL(), w: q.c.width, h: q.c.height, hot: q.hot })) };   // for the tests and the contact sheet
{ const nope = sfx.nope, refuse = sfx.refuse; sfx.nope = () => { ptrRefused(); nope(); }; sfx.refuse = () => { ptrRefused(); refuse(); }; }   // a refused click: "not now" for 0.6 s

plogLoad();   // the playtest log of earlier sessions (#275)
startLoop(render);
// #244: leaving the page (a reload, a closed tab, a switch away) writes the town's changes at once, not at the next second
addEventListener('pagehide', () => { autosave(); });
// #499 (Paweł, 2026-12-20; #79): closing the game during a night loses that night (only the town's fields autosave), so the browser asks
// first. Not on the title, in her evening or the morning. The browser words it (a page can't set the text any more). Skipped under test
// automation (navigator.webdriver: a reload in a check would hang on the dialog) unless a check asks for it (__lnUnloadCheck).
addEventListener('beforeunload', e => {
  if (S.g.screen !== 'night' || !S.g.night || savesFrozen()) return;
  if (navigator.webdriver && !(window as unknown as { __lnUnloadCheck?: boolean }).__lnUnloadCheck) return;
  e.preventDefault(); e.returnValue = '';
});
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') autosave(); });
