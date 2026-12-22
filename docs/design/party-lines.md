# Loot Night: the party's lines (Billy, Mike, Lance)

**Status: first full pool, for Paweł's review (2026-12-02).** Voices, systems and triggers: `docs/design/party-voices.md`
(wins over this doc). This doc is the data: every line the three can say. Paweł cuts, edits and adds in place; run
`python3 tools/party-lines/gen.py` after an edit to rebuild `src/data/party.gen.ts` (the game reads that file).

## How to read it

- **One group per row:** `SPEAKER | TRIGGER | line | line | line`. B Billy (Hudzor), M Mike (Hixx), L Lance (Arkbishop).
  A builder parses the rows as they are: the first two cells are the speaker and the trigger, the rest are lines.
- **Threads:** `Tnn | TRIGGER | B: line / M: line / L: line`. A turn is picked when the line before it ends; the thread
  stops if the situation changed. Away threads are `ATnn`.
- **Slots** (live game data, a test expands every one at its largest value): `{time}` the in-game clock, `{pulls}` Billy's
  pulls tonight, `{revives}` Lance's revives tonight, `{secs}` seconds away or left on a hold, `{floor}`, `{gold}` gold lost,
  `{deaths}` deaths while away, `{n}` the night's absences.
- **A need** at a line's end, `[dungeon]`, `[town]` or `[clean]` (nobody went down in the run just banked): the line is said only
  then. For a line its trigger alone can't keep true (#551). `gen.py` takes it off the text.
- **Two questions before a line goes in (#551):** (1) can this speaker know it? (2) is it true every time its trigger can fire?
  They see the game and Dutch standing in it, hear the call, read the chat. They may mention her, never know or say what she is
  doing or name a room of the flat (Paweł, 2026-12-22; `test/lines.ts`).
- **Length caps after slots:** fight lines 28 characters (one bubble line); every other bubble line 56 (two lines); away
  texts 60; Ravenhold 26 (the town's bubble). A test fails on any line over its cap.
- **Voice rules a test checks:** no em dash; Lance has no capital letter and no "!"; no meme, film, game or real name.
  By eye: Billy has no sorry, no waiting; Mike never panics and capitals only for a drop; Lance never hurries or shouts.

## A. Dungeon singles (bubbles)

### A1. On the walk and at stops (cap 56)

B | WALK | why are we walking | is there a run button | i can feel my dps going to waste | faster. just faster | walking is waiting with legs | nothing to hit. nothing | is there a skip | is there a fast travel in this game? | call me walkie walkerson
M | WALK | check the corners as we go. all of them | a pile of bones can hide some loot | stay near the walls. that's where drops spawn | technically anything on the floor is unclaimed | someone should watch the floor. me | i'm only looking down for safety | keep your eyes up. mine are on the ground
L | WALK | it's quiet. i don't trust quiet. | i have full mana and a grudge. | nobody has said thank you on this floor. | it's {time}. still no thanks. | i'll walk at the back. it's where the healing is. | this floor smells like a wipe | i see the stairs. i don't see a thank you.

### A2. The pull (fights start; cap 28)

B | PULL | PULLING | i see them GO | tank catch up | 3 2 1 nvm went | they're awake now my bad | no wait go go go | hello? hello? HELLO
M | PULL | billy. billy no. | {pulls} pulls tonight. noted. | nobody touch the chests | fine. i'm on loot duty | pulled. the calm is over
L | PULL | that was billy. note it. | pull {pulls}. noted. | ok. i'm ready. nobody asked. | i'll stand here. healing.

### A3. In a fight (cap 28)

B | FIGHT | MORE | bigger number plz | is that all they got | faster faster FASTER | fireball. again. again. | i'm not even trying yet | where's my crit | go go go
M | FIGHT | keep them off the chests | aim for ones with pockets | watch the drops. not the hp | not near the loot please | kill it where i can see it | the shiny one. that one | careful. that's my pile
L | FIGHT | i see your hp. all of it. | hold on. i'm thinking. | one mend at a time. | i heal. you don't thank. | stand in the light. please. | i'm doing my best. quietly. | mana is a resource.

### A4. A crit (cap 28)

B | CRIT | DID YOU SEE THAT | crit crit CRIT | that was ME | put that on the board | again again again | i don't miss
M | CRIT | nice. check the drop now. | crits drop better loot | the record shows a crit | good. i'll take the loot
L | CRIT | impressive. | noted. | i helped. with healing. | crit. i'd say i helped.

### A5. The party is low (cap 28)

B | LOW | HEALS | lance HEALS | i'm at 10 i'm at 10 | NOT THE MAGE | lance hello | why are we at 20 percent
M | LOW | priest. now. i have stock | if billy dies, loot is open | everyone alive? drops count
L | LOW | i see it. i'm already tired. | all at 10 percent. lovely. | one at a time. one mend. | triage. you're fourth.

### A6. A hero goes down (the dead still talk; cap 28)

B | DOWN | ok that was lag | UNFAIR | i wasn't ready | lance. LANCE | dead again?? | i blame the tank | one more try
M | DOWN | i died by a chest. rude. | don't touch my pile | my share stays right here | hold my drops. not billy.
L | DOWN | that's {revives}. it's {time}. | can't heal myself. noted. | fine. i'll lie here. | add this to the ledger.

### A7. A revive (cap 28)

B | REVIVE | lance you beautiful man | wb me | back and bigger | ok i'm good i'm good | nice one lance
M | REVIVE | thanks. i'll remember it. | my things. where i left them | i'd like my gold. all of it.
L | REVIVE | that's {revives} tonight. | you're welcome. in advance. | you're welcome. say it back. | optional. say thank you.

### A8. A wipe (cap 56)

B | WIPE | LAG | we were so close | again again AGAIN | it wasn't me | who pulled | one more. just one more | died to the starter slime again. in 2026.
M | WIPE | someone hold the gold next time. me | everything we lost was shared. mostly mine | ok. that's not on the books | who had the loot rules. i did
L | WIPE | gg. | i lost xp on death. again. | death penalty. of course. | that's {revives} revives and no thanks. | i'd like it noted that i tried.

### A9. A boss starts and falls (cap 28 starting; 56 once down)

B | BOSS_START | BOSS | kill it fast | don't wait for me | i'm already in | my mana is for this
M | BOSS_START | boss drops are shared. by me | stay off the floor loot | arkbishop. buffs first. | billy. wait. let it come
L | BOSS_START | here we go. full mana. | buffs are not infinite. | one more go and i'm leaving. | i'm ready. for once.
B | BOSS_DOWN | DOWN | LETS GO | i did that | who did that (me) | again. do it again | where's the loot
M | BOSS_DOWN | EPIC? i'll check. all of it | check the pile. all of it | loot rules: i look first | everyone back from the drop
L | BOSS_DOWN | excellent. | we won. i'll be at the back. | i healed that. you're welcome. | congratulations to me.

### A10. Drops and gold (cap 56)

B | LEGEND | LEGENDARY | whose is it whose is it | it's mine right | i'm the mage it's obviously mine
M | LEGEND | LEGENDARY. i'll hold it | 0.01 percent. i'm buying a ticket | don't touch it. it's marked | by the rules, that's mine. i wrote them
L | LEGEND | i'd like to look at it. | healers get a look first. rule. | it's not for me. ok. | congratulations to whoever.
B | DROP_RARE | shiny | is it mine | RARE | gimme | my class can use it
M | DROP_RARE | a RARE. i'll take it | it dropped near me. that counts | don't stand on it | i'm just guarding it
L | DROP_RARE | i'd like a rare. just once. | i see a rare. i see mike's hand.
B | GOLD | GOLD | can i have some | spend it spend it all
M | GOLD | gold on the floor. i'm on it | every coin counts. mine | i'll hold the gold. it's safer with me | counting. don't talk to me | 40 gold. 38 now. i'm kidding
L | GOLD | mike. put the gold back. | i saw that. | gold doesn't heal.

### A11. The goblin (cap 56)

B | GOBLIN | GOBLIN GET IT | he has MY GOLD | kill the thing with the sack
M | GOBLIN | the goblin. do not let him leave | he's carrying my retirement | billy don't. you'll scare him
L | GOBLIN | it's the goblin. don't. | he's faster than mike. impressive.
B | GOBLIN_CAUGHT | GOT HIM | OPEN IT OPEN IT
M | GOBLIN_CAUGHT | caught. open it. now | that sack is mine. technically shared
L | GOBLIN_CAUGHT | the sack was full. it's ok.
B | GOBLIN_ESCAPED | LAG | he laughed at me
M | GOBLIN_ESCAPED | that was my gold | i'll never forgive this floor
L | GOBLIN_ESCAPED | it's a goblin. it ran. that's all.

### A12. Curios, floors, doors, loot, bank (cap 56)

B | CURIO | touch it | click it click it | what's it do what's it do
M | CURIO | curios are shared. i'll open it | i've read the terms. open it | don't touch the chest. i'll check it
L | CURIO | i don't like it. | this is how people die. | i'll stand back. ready to heal.
B | FLOOR_START | new floor. new things to hit | floor {floor}. let's go | LETS GO
M | FLOOR_START | floor {floor}. check every corner | the loot gets better lower down
L | FLOOR_START | floor {floor}. {time}. | deeper means more hurt. for me.
B | DOOR | door door DOOR | skip the rest. go
M | DOOR | leave nothing behind | did we check the piles
L | DOOR | last chance to heal anyone. | ok. next floor. i'll heal on the stairs.
B | LOOT_LEFT | dude pick it up | why didn't you pick it up
M | LOOT_LEFT | that was a good one. we left it. | my heart. it was a good one
L | LOOT_LEFT | it's on the floor. it's a shame.
B | BOSS_NEXT | boss next. who has the good stuff | boss. i'm warm. are we warm | boss floor. nobody die before it
M | BOSS_NEXT | check the bag. i mean it | boss next. equip what you found | anything in the bag you haven't put on
L | BOSS_NEXT | i hear there's a ball | there's a boss. i'll be at the back | it's a boss. i'll heal. do your part
B | BANKED | banked banked BANKED
M | BANKED | banked. i'll count it. | split it three ways. mine, mine, mine
L | BANKED | support main. nobody thanks the support main. | nobody died. you're welcome. [clean]
B | BUFF | we're buffed. HIT SOMETHING | buff's on. go go go
M | BUFF | don't waste the buff. loot faster
L | BUFF | buffs are not infinite.

### A13. Class moments (cap 56)

B | MAGE_KILLS_BOSS | I DID THAT | one shot. i'm a god | hudzor is a god. hudzor did that
M | MAGE_KILLS_BOSS | i saw that. it's a good drop
L | MAGE_KILLS_BOSS | billy has done something. nobody panic.
M | BACKSTAB | stabbed. my kill. my drop. | behind you. always behind you
B | BACKSTAB | that was MY kill
L | BACKSTAB | you stole that.

### A14. Ambient, the lens (cap 56; random on any quiet walk, one every 25 to 45 s)

B | AMBIENT | pull it. just pull it | i can't stand still. i physically can't | one more floor. then another. then another | if i wait i lose | there's always one more | no breaks. breaks are for tanks | every second not hitting is a second lost
M | AMBIENT | 6 hours of grinding for 1 percent. we are so back | don't camp the boss spawn. we rotate | need if you can use it. i can use everything | he died next to the chest. so it's basically my chest | technically a ring is shared gear | dead men don't roll | i'll hold your gold. it's safer with me | check the piles. all of them. again | i keep a list. it's mostly me | fair means everyone gets equal. after me
L | AMBIENT | support main. nobody asks the support main | i'd like a thank you. any time. | i see the fire. i see billy in it. | mike. put the ring back. | healing is free. that's the problem. | i'll heal you. i won't enjoy it. | i can't remember my last thanks. | ping 300. i am in another dimension.

### A15. Upgrades (kept from the old pool; cap 56)

B | UPGRADE | safe upgrade is +4. i'm going +5 | what could go wrong
M | UPGRADE | i said stop at +4. STOP AT +4
L | UPGRADE | it'll break. it'll break. i'll be here. | not again.

## B. Dungeon threads (bubbles; 40)

T01 | WALK | B: who pulled / M: you did / L: he always does.
T02 | WALK | B: HEAL / L: stand in the light, billy. / B: no time to stand
T03 | WALK | M: rogue takes the gold. that's the rule / B: since when / M: since now
T04 | WALK | B: why are we walking / L: so you don't die early. / B: i'd rather die early
T05 | WALK | M: found a coin. it's shared. / L: with whom. / M: with whoever found it. me
T06 | WALK | B: can we run / M: running kicks up the loot. / B: that's not a thing / M: it is now
T07 | WALK | L: it's quiet. / B: don't say that / L: i said it. / M: now it's not.
T08 | WALK | M: need if you can use it / B: i can use everything / M: so can i
T09 | WALK | B: how much mana lance / L: enough. / B: how much / L: enough, billy.
T10 | WALK | L: nobody has thanked me tonight. / B: thanks / L: that was too late.
T11 | WALK | M: loot rules. i'm in charge. / B: since when / M: since i made the rules
T12 | WALK | B: faster / L: no. / B: FASTER / L: i'm already at my speed.
T13 | WALK | M: who's holding the gold / L: you are. / M: for safety.
T14 | WALK | B: what's that / M: loot. don't touch / B: touching
T15 | WALK | L: billy, wait for the tank. / B: tank's slow / L: he's a person.
T16 | WALK | M: lance, you got a ring? / L: no. / M: i can look / L: no.
T17 | WALK | B: i'm gonna pull / L: please don't / B: pulling
T18 | WALK | M: check your pockets, billy / B: why / M: just check
T19 | WALK | L: i'd like a vacation. / B: we're on one / L: this is a raid.
T20 | WALK | B: guys guys guys / M: no. / B: you didn't hear it / M: still no.
T21 | UPGRADE | B: safe is +4. i'm going +5 / M: stop at +4 / B: it broke. i'm fine. i'm going outside
T22 | WALK | M: i hold the loot. you hold the line. / B: that's backwards / M: it's efficient
T23 | WALK | L: the ledger says billy owes me three heals. / B: i never asked / L: you screamed.
T24 | WALK | B: nobody take the boss / M: nobody takes the boss. i take the drop
T25 | FIGHT | B: HEALS / L: i heard. / B: HEALS
T26 | FIGHT | B: MORE / M: not near the chests / B: why
T27 | FIGHT | M: aim for the pockets / L: they're skeletons / M: pockets.
T28 | FIGHT | B: lance mend / L: queue. / B: WHAT QUEUE
T29 | FIGHT | M: finish it by the pile / B: no
T30 | FIGHT | L: billy. stop. / B: can't. fire.
T31 | BOSS_DOWN | B: WE DID IT / M: check the drop / L: congratulations to me.
T32 | LEGEND | B: it's mine / M: by the rules it's mine / L: i'll just watch.
T33 | WIPE | B: lag / L: it wasn't lag. / B: it was a little lag
T34 | WIPE | M: who had the gold / B: not me / L: you did, mike. / M: for safety
T35 | GOBLIN | B: GET HIM / M: don't scare him / B: HE HAS MY GOLD / M: our gold.
T36 | REVIVE | B: lance you're the best / L: say it again. / B: no
T37 | BANKED | M: split it three ways / B: yes / M: my share, my share, and a bonus
T38 | DOOR | B: next floor next floor / L: i need a minute. / B: you have 3 seconds
T39 | LOW | M: lance. billy first. / L: why. / M: he's closer to the chest.
T40 | CURIO | M: i'll open it. / B: i'll open it / L: nobody opens it. / M: too late.
T47 | BOSS_NEXT | B: boss next. who has the good stuff / M: check the bag. i mean it / L: i hear there's a ball
T48 | BOSS_NEXT | M: boss is next. equip what you found / B: i found nothing / M: then look in the bag
T49 | BOSS_NEXT | L: there's a boss on the stairs. / B: let it come / M: bag first. then the boss

## C. Away texts (the phone; cap 60)

### C1. Tier 1, they notice (12 to 30 s)

B | AWAY_NOTICE | dutch | you there | dutch? | hello? | where'd you go | we're pulling soon [dungeon] | standing still. why [town] | brb? no you brb | quick quick quick | ok i'll wait. not long | yo. yo yo
M | AWAY_NOTICE | dutch is quiet. | loot is open again. | quick check. dutch? | afk? ok. noted. | i'll hold your drops. for safety. | looking after your stuff. you're welcome. | i've got your share. it's fine. | don't worry about the loot. | everything is under control. mine. | i'm taking a quick look at the floor.
L | AWAY_NOTICE | take your time, dutch. | i'll cover. i always do. | no rush. there's always a rush. | it's quiet. too quiet. | he's busy. leave him. | i know why you left. | i understand. i don't like it.

### C2. Tier 2, they nag (30 to 70 s)

B | AWAY_NAG | DUTCH | we're just standing here [town] | 10 seconds then i pull [dungeon] | pulling in 5 [dungeon] | pulled [dungeon] | I PULLED [dungeon] | dutch come back dutch | this is not a drill | TANK. WHERE. | hurry hurry hurry | it's been {secs} seconds
M | AWAY_NAG | dutch. your share is waiting. for now. | motion to split dutch's gold | loot is free for all now | i'll hold it. in my bag. forever. | your share is intact. i'm guarding it.
L | AWAY_NAG | i've been healing a statue this whole time [dungeon] | {secs} seconds. i counted. | i'm out of mana. and patience. | he'll be back. he's always back. | i'm not angry. i'm just counting.

### C3. Tier 3, they give up or mutiny (70 s and more)

B | AWAY_MUTINY | ok i'm tanking. i'm a mage. i'm TANKING | fine we go without | i'm going in | MUTINY | i'm taking the lead | you had your chance | bye dutch (until you're back)
M | AWAY_MUTINY | dutch is gone. loot is free for all. | i'm promoting myself to leader. | the gold is split. into one share. | dutch has been removed from the loot list
L | AWAY_MUTINY | take your time. we've all been there. | i'll keep healing. nobody asks. | we'll manage. we always do. | don't hurry. i'll be here. dying.

### C4. The third absence in five minutes ("again?")

B | AWAY_AGAIN | AGAIN | you just left | is this a habit | every five minutes. EVERY | absence number {n}. NUMBER {n}
M | AWAY_AGAIN | again. i'm keeping count. | attendance is part of loot rights. | i'm updating the loot list. without you. | absence {n}. i have it on paper.
L | AWAY_AGAIN | i've run out of reasons. | i'm out of excuses for you. | again. | mike misses you. so do i. a bit.

### C5. While the party is doing something without you

B | AWAY_FIGHT | they're everywhere | who's tanking | i'm tanking now | HEALS | we're winning? we're not | lance mend mend | the mob is right there | the pack is RIGHT THERE | dutch we're dying
M | AWAY_FIGHT | we're losing. i've hidden the gold. | keep fighting. i'll watch the chests. | don't die near the loot.
L | AWAY_FIGHT | i can't heal everyone. | this is fine. i'm lying. | i'm triaging. you're not on the list. | take your time, dutch. we're only dying.
B | AWAY_WALK | we're walking. WITHOUT you | so slow. speed up | walking without a tank is fun
M | AWAY_WALK | i'm checking the walls. for you. | there's a ring in a corner. i'll look.
L | AWAY_WALK | it's quiet without you. i don't like it.
B | AWAY_HOLD | grab the shiny | it's right there DUTCH
M | AWAY_HOLD | that rare has {secs} seconds | your rare is going to expire. i'm not touching it. | it's yours. for {secs} seconds. | a rare has your name on it. crossing it out | {secs} seconds before that rare is legally mine | the clock is running on your drops | if he's not back, i'm keeping his rare
L | AWAY_HOLD | it's going to vanish. like my hope.

### C1b to C6b. More away lines (same triggers; the pool must outlast long absences)

B | AWAY_NOTICE | you alive | dutch we can see you're not here | i'll wait. 3 seconds | dutch. i'm bored. come on | afk? AFK? now?? | we need you for ONE second
M | AWAY_NOTICE | dutch? i'm not touching your stuff. yet. | noting the time. it's {time}. | your gold is safe. mostly. | someone should supervise the loot. me. | i'm watching your share. closely. | no need to hurry. i'm fine.
L | AWAY_NOTICE | he's gone quiet. good for him. | tell him i said hi. | i see his status. it says away. | i'll cover for you. again.
B | AWAY_NAG | DUTCH. {secs} SECONDS | what's the holdup | we can't do this without a tank | FINE. i'm pulling [dungeon] | i'm being so patient | i'm not patient | we've stood here {secs} seconds [town] | pull pull pull pull [dungeon]
M | AWAY_NAG | i'm reading the loot rules. aloud. | i'd like a decision. i'll make it. | i'll keep an eye on your bag. | i'm not stealing. i'm guarding. | split now. discuss later.
L | AWAY_NAG | i'm doing this for the thank you. | the healing is going to waste. | {secs} seconds. i counted every one. | i'm not mad. i'm tired. | it's {time}. he's still gone. | no one's thanked me for this either.
B | AWAY_MUTINY | new tank. me. | tanks are overrated | i'm the tank now. i have a staff | we're a mage team now | take your time. no don't | lance. STAND IN FRONT
M | AWAY_MUTINY | motion to keep his gold. carried. | i've drafted new loot rules. | it's my party now. it's fair.
L | AWAY_MUTINY | he's not coming. i know. | ok. i'll lead. badly. | i'll heal. billy will die. | i'll do the healing. you do the dying.
B | AWAY_AGAIN | SERIOUSLY | you're doing it on purpose | AGAIN AGAIN AGAIN
M | AWAY_AGAIN | i've added a strike. | absence {n}. i'm filing it.
L | AWAY_AGAIN | i've run out of cover. it's your problem now. | again. i'll cover. i'm so tired.
B | AWAY_FIGHT | we're losing dutch | HEAL ME
M | AWAY_FIGHT | the chests are safe. you're welcome | i'll fight when the loot is safe
L | AWAY_FIGHT | billy is dying. mostly his fault. | i heal. i don't judge. i do judge.
B | AWAY_WALK | WITHOUT YOU. fine.
M | AWAY_WALK | scanning the walls. alone.
L | AWAY_WALK | i'm leading the walk. it's slower.
B | AWAY_HOLD | get it get it
M | AWAY_HOLD | that rare is 30 percent mine now. | a rare doesn't wait for you | dutch. a rare has a timer. just saying. | dutch's rare is now my rare.
L | AWAY_HOLD | it's a nice rare. it'll be gone soon.

### C6. Away threads (count toward this section)

AT01 | AWAY_NAG | M: motion to split dutch's gold / B: yes / L: no. / M: 2 to 1. motion passes
AT02 | AWAY_NAG | B: where is he / L: he's fine. / B: where is he / L: he's fine, billy.
AT03 | AWAY_HOLD | M: {secs} seconds on that rare / B: take it / M: i couldn't / B: TAKE IT
AT04 | AWAY_NOTICE | B: dutch? / L: he's busy. / B: with what / L: his life.
AT05 | AWAY_MUTINY | M: i'm leader now / B: since when / M: since he left / L: it's {secs} seconds.
AT06 | AWAY_AGAIN | L: again. / M: i'm counting / B: counting what / M: absences
AT07 | AWAY_FIGHT | B: HEAL / L: you're not on the list. / B: WHAT LIST
AT08 | AWAY_NAG | L: i've been healing a statue this whole time [dungeon] / M: nice statue / L: it's a tree.
AT09 | AWAY_MUTINY | B: i'm tanking / L: you're a mage. / B: that's why i'm fast
AT10 | AWAY_NOTICE | M: dutch? / B: DUTCH / L: leave him. we've all been there.

## D. Events while you're away (texts; cap 60)

B | EV_WIPE | we died. we all died | WIPED. dutch. | told you | it wasn't me
M | EV_WIPE | we lost everything. {gold} gold. gone. | i'm in shock. and bankrupt.
L | EV_WIPE | gg. | we wiped. i healed. i did. | that's on the ledger.
B | EV_BOSS | BOSS dutch BOSS | boss is here | we need a tank NOW
M | EV_BOSS | boss spawned. i'm not waiting. | we pulled the boss. it was billy.
L | EV_BOSS | the boss. alone. without you. i see.
B | EV_RARE | LOOT. grab it | dutch there's a DROP
M | EV_RARE | good drop on the floor. {secs} seconds left. | the drop despawns in {secs}. i'd hate to waste it. | i could take it. i'm not. yet.
L | EV_RARE | the drop is about to despawn.
B | EV_LEGEND | LEGENDARY DUTCH LEGENDARY
M | EV_LEGEND | a legendary dropped. i'm guarding it. | LEGENDARY. i'll hold it. for you.
L | EV_LEGEND | legendary. in the bag. you're welcome?
B | EV_LOW | we're dying we're dying
M | EV_LOW | party low. i'm saving what i can carry.
L | EV_LOW | everyone is at 10 percent. just for the record.
B | EV_GOBLIN | GOBLIN GOBLIN
M | EV_GOBLIN | the goblin. i can't let him go.
L | EV_GOBLIN | it's the goblin. i'm not chasing.

## E. Coming back (one party bubble, within 1 s of the game returning after 12 s or more; cap 56)

B | BACK | WB | finally | dutch!! | about time | took you long enough | we pulled without you [dungeon] | i pulled. i did [dungeon]
M | BACK | welcome back. your share is intact. mostly. | you're back. i hadn't touched anything. | we split your gold. 2 to 1. | i held your drops. all of them. | you're back. i can stop guarding.
L | BACK | wb. | there you are. | the ledger says {secs} seconds. | you missed nothing. (lie) | welcome back. it was quiet. i hated it.
B | BACK_WIPE | we died {deaths} times | WE DIED. YOU WEREN'T HERE
M | BACK_WIPE | we died. i'm out {gold} gold. | we wiped while you were gone. the gold is gone.
L | BACK_WIPE | we died. i healed everyone. once.
B | BACK_EPIC | you missed a rare | there was a RARE
M | BACK_EPIC | you missed a rare. i watched it go. | there was a rare. i'd have kept it safe.
L | BACK_EPIC | there was a rare. mike said goodbye to it.
B | BACK_BOSS | WE KILLED THE BOSS. WITHOUT YOU
M | BACK_BOSS | the boss is down. we split it. i took the split.
L | BACK_BOSS | the boss is down. i healed. it was nothing.
B | BACK_AGAIN | AGAIN. you're back again
M | BACK_AGAIN | you're back. again. i'm updating the list.
L | BACK_AGAIN | you're back. again. i'm out of reasons.

## F. Ravenhold: the party on the cathedral's steps (town bubbles; cap 26)

B | TOWN | ready? | dutch inv | where's the tank | let's go let's go | i'm bored | pull? nope | ready ready READY | what's the holdup
M | TOWN | auction house first. | checking prices. | need gold. mine. | dutch. a loan? | prices are up. | i'll wait at the forge.
L | TOWN | waiting. | i'll be here. healing air. | who has food? | it's {time}. | i'll go when you go.
T41 | TOWN | B: ready? / M: no. / B: now? / M: no.
T42 | TOWN | M: one more price check / B: NO / M: one.
T43 | TOWN | L: dutch? / B: DUTCH / M: i'll take his spot
T44 | TOWN | B: inv me / L: you're in. / B: inv me again
T45 | TOWN | M: need gold / B: don't look at me / M: i'm not looking
T46 | TOWN | B: pull / L: we're in town. / B: pull

## G. Audit of the old lines (the ~50 of 2026-11-27)

- **Kept as they are, now in bubbles:** impressive. · excellent. · gg. · death penalty. of course. · buffs are not infinite. ·
  support main. nobody thanks the support main. · ping 300. i am in another dimension. · don't camp the boss spawn, we
  rotate · arkbishop, buffs before the boss · 6 hours of grinding for 1% xp. we are so back · the upgrade pair (now T21 and
  A15) · died to the starter slime again. in 2026.
- **Kept, moved to the lens:** "hixx is behind you" (the Backstab row), "hudzor one-shot the boss" (Billy now says it
  about himself), "you must construct additional healers" (a thread seed for Mike and Lance, dropped for now).
- **Stay on the phone** (real-life talk, as in the voices doc): the 20:00 chats, the call, the plug, the invite, Raid night.
- **Cut:** "dead or alive you're coming to the raid" (a call line the phone keeps, not the bubbles), "nuke it from orbit"
  (a film quote that fits no lens), "ain't got time to sleep" (Mike would not say it; Lance's {time} lines took its place).

## H. Totals (counted by the check, 2026-12-22: 0 failures)

| Part | Single lines | Threads (turns) |
|---|---|---|
| A. Dungeon singles | 290 | |
| B. Dungeon threads | | 43 (135) |
| C. Away texts | 179 | 10 (36) |
| D. Events while away | 31 | |
| E. Coming back | 37 | |
| F. Ravenhold | 19 | 6 (19) |
| **Total** | **556** | **59 (190)** |

About 600 lines (556 singles, 59 threads) against the 550 planned. The dungeon is over its 160 because the pool is spread over 22 triggers. Away texts are
179 singles and 10 threads, short of the 220 planned: that is the part to extend first once Paweł has read these, since
the player is off the game most.
(The check lives in the build as `tools/party-lines-check`: it counts, and fails on any cap, em dash, banned term or Lance
capital.)
