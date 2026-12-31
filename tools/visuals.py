"""Hero diagrams. Each one explains the service it sits on. Drawn on a 480 x 400 board, styled by svg.viz in site.css."""
from icons import body
def B(x, y, w, h, c='p', r=10): return f'<rect class="{c}" x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>'
def T(x, y, s, c='t', a=''): return f'<text class="{c}" x="{x}" y="{y}"{f" text-anchor={chr(34)}{a}{chr(34)}" if a else ""}>{s}</text>'
def M(x, y, s, c='t'): return T(x, y, s, c, 'middle')
def L(d, c='l'): return f'<path class="{c}" d="{d}"/>'
def C(x, y, r, c='n'): return f'<circle class="{c}" cx="{x}" cy="{y}" r="{r}"/>'
def I(n, x, y, s=22, c='i'): return f'<svg class="{c}" x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 24 24">{body(n)}</svg>'
def node(x, y, w, icon, label, sub='', c='p', h=0):
    """box with an icon on the left and one or two lines of text"""
    h = h or (58 if sub else 44); d = 'd' if c == 'w' else ''
    s = B(x, y, w, h, c) + I(icon, x + 12, y + h / 2 - 10, 20, 'i ' + ('ib' if d else 'ic2'))
    if sub: return s + T(x + 42, y + h / 2 - 3, label, 't b' + d) + T(x + 42, y + h / 2 + 15, sub, 't s' + d)
    return s + T(x + 42, y + h / 2 + 5, label, 't b' + d)
def tick(x, y, c='ok'): return C(x, y, 9, c) + L(f'M{x-4} {y}l3 3 5-6', 'tk')
def svg(inner, label, c='', w=480, h=400):
    return f'<svg class="viz {c}" viewBox="0 0 {w} {h}" role="img" aria-label="{label}">{inner}</svg>'

V = {}
# ---------- Advise ----------
s = B(56, 24, 400, 320, 'w', 14)
s += B(262, 40, 178, 140, 'zone', 8) + L('M256 40V328M72 184H440', 'ax') 
s += M(351, 62, 'Pilot first', 't bd') + M(164, 62, 'Plan with care', 't sd') + M(164, 318, 'Leave for now', 't sd') + M(351, 318, 'Quick help', 't sd')
s += ''.join(C(x, y, r, c) for x, y, r, c in [(312, 104, 13, 'nb'), (382, 90, 10, 'nt'), (346, 146, 8, 'nb'), (150, 110, 11, 'ng'), (208, 142, 8, 'ng'), (122, 238, 7, 'ng'), (196, 268, 9, 'ng'), (304, 236, 9, 'ng'), (396, 262, 7, 'ng')])
s += L('M196 268C230 236 262 190 306 116', 'fl') 
s += f'<g transform="rotate(-90 34 184)">{M(34, 188, "Business value", "t s")}</g>' + M(256, 372, 'Ease of delivery', 't s') + L('M34 116V60m-5 6 5-6 5 6', 'l') + L('M322 368h60m-6-5 6 5-6 5', 'l')
V['ai-transformation-advisory'] = svg(s, 'A matrix that sorts AI ideas by business value and ease of delivery. High-value, easy ideas are piloted first.')

import math
def ring(cx, cy, r, items, center, c2):
    out = C(cx, cy, r, 'ring') + C(cx, cy, r, 'ringf')
    for k, (ico, lab) in enumerate(items):
        a = -math.pi / 2 + k * 2 * math.pi / len(items); x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        out += C(round(x, 1), round(y, 1), 27, 'nw') + I(ico, round(x - 12, 1), round(y - 12, 1), 24, 'i ib')
        ly = y - 38 if math.sin(a) < -.9 else y + 47
        out += M(round(x, 1), round(ly, 1), lab, 't b')
    return out + center + c2
s = ring(240, 206, 128, [('list-checks', 'Register'), ('gauge', 'Assess risk'), ('user-check', 'Approve'), ('activity', 'Monitor'), ('power', 'Change or retire')],
         C(240, 206, 60, 'pc') + I('user-round', 226, 170, 28, 'i ic2'), M(240, 220, 'Named owner', 't b') + M(240, 238, 'at every step', 't s'))
V['ai-governance'] = svg(s, 'The AI lifecycle as a loop: register, assess risk, approve, monitor, then change or retire. A named owner is accountable at every step.')

s = B(40, 34, 300, 322, 'w', 14) + T(62, 68, 'Evidence for the audit', 't bd')
for k, (ic_, lab, ok) in enumerate([('key-round', 'Who can use the AI', 1), ('shield-alert', 'Prompt attack tests', 1), ('scroll-text', 'Activity logs', 1), ('building-2', 'Supplier checks', 0), ('siren', 'Incident plan', 0)]):
    y = 88 + k * 51
    s += L(f'M62 {y}H318', 'rl') + I(ic_, 62, y + 15, 20, 'i ib') + T(94, y + 31, lab, 't td') + (tick(308, y + 26) if ok else C(308, y + 26, 9, 'gap'))
s += B(314, 128, 142, 134, 'p2', 14) + I('shield-check', 361, 146, 48, 'i ic2 thin') + M(385, 220, 'Gaps closed', 't b') + M(385, 240, 'before the audit', 't s')
V['ai-security-audit-readiness'] = svg(s, 'An evidence checklist for an AI security audit. Three items are in place and two gaps are marked to close before the audit.')

s = node(20, 171, 142, 'briefcase-business', 'Your service', 'keeps running', 'w')
for k, (ic_, lab, sub, c) in enumerate([('brain-circuit', 'Main AI model', 'has failed', 'px'), ('repeat-2', 'Backup model', 'takes over', 'p on'), ('workflow', 'Rules and runbooks', 'handle routine work', 'p'), ('user-check', 'A person', 'decides the rest', 'p')]):
    y = 34 + k * 86; s += L(f'M162 200C216 200 206 {y+29} 262 {y+29}', 'lx' if k == 0 else 'fl on' if k == 1 else 'l') + node(262, y, 198, ic_, lab, sub, c)
s += C(212, 124, 13, 'bad') + L('M207 119l10 10m0-10-10 10', 'tk')
V['ai-resilience-review'] = svg(s, 'A service whose main AI model has failed. A backup model takes over, with rules, runbooks and people behind it.')

s = node(20, 40, 150, 'users', 'Your customer', 'and your staff', 'w') + node(20, 296, 150, 'file-check-2', 'Notice, consent', 'and their rights', 'p')
s += L('M95 98V296', 'fl on') + node(196, 168, 128, 'bot', 'AI tool', 'one purpose', 'w') + L('M95 197H196', 'fl on')
for k, (i_, a, b) in enumerate([('server', 'AI vendor', 'on contract'), ('lock', 'Security', 'safeguards'), ('trash-2', 'Erasure', 'when done')]):
    y = 40 + k * 128; s += L(f'M324 197C344 197 336 {y+29} 352 {y+29}', 'l') + node(352, y, 122, i_, a, b, 'p')
V['dpdp-ai-compliance'] = svg(s, 'How personal data moves: from customers and staff, with notice and consent, into an AI tool, then to a vendor under contract, with security safeguards and erasure.')

# ---------- Transform ----------
s = ''
for k, (i_, t) in enumerate([('server', 'Servers'), ('app-window', 'Apps'), ('network', 'Network'), ('ticket', 'Tickets')]):
    x = 20 + k * 113; s += B(x, 24, 101, 62) + I(i_, x + 40, 34, 20, 'i ic2') + M(x + 50, 74, t, 't s') + L(f'M{x+50} 86C{x+50} 118 240 104 240 132', 'fl')
s += B(96, 132, 288, 72, 'w', 12) + I('brain-circuit', 114, 153, 30, 'i ib') + T(158, 164, 'One view of operations', 't bd') + T(158, 184, 'signals linked, causes suggested', 't sd') + L('M240 204V236', 'fl on')
for k, (i_, a, b) in enumerate([('user-check', 'Decide', 'A person approves'), ('zap', 'Act', 'Automation runs'), ('trending-up', 'Improve', 'Results measured')]):
    x = 20 + k * 151; s += B(x, 236, 138, 104, 'p on' if k == 1 else 'p') + I(i_, x + 14, 250, 24, 'i ic2') + T(x + 14, 298, a, 't b') + T(x + 14, 318, b, 't s') + (L(f'M{x+138} 288h13', 'l') if k < 2 else '')
s += L('M389 340v24H89v-18m-5 6 5-6 5 6', 'l dash')
V['intelligent-it-operations'] = svg(s, 'Signals from servers, apps, network and tickets come into one view of operations. A person decides, automation acts and results are measured, then the loop repeats.')

s = ''; import random; R = random.Random(7)
for k in range(15):
    y = 34 + k * 24; x = 24 + R.randint(0, 60); hot = k in (3, 6, 7, 11)
    s += C(x, y, 5 if hot else 4, 'nc' if hot else 'ng2') + L(f'M{x+8} {y}C170 {y} 150 200 206 200', 'fl on' if hot else 'l faint')
s += C(236, 200, 42, 'pc') + I('git-merge', 221, 176, 30, 'i ic2') + M(236, 224, 'Link', 't s') + L('M278 200H306', 'fl on')
s += B(306, 112, 160, 176, 'w', 14) + T(324, 142, '1 incident', 't bd') + T(324, 162, 'not 15 alerts', 't sd') + L('M306 178H466', 'rl')
for k, t in enumerate(['Likely cause', 'Who to call', 'What to try']): s += C(332, 202 + k * 28, 4, 'nb') + T(346, 207 + k * 28, t, 't td')
V['aiops-consulting'] = svg(s, 'Fifteen separate alerts are linked into one incident that shows a likely cause, who to call and what to try.')

s = B(20, 30, 440, 320, 'w', 14) + T(42, 62, 'Disk use on a key server', 't bd')
s += L('M42 122H438', 'thr') + T(42, 114, 'Limit', 't sr') + L('M42 306H438', 'rl')
s += L('M42 282L72 276 102 281 132 262 162 268 192 248 222 252 252 232', 'chart') + L('M252 232L438 96V178Z', 'cone') + L('M252 232L438 128', 'chartf')
s += L('M252 84V306', 'now') + T(244, 326, 'Today', 't sd', 'end') + C(252, 232, 6, 'nb') + B(272, 248, 152, 44, 'tip', 8) + T(284, 267, 'Warn the team now', 't b') + T(284, 283, 'before the limit', 't s')
V['machine-learning-it-operations'] = svg(s + M(240, 380, 'Illustration, not measured data', 't s'), 'Illustration of a forecast: disk use climbs towards its limit, and the team is warned today, before the limit is reached.')

s = ''
for k, t in enumerate(['Reset my password', 'VPN will not connect', 'Payroll site is down']):
    y = 50 + k * 112; s += B(16, y, 168, 60, 'w') + I('ticket', 28, y + 20, 20, 'i ib') + T(56, y + 35, t, 't sd2') + L(f'M184 {y+30}C214 {y+30} 204 192 222 192', 'fl')
s += C(254, 192, 34, 'pc') + I('sparkles', 240, 178, 28, 'i ic2')
for k, (i_, a, b, c) in enumerate([('circle-check', 'Answered', 'simple requests', 'p on'), ('users', 'Right team', 'first time', 'p'), ('phone-call', 'A person', 'urgent, always', 'p')]):
    y = 51 + k * 112; s += L(f'M288 192C310 192 298 {y+29} 322 {y+29}', 'fl on' if k == 0 else 'fl') + node(322, y, 144, i_, a, b, c)
V['ai-for-itsm'] = svg(s, 'Three tickets are read by AI. A simple request is answered, a fault goes to the right team, and an urgent ticket always goes to a person.')

s = B(20, 30, 440, 340, 'w', 14) + B(20, 30, 440, 46, 'bar', 14) + B(20, 56, 440, 20, 'bar', 0) + T(42, 59, 'New laptop request', 't b')
for k, (i_, a, b) in enumerate([('mouse-pointer-click', 'Request raised in the catalogue', 'by the employee'), ('user-check', 'Manager approves', 'one click, on any device'), ('workflow', 'Flow runs by itself', 'order, asset record, access'), ('circle-check', 'Closed and measured', 'time from request to delivery')]):
    y = 94 + k * 68; s += (L(f'M62 {y+44}v24', 'fld') if k < 3 else '') + C(62, y + 22, 21, 'nbs' if k != 2 else 'nts') + I(i_, 52, y + 12, 20, 'i ib' if k != 2 else 'i it') + T(98, y + 18, a, 't bd') + T(98, y + 37, b, 't sd')
s += B(352, 226, 96, 30, 'chip', 8) + M(400, 246, 'Automated', 't st')
V['servicenow-automation'] = svg(s, 'A laptop request in ServiceNow: raised in the catalogue, approved by a manager, fulfilled by an automated flow, then closed and measured.')

s = ''
for k, (i_, a, b) in enumerate([('siren', 'Incident', 'Restore service'), ('search', 'Problem', 'Find the cause'), ('git-pull-request-arrow', 'Change', 'Fix it safely')]):
    x = 18 + k * 154; s += B(x, 64, 136, 132, 'w', 12) + C(x + 34, 98, 20, 'nbs') + I(i_, x + 24, 88, 20, 'i ib') + T(x + 16, 146, a, 't bd') + T(x + 16, 168, b, 't sd') + (L(f'M{x+136} 130h18m-6-5 6 5-6 5', 'l on') if k < 2 else '')
s += L('M394 196v42H86v-34m-5 6 5-6 5 6', 'fl') + B(158, 222, 164, 32, 'p2', 8) + M(240, 243, 'Fewer repeat incidents', 't s')
s += B(18, 290, 444, 66, 'p', 12) + I('scale', 36, 311, 24, 'i ic2') + T(74, 319, 'Governance', 't b') + T(74, 338, 'owners, service levels and one escalation path', 't s') + T(18, 42, 'Service management that holds under pressure', 't s')
V['itil-governance'] = svg(s, 'Incident, problem and change linked in a loop, so causes are fixed and fewer incidents repeat. Governance sits beneath with owners, service levels and one escalation path.')

# ---------- Deliver ----------
s = B(16, 30, 448, 330, 'w', 14)
for k, t in enumerate(['Plan', 'Build', 'Go live', 'Steady']): s += M(178 + k * 78, 62, t, 't sd') + L(f'M{140+k*78} 76V340', 'rl')
for k, (t, x, w, c) in enumerate([('Governance', 144, 300, 'g1'), ('Design', 144, 92, 'g2'), ('Migration', 214, 112, 'g2'), ('Handover', 296, 78, 'g3'), ('Hypercare', 340, 72, 'g3')]):
    y = 88 + k * 50; s += T(34, y + 21, t, 't td') + B(x, y, w, 30, c, 6)
s += L('M334 76V340', 'now') + f'<rect class="ms" x="326" y="68" width="16" height="16" transform="rotate(45 334 76)"/>'
V['transformation-delivery'] = svg(s, 'A programme roadmap with governance, design, migration, handover and hypercare running through plan, build, go-live and steady state.')

s = T(18, 40, 'One standard in every account', 't b')
for k, (t, v) in enumerate([('A', 132), ('B', 84), ('C', 156), ('D', 104)]):
    x = 30 + k * 110; s += B(x, 78, 90, 222, 'p', 12) + B(x + 16, 270 - v, 26, v, 'gb', 5) + B(x + 48, 126, 26, 144, 'gt', 5) + M(x + 45, 290, 'Account ' + t, 't s')
s += L('M18 126H466', 'std') + C(34, 344, 6, 'gb') + T(48, 349, 'Today, each on its own way', 't s') + C(262, 344, 6, 'gt') + T(276, 349, 'Shared service standard', 't s') + M(240, 382, 'Illustration, not measured data', 't s')
V['managed-services-transformation'] = svg(s, 'Illustration: four accounts that perform unevenly today are brought up to one shared service standard.')

s = node(20, 40, 170, 'building-2', 'Head office', 'strategy and budget', 'w', 66) + node(290, 40, 170, 'map-pin-house', 'Your centre', 'people and services', 'w', 66) + L('M190 62h94m-6-5 6 5-6 5M290 86h-94m6-5-6 5 6 5', 'l on')
s += B(20, 140, 440, 118, 'p', 12) + T(38, 166, 'Operating model', 't b')
for k, (i_, t) in enumerate([('users', 'Roles'), ('scale', 'Governance'), ('cpu', 'AI and tools'), ('shield-check', 'Security')]): x = 38 + k * 104; s += B(x, 180, 94, 60, 'p2', 8) + I(i_, x + 37, 188, 20, 'i ic2') + M(x + 47, 228, t, 't s')
for k, t in enumerate(['Build', 'Operate', 'Transfer']): x = 20 + k * 150; s += L(f'M{x} 292h126l14 26-14 26H{x}l14-26z' if k else f'M{x+8} 292h118l14 26-14 26H{x+8}q-8 0-8-8v-36q0-8 8-8z', ['ch1', 'ch2', 'ch3'][k]) + M(x + 72, 323, t, 't b')
V['gcc-setup-operating-model'] = svg(s, 'Head office and the capability centre share an operating model covering roles, governance, AI and tools, and security, through build, operate and transfer.')

# ---------- Company pages ----------
s = ''
hub = [(6, 44, 'server', 'Systems', 'metrics and logs'), (6, 171, 'ticket', 'Service desk', 'tickets, changes'), (6, 298, 'database', 'Knowledge', 'runbooks, policies'), (400, 44, 'user-check', 'People', 'approve what matters'), (400, 171, 'zap', 'Automation', 'acts within limits'), (400, 298, 'trending-up', 'Outcomes', 'before and after')]
for k, (x, y, i_, a, b) in enumerate(hub):
    left = x < 200
    s += L(f'M170 {y+29}C210 {y+29} 196 200 226 200' if left else f'M354 200C384 200 370 {y+29} 400 {y+29}', 'fl on' if k in (1, 4) else 'fl') + node(x, y, 164 if left else 184, i_, a, b, 'p')
s += L('M290 24v24M290 352v24', 'l') + C(290, 200, 118, 'halo') + C(290, 200, 92, 'halo2') + B(224, 134, 132, 132, 'core', 26) + I('brain-circuit', 266, 154, 48, 'i iw thin') + M(290, 228, 'Governed AI', 't b') + M(290, 247, 'linked and watched', 't s')
s += B(206, 4, 168, 34, 'p2', 8) + I('shield-check', 218, 12, 18, 'i ic2') + T(244, 26, 'Rules and owners', 't s') + B(206, 362, 168, 34, 'p2', 8) + I('life-buoy', 218, 370, 18, 'i ic2') + T(244, 384, 'Runs if AI is off', 't s')
V['index'] = svg(s, 'An enterprise technology ecosystem. Systems, the service desk and knowledge feed governed AI in the centre. People approve, automation acts and outcomes are measured. Rules and owners sit above, and a plan to run without AI sits below.', 'eco', 586, 400)

s = B(140, 28, 200, 58, 'w', 12) + M(240, 63, 'What is your question?', 't bd')
for k, (i_, a, b, c) in enumerate([('compass', 'Advise', 'Which AI, and how?', 'p'), ('activity', 'Transform', 'How do we run IT better?', 'p'), ('flag', 'Deliver', 'Who gets it live?', 'p')]):
    x = 14 + k * 156; s += L(f'M240 86C240 130 {x+70} 110 {x+70} 150', 'fl on' if k == 0 else 'fl') + B(x, 150, 140, 122, 'p on' if k == 0 else 'p', 12) + C(x + 34, 184, 20, 'pc') + I(i_, x + 24, 174, 20, 'i ic2') + T(x + 14, 228, a, 't b') + T(x + 14, 250, b, 't xs') + L(f'M{x+70} 272C{x+70} 306 240 296 240 326', 'l')
s += B(120, 326, 240, 46, 'p2', 10) + M(240, 354, 'One service and one measure', 't b')
V['start-here'] = svg(s, 'Your question leads to one of three pillars, Advise, Transform or Deliver, and then to one service and one measure.')

s = ''
for k, (i_, a, b) in enumerate([('circle-help', 'Problem', 'What was going wrong'), ('route', 'Approach', 'What we changed, and why'), ('layers', 'Architecture', 'How the parts connect'), ('chart-line', 'Outcome', 'The figure, before and after')]):
    y = 22 + k * 92; x = 30 + k * 28; s += (L(f'M{x+34} {y+68}v24', 'fl on') if k < 3 else '') + B(x, y, 330, 68, 'w' if k == 3 else 'p', 12) + C(x + 36, y + 34, 21, 'nbs' if k == 3 else 'pc') + I(i_, x + 25, y + 23, 22, 'i ib' if k == 3 else 'i ic2') + T(x + 74, y + 30, a, 't b' + ('d' if k == 3 else '')) + T(x + 74, y + 50, b, 't s' + ('d' if k == 3 else ''))
V['case-studies'] = svg(s, 'Every case study follows the same path: problem, approach, architecture and outcome.')

s = ''
for k, (i_, a, b) in enumerate([('mail', 'You write to us', 'Tell us where it hurts most'), ('message-square-reply', 'We reply by email', 'With questions or a next step'), ('calendar-check', 'We talk for 30 minutes', 'Free, and with no obligation')]):
    y = 40 + k * 112; s += (L(f'M74 {y+80}v32', 'fl on') if k < 2 else '') + B(30, y, 390, 80, 'w' if k == 2 else 'p', 14) + C(74, y + 40, 23, 'nbs' if k == 2 else 'pc') + I(i_, 62, y + 28, 24, 'i ib' if k == 2 else 'i ic2') + T(116, y + 36, a, 't b' + ('d' if k == 2 else '')) + T(116, y + 57, b, 't s' + ('d' if k == 2 else ''))
V['contact'] = svg(s, 'What happens next: you write to us, we reply by email, then we talk for 30 minutes, free.')

s = ''
pts = [(240, 196, 46, 'Insights'), (92, 84, 34, 'Strategy'), (388, 88, 34, 'AIOps'), (70, 286, 34, 'ITSM'), (236, 344, 34, 'Security'), (404, 292, 34, 'Agents')]
for x, y, r, t in pts[1:]: s += L(f'M240 196L{x} {y}', 'fl')
s += L('M92 84L388 88 404 292 236 344 70 286Z', 'l faint')
for (x, y, r, t), i_ in zip(pts, ['lightbulb', 'compass', 'activity', 'headset', 'shield-check', 'bot']): s += C(x, y, r, 'nw' if r > 40 else 'pc') + I(i_, x - 13, y - 13, 26, 'i ib' if r > 40 else 'i ic2') + (M(x, y + r + 20, t, 't b') if r < 40 else '')
V['blog'] = svg(s, 'Topics covered: strategy, AIOps, ITSM, security and AI agents.')

s = ''
for k, (i_, a, b) in enumerate([('lightbulb', 'Idea', 'a real delivery problem'), ('hammer', 'Build', 'a small working tool'), ('eye', 'Share', 'in public, with its limits')]): y = 44 + k * 108; s += (L(f'M74 {y+78}v30', 'fl') if k < 2 else '') + B(30, y, 330, 78, 'p', 14) + C(74, y + 39, 23, 'pc') + I(i_, 62, y + 27, 24, 'i ic2') + T(114, y + 35, a, 't b') + T(114, y + 56, b, 't s')
s += L('M360 299h50V83h-44m6-5-6 5 6 5', 'l dash')
V['experiments'] = svg(s, 'How experiments work: an idea, a small build, then sharing it in public with its limits, and round again.')

s = node(20, 171, 140, 'app-window', 'Your link', '', 'p', 58) + L('M160 200h58M262 200h58', 'l dash') + C(240, 200, 20, 'bad') + L('M232 192l16 16m0-16-16 16', 'tk') + node(320, 171, 140, 'file-x-2', 'No page', '', 'p', 58)
V['404'] = svg(s, 'A broken link', '', 480, 400)

def topics(title, names, foot):
    """checks: the real question topics of that check, straight from the page"""
    n = min(len(names), 8); h = 44 if n > 6 else 50; H = 86 + n * h
    y0 = (400 - H) / 2; s = B(50, y0, 380, H, 'w', 14) + T(74, y0 + 34, title, 't bd') + T(406, y0 + 34, foot, 't sd', 'end')
    for k, t in enumerate(names[:n]):
        y = y0 + 54 + k * h; s += L(f'M74 {y}H406', 'rl') + T(74, y + h / 2 + 5, t, 't td') + ''.join(C(406 - 7 - j * 20, y + h / 2, 6, 'pip') for j in range(4))
    return svg(s, f'What the check covers: {", ".join(names)}.')

def mode(kind):
    """AI on, degraded, off: which route carries the work"""
    on = dict(on=(1, 0, 0), deg=(2, 1, 1), off=(3, 1, 1))[kind]
    rows = [('brain-circuit', 'AI model'), ('workflow', 'Rules and runbooks'), ('user-check', 'People')]
    s = ''
    for k, (i_, t) in enumerate(rows):
        y = 14 + k * 58; st = on[k]
        c = {0: 'p idle', 1: 'p on', 2: 'p warn', 3: 'px'}[st]
        s += B(8, y, 172, 44, c, 8) + I(i_, 20, y + 12, 20, 'i ic2') + T(50, y + 27, t, 't s' if st in (0, 3) else 't b2')
        s += L(f'M180 {y+22}C214 {y+22} 206 94 240 94', {0: 'l faint', 1: 'fl on', 2: 'fl wn', 3: 'lx'}[st])
    s += B(240, 64, 92, 60, 'w', 10) + M(286, 90, 'Service', 't bd') + C(262, 107, 4, 'okd') + T(271, 111, 'Running', 't stg')
    lab = dict(on='AI on: the AI model carries the work and the service is running.', deg='AI degraded: a fallback model, rules and people share the work and the service is running.', off='AI off: rules, runbooks and people carry the work and the service is running.')[kind]
    return svg(s, lab, 'mv', 340, 188)

s = ''
for k, (i_, a, b) in enumerate([('server-cog', 'Operator', 'ran enterprise IT operations'), ('messages-square', 'Advisor', 'helps leaders decide what to do'), ('hammer', 'Builder', 'makes working accelerators')]):
    x = 26 + k * 58; y = 40 + k * 112; s += (L(f'M{x+44} {y+80}v32', 'fl on') if k < 2 else '') + B(x, y, 310, 80, 'w' if k == 2 else 'p', 14) + C(x + 44, y + 40, 23, 'nbs' if k == 2 else 'pc') + I(i_, x + 32, y + 28, 24, 'i ib' if k == 2 else 'i ic2') + T(x + 86, y + 36, a, 't b' + ('d' if k == 2 else '')) + T(x + 86, y + 57, b, 't s' + ('d' if k == 2 else ''))
V['about'] = svg(s, 'The founder’s path: operator, then advisor, then builder.')
