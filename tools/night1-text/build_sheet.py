import json, re
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
D = json.load(open('tools/night1-text/out/dump.json'))
TOASTS = json.load(open('tools/night1-text/out/toasts.json'))
pro, boys, content, jess, tips = D['pro'], D['boys'], D['content'], D['jess'], D['tips']

night = []   # (when, who/where, kind, id, text, limit)
def add(when, who, kind, id_, text, limit=''):
    night.append((when, who, kind, id_, text, limit))

# ---- the opener
W = '19:58 The opener (scene before the night)'
add(W, 'Jessie', 'dialogue', 'prologue PRO_HEY', pro['PRO_HEY']['line'], 'One short line per box. No em dashes.')
add(W, 'Jessie', 'dialogue', 'prologue PRO_GUESS', pro['PRO_GUESS']['line'])
add(W, 'Menu prompt', 'UI', 'prologue PRO_ASK', pro['PRO_ASK'])
for i, c in enumerate(pro['PRO_CHOICES']): add(W, 'He (answer ' + str(i + 1) + ')', 'choice', f'prologue PRO_CHOICES[{i}]', c)
for i, l in enumerate(pro['PRO_ANSWER']): add(W, 'Jessie (to answer ' + str(i + 1) + ')', 'dialogue', f'prologue PRO_ANSWER[{i}]', l['line'], 'Answer 2 uses the "liar" smirk picture')
for i, l in enumerate(pro['PRO_AFTER']): add(W, 'Jessie', 'dialogue', f'prologue PRO_AFTER[{i}]', l['line'])
# ---- launch
W = '19:59 The launch (desktop, boot, login)'
for i, (who, line) in enumerate(boys['FIRST_CHAT']): add(W, who + ' (the boys\' chat, phone)', 'boys chat', f'boys FIRST_CHAT[{i}]', line, 'The boys: lowercase, short, one idea a line. Never teach.')
W = '20:00 Let\'s go'
add(W, 'Phone button', 'UI', "phone.js pill", "Let's go")
add(W, 'Under the button', 'UI', 'phone.js hint', 'press to start the night')
add(W, 'Step (gold line)', 'tutorial', 'tutorial letsgo', "Press Let's go on your phone to start the night.", 'Gold line: 90 characters max. Keys as [Key].')
# ---- chapter 1
W = '20:00 Chapter 1: the raid'
add(W, 'His thought (story, page 1)', 'thought', 'tutorial tonight p1', "(I promised Jessie one hour of raiding. Then it's our time on the couch.)", 'His thoughts: in parentheses, 2 rows max a page, 3 pages max a story.')
add(W, 'His thought (story, page 2)', 'thought', 'tutorial tonight p2', "(Okay, I'm aiming for dungeon floor {floor} before nine. Let's go!)", '{floor} = tonight\'s target floor')
add(W, 'Her, through the door (her panel)', 'her line', 'tips her_show', tips['TIPS']['her_show']['text'])
add(W, 'Her panel status', 'her panel', 'herView idle', 'On the couch with her show.')
add(W, 'Step (gold line), town', 'tutorial', 'route portal', 'Click the cathedral to start the raid.', 'Route spec wording (O5). Built today: "Click the cathedral to join the raid."')
add(W, 'Mike (the boys\' chat), if he waits in town', 'boys chat', 'boys nudge', boys['BOYS_LINES']['nudge'][0][0][1])
for i, ex in enumerate(boys['BOYS_LINES']['invite']):
    for j, (who, line) in enumerate(ex): add(W, f'{who} (the raid invite, option {i + 1})', 'boys chat', f'boys invite[{i}][{j}]', line, 'One of the three exchanges is picked')
add(W, 'His thought (skills step)', 'thought', 'route skills', '(The party fights on its own. The big moves are mine.)')
add(W, 'Step (gold line), first fight', 'tutorial', 'route skills', "Press [1] to use Dutch's skill.", 'Built today: "They fight on their own. Skills are yours: press [1] or click."')
add(W, 'Step (gold line), first drop', 'tutorial', 'route loot', 'Click it, or press [Space], to pick it up.', 'Built today: "Click it, or press [Space]."')
add(W, 'Step (gold line), gear', 'tutorial', 'route gear', '{hero} can wear this. Right-click it to put it on.', '{hero} = the hero who can wear it')
add(W, 'Step (gold line), gear (the picked hero can\'t wear it)', 'tutorial', 'tutorial gear variant 2', '{hero} can wear this. Drag it onto {hero}.')
add(W, 'Step (gold line), first map', 'tutorial', 'route path', 'Pick where the party goes next. Hover a card to read it.')
add(W, 'Step (gold line), map with skulls', 'tutorial', 'tutorial path variant', 'Pick where the party goes. Skulls mark a dangerous floor.')
add(W, 'His thought (home step)', 'thought', 'route home', "(That's good stuff in the bag. I'd hate to lose it.)", 'New step (O5)')
add(W, 'Step (gold line), the portal home', 'tutorial', 'route home', 'Go home through the portal. What you bring home is banked: safe for good.', 'New step (O5). Keep the game\'s terms: banked.')
add(W, 'Step (gold line), town', 'tutorial', 'route merchant', 'Sell what nobody wears. Click the Merchant.', 'New step (O5)')
W = 'Any night: met moments'
for i, l in enumerate(['The boss winds up. Press [2]: Bash stops the blow.', 'The boss winds up. Press [1]: Taunt draws it to Dutch.', 'The boss winds up. Press [S]: Ward softens it.', 'The boss winds up a big blow. Brace for it.']):
    add(W, 'Step (gold line), first boss wind-up', 'tutorial', f'tutorial windup ({["Bash", "Taunt", "Ward", "none"][i]})', l, 'The line names the best answer he has bought')
add(W, 'Step (gold line), first rare drop that waits', 'tutorial', 'tutorial hold', 'Click it before the bar runs out.')
# ---- chapter 2
W = '21:00 Chapter 2: the lie'
add(W, 'Jessie (her window, desk)', 'her line', 'herType TURN_LINE', "It's nine. You said one hour.")
add(W, 'Jessie (said through the door)', 'her line', 'turn say', "Babe? It's nine. You said one hour.")
add(W, 'His answer 1 (button)', 'choice', 'herView turn pill 0', 'Done! Just work stuff now.', 'Button: short')
add(W, 'His answer 2 (button)', 'choice', 'herView turn pill 1', "Can't. The report's due.")
add(W, 'Jessie (her reply)', 'her line', 'turn REPLY_LINE', "Mhm. Don't stay up too late.")
for i, p in enumerate(["(Great. I just told Jessie I'm working. Not my proudest moment.)", "(But the boys are still down there. I'll keep raiding, and she can't catch me playing.)", "(Okay, I'm aiming for dungeon floor {floor} tonight. If she doesn't see me playing and I keep her happy, this will be a perfect night!)"]):
    add(W, f'His thought (story, page {i + 1})', 'thought', f'tutorial lie p{i + 1}', p, 'Page 3: the arrow on the raid\'s taskbar button' if i == 2 else '')
add(W, 'Step (gold line), Excel', 'tutorial', 'route cover', 'Type anything. Every cell pays real money.', 'Built today: "Your sales report. Type anything: it pays real money."')
add(W, 'Excel: Your job, step 1', 'UI', 'q4.js steps[0]', 'Type the sales: 3 keys')
add(W, 'Excel: Your job, step 2', 'UI', 'q4.js steps[1]', 'Sum each month: Space')
add(W, 'Excel: Your job, step 3', 'UI', 'q4.js steps[2]', 'Save the report: Ctrl+S')
add(W, 'Step (gold line), back', 'tutorial', 'route back', 'Press [Tab] to go back to the raid. Excel is your cover.')
# ---- chapter 3
W = '21:00+ Chapter 3: her'
add(W, 'Her panel', 'her panel', 'herView far', 'Footsteps... is she coming?')
add(W, 'His thought (footsteps step)', 'thought', 'route steps', "(She's coming!)")
add(W, 'Step (gold line), footsteps', 'tutorial', 'route steps', 'Press [Tab]. Excel hides the game.')
add(W, 'Her panel, at the door (first night only)', 'her panel', 'content VISIT_CUE.peek', content['VISIT_CUE']['peek'])
add(W, 'Her panel', 'her panel', 'herView hall (later nights)', 'Her shadow is at the door.')
add(W, 'Her panel', 'her panel', 'herView handle', 'The handle is turning!')
add(W, 'Her panel, she\'s in', 'her panel', 'herView in', '"Still working, babe?"')
add(W, 'Her panel, she believed it', 'her panel', 'herView in checked', 'She bought it.')
add(W, 'Feed, the first visit passed', 'her line', 'visits first peek', 'Peek passed. "Working hard? Cute."')
add(W, 'Lance (the boys\' chat), she saw Excel', 'boys chat', 'boys cleanTab', boys['BOYS_LINES']['cleanTab'][0][0][1])
add(W, 'Step (gold line), she left', 'tutorial', 'route clear', 'Press [Tab] to get back to the raid.')
add(W, 'His thought (listen step)', 'thought', 'tutorial listen', "(That's Jessie in the {room}. I can tell where she is by the sounds.)", '{room} = kitchen, living room, bathroom, bedroom, hallway')
for k, v in tips['END_HINT'].items(): add(W, f'Her panel, first night: the tell ({k})', 'her panel', f'tips END_HINT.{k}', v)
add(W, 'His thought (lean step 1)', 'thought', 'route lean1', "(She's on the couch. I could take a look.)", 'Moves to Monday with the route (O4)')
add(W, 'Step (gold line), lean 1', 'tutorial', 'route lean1', 'Hold your door open to lean in.')
add(W, 'Step (gold line), lean 2', 'tutorial', 'route lean2', 'Move the mouse to look around. Let go to play.')
add(W, 'Step (gold line), lean 3', 'tutorial', 'route lean3', "She's turning! Let go now.")
W = 'All night: her checks, her texts, the boys'
add(W, 'Lance? (Billy), she\'s on her way', 'boys chat', 'boys herVisit', boys['BOYS_LINES']['herVisit'][0][0][1])
add(W, 'Billy, you missed their call', 'boys chat', 'boys late', boys['BOYS_LINES']['late'][0][0][1])
for i, l in enumerate(content['PEEK_PASS']): add(W, 'Her, a check you passed', 'her line', f'content PEEK_PASS[{i}]', l)
for k, ls in content['CAUGHT_LINES'].items():
    for i, l in enumerate(ls): add(W, f'Her, caught, on her picture ({k})', 'her line', f'caughtShot CAUGHT_LINES.{k}[{i}]', l)
add(W, 'Feed, the night\'s first catch is forgiven', 'her line', 'visits caught safe', 'She sees the game. "Raid night? Fine. Just this once."')
add(W, 'Her panel, forgiven', 'her panel', 'herView forgiven', '"I know, I know. Raid night." She lets it go.')
add(W, 'Her panel, caught', 'her panel', 'herView caught', 'Caught.')
for i, l in enumerate(content['FAKEOUT_LINES']): add(W, 'Feed, a false alarm', 'feed', f'content FAKEOUT_LINES[{i}]', l)
add(W, 'Her panel', 'her panel', 'herView passing', 'She walked past. Phew.')
for i, l in enumerate(['She leans on the door frame, barefoot, watching you. "Nothing. Carry on."', '"Just checking on my nerd." She smiles and stays a moment.', 'She leans in the doorway, rubbing one foot against her calf. "...Hi."']):
    add(W, 'Feed, she only came to look', 'her line', f'visits lookOnly[{i}]', l)
add(W, 'Her panel, she only came to look', 'her panel', 'herView look', '"Nothing. Just looking at you."')
add(W, 'Her panel, you sat idle in Excel', 'her panel', 'herView idle excel', '"What are you working on?"')
add(W, 'Feed, your chair was empty, Excel up', 'her line', 'visits empty pass', 'She finds your chair empty. Excel is open. "Hm. Working, I guess."')
add(W, 'Feed, your chair was empty, game up', 'feed', 'visits empty caught', 'She finds your chair empty, and the game running.')
for i, t in enumerate(jess['LIFE_TEXTS']):
    if t.get('dog'): continue
    add(W, f'Her text (phone), while she does: {t["act"]}', 'her text', f'jessie LIFE_TEXTS[{i}]', t['line'], '1 or 2 a night, picked by what she is doing')
# ---- chapter 4
W = '00:00 Chapter 4: bedtime (new with the route, O4)'
add(W, 'His thought (story)', 'thought', 'route bed', '(She went to bed alone. I said one hour.)', 'New')
add(W, 'Her, through the door, if happy', 'her line', 'route bed line happy', "Night, babe. Don't stay up too late.", 'New')
add(W, 'Her, through the door, otherwise', 'her line', 'route bed line', 'Night.', 'New')
add(W, 'Step (gold line), the phone', 'tutorial', 'route phone', 'Your phone buzzed. Click it to pick it up.', 'New')
add(W, 'Her goodnight text, if happy (with the selfie)', 'her text', 'route goodnight', 'Night night ♡', 'New. The heart may not render mid-line yet')
add(W, 'Her goodnight text, otherwise', 'her text', 'route goodnight plain', 'Night.', 'New')
add(W, 'His thought (story, after the selfie)', 'thought', 'route selfie', "(She's adorable. I'm the worst. Okay. One more floor.)", 'New')
W = '00:45 to 01:00 The end of the night'
add(W, 'Feed', 'feed', 'night warnRun bed', '[Night] Bedtime at {time} tonight: the night ends then, your run banked.')
add(W, 'Feed', 'feed', 'night warnRun dawn', "[Night] Dawn in {n} minutes. This run isn't banked.")
add(W, 'Feed', 'feed', 'night warnRun plug', "[Her] She's close to pulling the plug. This run isn't banked.")
add(W, 'Billy (the boys\' chat), from 23:00', 'boys chat', 'boys raidLate', boys['BOYS_LINES']['raidLate'][0][0][1])
W = 'The morning after night 1'
for k, l in jess['MORNING_LINES'].items(): add(W, f'Jessie, morning ({k})', 'her line', f'jessie MORNING_LINES.{k}', l['line'], 'How the night ended picks it; first match wins')

wb = Workbook()
ws0 = wb.active; ws0.title = 'Read me'
readme = [
    'Night 1 text: every line the player reads on the first night, for Paweł to rewrite.',
    '',
    'How to use: write your version in the "Your text" column. Leave it empty to keep the current text. Add notes in "Notes".',
    'The build chat reads this sheet back and puts your words in the game (the route\'s Monday, O5, uses them).',
    '',
    'Tabs:',
    '  Night 1: the scripted night in play order (the opener, the steps, his thoughts, her lines and texts, the boys, the end, the morning).',
    '  Feed: messages in the feed from real life and the raid that can show on night 1 (pulled from the code, with file and line).',
    '  Party voices: the boys\' bubbles over the party in the dungeon (any night; source docs/design/party-lines.md).',
    '  Town chat: what other players say in town (any night; AoJ plays it straight: no jokes about real life).',
    '',
    'Current text: the route spec\'s start wording where the route changes a step (marked "route" in Code id), else the game as built (0.317.0).',
    'Slots in braces are filled by the game: {floor} tonight\'s floor, {hero} a hero\'s name, {room} her room, {time} the clock.',
    '',
    'Rules the game checks: no em dashes. Gold lines (tutorial) 90 characters at most, keys written as [Tab], [Space], [1].',
    'His thoughts sit in parentheses, 2 rows a page (about 60 characters a row), 3 pages a story at most.',
    'The boys type in lowercase, one idea a line, and never teach a mechanic. Her asides: 26 characters an answer.',
    '',
    'Not in here: item, enemy, skill and place names; tooltips and buttons; nights 2 to 7 (Tuesday on); week two (phone calls, Mom, boss).',
    'Lines that moved off Monday with the route (snack runs, chats, asides, the dog, the headset) are not listed either.',
]
for r in readme: ws0.append([r])
ws0.column_dimensions['A'].width = 130

def sheet(title, header, rows, widths):
    ws = wb.create_sheet(title)
    ws.append(header)
    for c in ws[1]: c.font = Font(bold=True)
    for r in rows: ws.append(list(r))
    for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
    ws.freeze_panes = 'A2'
    for row in ws.iter_rows(min_row=2):
        for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')
    return ws

H = ['#', 'When', 'Who / where', 'Kind', 'Current text', 'Your text', 'Notes, limits', 'Code id']
sheet('Night 1', H, [(i + 1, w, who, k, t, '', lim, id_) for i, (w, who, k, id_, t, lim) in enumerate(night)], [5, 26, 30, 11, 60, 60, 34, 24])

def clean(s):
    s = s.strip()
    if s.startswith('pick(['): return ' | '.join(clean(x) for x in re.findall(r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"|`[^`]*`", s))
    s = s[1:-1]
    s = s.replace("\\'", "'").replace('\\"', '"')
    return re.sub(r'\$\{[^}]*\}', '{…}', s)
RL = {'visits', 'night', 'launch', 'lean', 'goodwill', 'apartment', 'turn', 'texts', 'lifetexts', 'note', 'tips', 'peek', 'reallife', 'away'}
feed = []
for f, line, t in TOASTS:
    txt = clean(t)
    if len(txt) < 4: continue
    feed.append((f, line, txt))
feed.sort(key=lambda r: (0 if r[0] in RL else 1, r[0], r[1]))
sheet('Feed', ['#', 'Side', 'Current text', 'Your text', 'Notes', 'Code id'], [(i + 1, 'real life' if f in RL else 'the raid (AoJ: plays it straight)', t, '', '{…} is a number or name the game fills in', f'{f}.ts:{ln}') for i, (f, ln, t) in enumerate(feed)], [5, 18, 70, 60, 26, 18])

WHO = {'B': 'Billy (Hudzor)', 'M': 'Mike (Hixx)', 'L': 'Lance (Arkbishop)'}
pr = []
for who, trig, lines in D['party']['PARTY_ROWS']:
    for l in lines: pr.append((WHO[who], trig, l, '', 'party ROWS'))
for th in D['party']['PARTY_THREADS']:
    for k, (who, l) in enumerate(th['turns']): pr.append((WHO[who], th['trigger'] + f' (thread {th["id"]}, turn {k + 1})', l, '', 'party THREADS'))
sheet('Party voices', ['#', 'Who', 'When (trigger)', 'Current text', 'Your text', 'Source'], [(i + 1,) + r for i, r in enumerate(pr)], [5, 18, 30, 60, 60, 14])

tc = []
for l in D['town']['SINGLES']: tc.append((l['cat'], l.get('persona', ''), l['text'], '', ', '.join(l['where'])))
for th in D['town']['THREADS']:
    for k, l in enumerate(th['lines']): tc.append((th['cat'] + f' (thread, line {k + 1})', ', '.join(l.get('p', [])), l['text'], '', ', '.join(th['where'])))
sheet('Town chat', ['#', 'Topic', 'Who (persona)', 'Current text', 'Your text', 'Where'], [(i + 1,) + r for i, r in enumerate(tc)], [5, 22, 18, 50, 50, 22])
for ws in wb.worksheets[1:]:
    pass
wb.save('tools/night1-text/out/Night_1_text.xlsx')
print(len(night), len(feed), len(pr), len(tc))
