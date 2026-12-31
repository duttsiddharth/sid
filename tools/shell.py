"""One header and one footer for every page. Change them here, then run: python3 tools/shell.py (needs LUCIDE set to a lucide icon folder)."""
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from icons import ic
CAL = 'https://calendly.com/dutt-siddharth/free-30-min-consultation?utm_source=website&amp;utm_medium={m}&amp;utm_campaign={c}'
LI = 'https://www.linkedin.com/company/sd-advisory-consulting/'
LS = 'M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.500 2zM8 19H5V8h3zM6.500 6.250A1.750 1.750 0 1 1 8.250 4.500 1.750 1.750 0 0 1 6.500 6.250zM19 19h-3v-5.500c0-1.400-.500-2.200-1.600-2.200a1.700 1.700 0 0 0-1.600 1.200 2 2 0 0 0-.100.800V19h-3V8h3v1.300A3 3 0 0 1 15.400 7.800c2 0 3.600 1.300 3.600 4.200z'
LIN = f'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><path d="{LS}"/></svg>'
ADV = ['ai-transformation-advisory', 'ai-governance', 'ai-security-audit-readiness', 'ai-resilience-review', 'dpdp-ai-compliance', 'sample-dpdp-report']
OPS = ['intelligent-it-operations', 'aiops-consulting', 'machine-learning-it-operations', 'ai-for-itsm', 'servicenow-automation']
DEL = ['transformation-delivery', 'managed-services-transformation', 'gcc-setup-operating-model', 'itil-governance']
PRO = ['solution-smartdesk', 'smartdesk', 'solution-ai-incident-copilot', 'solution-enterprise-ai-assistant', 'solution-auditor-it', 'ai-resilience-by-design', 'ai-audit-register', 'auditor-it-controls', 'auditor-it-details', 'auditor-it-guide', 'auditor-it-try', 'accelerators']
IND = ['industries', 'industry-banking-financial-services', 'industry-telecom', 'industry-it-technology-services', 'industry-manufacturing', 'industry-healthcare', 'for-cios', 'for-ctos', 'for-it-operations-leaders', 'for-gcc-leaders']
TAG = 'Intelligent Enterprise. Resilient Operations.'
def l(ico, href, t, s): return (ico, href, t, s)
def logo(n): return f'img/logos/{n}-on-light.svg'  # products show their wordmark in the menu, the name stays as alt text
def ratio(p):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); w, h = map(float, re.search(r'viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"', open(f'{root}/{p}').read()).groups()); return w / h
MENU = [
 ('Services', 'services', ['services'] + ADV + OPS + DEL, 'c3s', [
   ('Enterprise AI Advisory &amp; Governance', [l('compass', 'ai-transformation-advisory.html', 'Enterprise AI Advisory', 'Strategy, roadmap and architecture'), l('scale', 'ai-governance.html', 'AI Governance', 'Owners, rules and risk levels'), l('shield-check', 'ai-security-audit-readiness.html', 'AI Security &amp; Audit Readiness', 'Evidence before the auditor asks'), l('life-buoy', 'ai-resilience-review.html', 'AI Resilience Review', 'What runs when the AI doesn’t'), l('file-lock-2', 'dpdp-ai-compliance.html', 'DPDP Compliance for AI', 'Personal data in your AI tools')]),
   ('Intelligent IT Operations', [l('activity', 'intelligent-it-operations.html', 'Intelligent IT Operations', 'The full operations picture'), l('radar', 'aiops-consulting.html', 'AIOps', 'Fewer alerts, faster fixes'), l('ticket-check', 'ai-for-itsm.html', 'AI-powered ITSM', 'An intelligent service desk'), l('chart-line', 'machine-learning-it-operations.html', 'Predictive Operations', 'Warnings before the outage'), l('workflow', 'servicenow-automation.html', 'Workflow Automation', 'More from ServiceNow')]),
   ('Enterprise Transformation &amp; Delivery', [l('flag', 'transformation-delivery.html', 'Enterprise Transformation', 'Programmes, transition and go-live'), l('building-2', 'gcc-setup-operating-model.html', 'GCC Transformation', 'Captive, managed or BOT'), l('handshake', 'managed-services-transformation.html', 'Managed Services', 'One standard in every account'), l('list-checks', 'itil-governance.html', 'ITSM &amp; ITIL Governance', 'Processes that hold under pressure')])],
   ('Not sure yet?', [('services.html', 'Compare all services'), ('assessment.html', 'AI readiness assessment'), ('aiops-check.html', 'AIOps maturity assessment'), ('it-operations-assessment.html', 'IT operations assessment')])),
 ('Solutions', 'solutions', PRO, 'c2s', [
   ('Signature framework', [l(logo('ai-resilience-by-design'), 'ai-resilience-by-design.html', 'AI Resilience by Design', 'AI on, degraded and off'), l('toggle-right', 'ai-resilience/', 'Interactive model', 'Switch the AI off and watch')]),
   ('Accelerators', [l(logo('smartdesk'), 'solution-smartdesk.html', 'SmartDesk', 'AI triage for support tickets'), l(logo('ai-incident-co-pilot'), 'solution-ai-incident-copilot.html', 'AI Incident Co-Pilot', 'Help during major incidents'), l(logo('enterprise-ai-assistant'), 'solution-enterprise-ai-assistant.html', 'Enterprise AI Assistant', 'Answers from your documents'), l(logo('auditor-it'), 'solution-auditor-it.html', 'AUDITOR-IT', 'Test controls on every record'), l(logo('ai-audit-register'), 'ai-audit-register.html', 'AI Audit Register', 'List and score every AI system')])],
   ('See for yourself', [('accelerators.html', 'Compare all solutions'), ('smartdesk.html', 'Try SmartDesk'), ('auditor-it-try.html', 'Try AUDITOR-IT'), ('accelerators.html#labels', 'What the labels mean')])),
 ('Industries', 'industries', IND, 'c2s', [
   ('By industry', [l('landmark', 'industry-banking-financial-services.html', 'Banking &amp; Financial Services', 'Regulated, always on'), l('radio-tower', 'industry-telecom.html', 'Telecom', 'Many regions, many vendors'), l('server-cog', 'industry-it-technology-services.html', 'IT &amp; Technology Services', 'Service levels as the product'), l('factory', 'industry-manufacturing.html', 'Manufacturing', 'IT that keeps the line moving'), l('heart-pulse', 'industry-healthcare.html', 'Healthcare', 'Systems that care depends on')]),
   ('By role', [l('briefcase-business', 'for-cios.html', 'CIOs', 'Value, risk and the board'), l('network', 'for-ctos.html', 'CTOs', 'Architecture you can change'), l('monitor-check', 'for-it-operations-leaders.html', 'IT Operations Leaders', 'Fewer incidents, calmer nights'), l('building-2', 'for-gcc-leaders.html', 'GCC &amp; Large Enterprise Leaders', 'From cost centre to capability')])],
   ('Next step', [('industries.html', 'All industries'), ('executive-consultation.html', 'Executive consultation')])),
 ('Insights', 'insights', ['blog', 'whitepapers', 'case-studies', 'case-study-sla-transformation'], 'c2s', [
   ('Read', [l('book-open', 'blog.html', 'Articles', 'AI, AIOps, ITSM and resilience'), l('file-text', 'whitepapers.html', 'Whitepapers', 'Three papers, free to download'), l('trending-up', 'case-studies.html', 'Case Studies', 'Evidence, labelled for what it is')]),
   ('Assess', [l('gauge', 'assessment.html', 'AI Readiness Assessment', 'Five questions and a score'), l('radar', 'aiops-check.html', 'AIOps Maturity Assessment', 'Six questions and a score'), l('sliders-horizontal', 'it-operations-assessment.html', 'IT Operations Assessment', 'Six questions and a score')])],
   ('Read next', [('insights/ai-resilience-what-keeps-running-when-the-ai-fails.html', 'What keeps running when the AI fails?'), ('assessment.html#all-checks', 'All free checks')])),
 ('About', 'about', ['about', 'founder', 'experiments'], 'c1', [
   ('', [l('building-2', 'about.html', 'About SD Advisory', 'What we do and how we work'), l('user-round', 'founder.html', 'Founder', 'Operator. Advisor. Builder.'), l('hammer', 'experiments.html', 'Built in Public', 'Prototypes and experiments')])], None),
 ('Contact', 'contact', ['contact', 'executive-consultation'], 'c1', [
   ('', [l('calendar-check', 'executive-consultation.html', 'Executive Consultation', 'Thirty minutes, free'), l('mail', 'contact.html#send', 'Send a message', 'Replies come by email'), l('LI', LI, 'SD Advisory on LinkedIn', 'Company page')])], None),
]
def nav(page, pre=''):
    camp = 'home' if page == 'index' else page.split('/')[-1]
    def u(h): return CAL.format(m='menu', c=camp) if h == 'CAL' else h if h.startswith('http') else pre + h
    def at(h): return ' target="_blank" rel="noopener"' if h == 'CAL' or h.startswith('http') else ' aria-current="page"' if h == page + '.html' else ''
    out = []
    for name, id_, pages, cls, groups, side in MENU:
        cur = page in pages or (id_ == 'insights' and page.startswith('insights/')) or (id_ == 'insights' and page != 'case-studies' and page.endswith(('-check', 'assessment')))
        cols = ''
        def grp(t, ls):
            h = f'<h2>{t}</h2>' if t else ''
            def item(i, h2, t2, d):
                if i.endswith('.svg'): return f'<li><a class="mm-l mm-p" href="{u(h2)}"{at(h2)}><b><img src="{pre}{i}" width="{round(20 * ratio(i))}" height="20" alt="{t2}" loading="lazy" decoding="async"></b><span>{d}</span></a></li>'
                return f'<li><a class="mm-l" href="{u(h2)}"{at(h2)}><i>{LIN if i == "LI" else ic(i)}</i><b>{t2}</b><span>{d}</span></a></li>'
            return h + '<ul>' + ''.join(item(*x) for x in ls) + '</ul>'
        if cls == 'c1': cols = '<div>' + ''.join(grp(*g) for g in groups) + '</div>'
        else: cols = ''.join('<div>' + grp(*g) + '</div>' for g in groups)
        if side: cols += '<div class="mm-side">' + (f'<h2>{side[0]}</h2>' if side[0] else '') + ''.join(f'<a href="{u(h)}">{t}<span class="arr" aria-hidden="true">→</span></a>' for h, t in side[1]) + '</div>'
        out.append(f'    <div class="nav-item{" is-current" if cur else ""}"><button class="nav-top" type="button" aria-expanded="false" aria-controls="menu-{id_}">{name}{ic("chevron-down", 15)}</button><div class="nav-drop" id="menu-{id_}"><div class="mm {cls}">{cols}</div></div></div>')
    home = ' aria-current="page"' if page == 'index' else ''
    return f'''<div class="topbar" role="region" aria-label="Announcements"><div class="wrap"><p>Enterprise AI <i aria-hidden="true">|</i> AIOps <i aria-hidden="true">|</i> IT Transformation</p><ul><li><a href="{pre}whitepapers.html">Read the AI resilience whitepaper</a></li><li><a href="{pre}assessment.html">Assess your AI readiness</a></li></ul></div></div>
<nav aria-label="Primary"><div class="nav-in">
  <a href="{pre}index.html" class="nav-logo"><img src="{pre}logo-mark.svg?v=2" width="40" height="40" alt=""><span class="nav-brand"><span class="nav-brand-name">SD Advisory</span><span class="nav-tag">{TAG}</span></span><span class="sr-only"> Home</span></a>
  <div class="nav-links" id="nav-menu">
    <a class="nav-top nav-home{" is-on" if home else ""}" href="{pre}index.html"{home}>Home</a>
''' + '\n'.join(out) + f'''
    <div class="nav-end"><a href="{pre}executive-consultation.html" class="nav-cta">Book a Consultation</a></div>
  </div>
  <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-menu" aria-label="Open menu"><span></span><span></span><span></span></button>
</div></nav>'''
FOOT = [
 ('Services', [('ai-transformation-advisory.html', 'Enterprise AI Advisory'), ('ai-governance.html', 'AI Governance'), ('aiops-consulting.html', 'AIOps'), ('ai-for-itsm.html', 'AI-powered ITSM'), ('transformation-delivery.html', 'Enterprise Transformation'), ('services.html', 'All services')]),
 ('Solutions', [('ai-resilience-by-design.html', 'AI Resilience by Design'), ('solution-smartdesk.html', 'SmartDesk'), ('solution-ai-incident-copilot.html', 'AI Incident Co-Pilot'), ('solution-enterprise-ai-assistant.html', 'Enterprise AI Assistant'), ('solution-auditor-it.html', 'AUDITOR-IT'), ('ai-audit-register.html', 'AI Audit Register')]),
 ('Who we help', [('for-cios.html', 'CIOs'), ('for-ctos.html', 'CTOs'), ('for-it-operations-leaders.html', 'IT operations leaders'), ('for-gcc-leaders.html', 'GCC leaders'), ('industries.html', 'All industries')]),
 ('Insights', [('blog.html', 'Articles'), ('whitepapers.html', 'Whitepapers'), ('case-studies.html', 'Case studies'), ('assessment.html#all-checks', 'Assessments')]),
 ('Company', [('about.html', 'About'), ('founder.html', 'Founder'), ('executive-consultation.html', 'Book a consultation'), ('contact.html', 'Contact'), (LI, 'LinkedIn')]),
]
def footer(page, pre=''):
    camp = 'home' if page == 'index' else page.split('/')[-1]
    def a(h, t):
        if h == 'CAL': return f'<a href="{CAL.format(m="footer", c=camp)}" rel="noopener" target="_blank">{t}</a>'
        if h.startswith('http'): return f'<a href="{h}" rel="noopener" target="_blank">{LIN}{t}</a>'
        return f'<a href="{pre}{h}">{t}</a>'
    cols = '\n'.join(f'    <div><h2>{t}</h2><ul>' + ''.join(f'<li>{a(h, x)}</li>' for h, x in ls) + '</ul></div>' for t, ls in FOOT)
    return f'''<footer class="sd-footer">
  <div class="f-grid">
    <div><p class="f-brand"><img src="{pre}logo-mark.svg?v=2" width="40" height="40" alt="">SD Advisory</p><p class="f-line">{TAG}</p><p class="f-tag">Founder-led advisory for CIOs, CTOs and IT operations leaders. Enterprise AI, AIOps and IT transformation.</p></div>
{cols}
  </div>
  <div class="sd-footer-base"><span>© 2026 SD Advisory. All rights reserved.</span><span>ITIL Expert · PRINCE2 Practitioner · AWS Certified Solutions Architect</span><button class="music-btn" type="button" aria-pressed="false" hidden>{ic("music", 16)}<span>Turn music on</span></button><button class="robot-btn" type="button" hidden>{ic("bot", 16)}<span>Hide the robot</span></button><ul><li><a href="{pre}privacy.html">Privacy</a></li><li><a href="{pre}terms.html">Terms</a></li></ul></div>
</footer>'''
def apply(s, page, pre=''):
    s = re.sub(r'(?:<div class="topbar".*?</div></div>\n)?<nav aria-label="Primary">.*?</nav>', lambda m: nav(page, pre), s, count=1, flags=re.S)
    return re.sub(r'<footer class="sd-footer">.*?</footer>', lambda m: footer(page, pre), s, count=1, flags=re.S)
if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
    for p in sorted(glob.glob('*.html') + glob.glob('insights/*.html')):
        s = open(p, encoding='utf-8').read(); n = apply(s, p[:-5], '../' if '/' in p else '/' if p == '404.html' else '')
        if n != s: open(p, 'w', encoding='utf-8').write(n); print('updated', p)
