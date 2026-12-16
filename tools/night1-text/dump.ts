import * as party from '../../src/data/party.gen';
import * as town from '../../src/data/townchat';
import * as boys from '../../src/data/boys';
import * as content from '../../src/data/content';
import * as jess from '../../src/data/jessie';
import * as tips from '../../src/data/tips';
import * as pro from '../../src/data/prologue';
import * as voice from '../../src/data/voice';
console.log(JSON.stringify({ party, town, boys: { BOYS_LINES: boys.BOYS_LINES, FIRST_CHAT: voice.FIRST_CHAT }, content: { PEEK_PASS: content.PEEK_PASS, PEEK_CAUGHT: content.PEEK_CAUGHT, FAKEOUT_LINES: content.FAKEOUT_LINES, VISIT_CUE: content.VISIT_CUE }, jess: { LIFE_TEXTS: jess.LIFE_TEXTS, MORNING_LINES: jess.MORNING_LINES }, tips: { TIPS: tips.TIPS, END_HINT: tips.END_HINT }, pro }));
