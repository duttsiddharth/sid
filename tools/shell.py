"""One header and one footer for every page. Change them here, then run: python3 tools/shell.py (needs LUCIDE set to a lucide icon folder)."""
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from icons import ic
CAL = 'https://calendly.com/dutt-siddharth/free-30-min-consultation?utm_source=website&amp;utm_medium={m}&amp;utm_campaign={c}'
LI = 'https://www.linkedin.com/company/sd-advisory-consulting/'
LS = 'M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.500 2zM8 19H5V8h3zM6.500 6.250A1.750 1.750 0 1 1 8.250 4.500 1.750 1.750 0 0 1 6.500 6.250zM19 19h-3v-5.500c0-1.400-.500-2.200-1.600-2.200a1.700 1.700 0 0 0-1.600 1.200 2 2 0 0 0-.100.800V19h-3V8h3v1.300A3 3 0 0 1 15.400 7.800c2 0 3.600 1.300 3.600 4.200z'
LIN = f'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><path d="{LS}"/></svg>'
ADV = ['ai-transformation-advisory', 'ai-governance', 'ai-security-audit-readiness', 'ai-resilience-review', 'dpdp-ai-compliance', 'sample-dpdp-report']
TRA = ['intelligent-it-operations', 'aiops-consulting', 'machine-learning-it-operations', 'ai-for-itsm', 'servicenow-automation', 'itil-governance']
DEL = ['transformation-delivery', 'managed-services-transformation', 'gcc-setup-operating-model']
PRO = ['solution-smartdesk', 'solution-ai-incident-copilot', 'solution-enterprise-ai-assistant', 'solution-auditor-it', 'ai-resilience-by-design', 'ai-audit-register', 'auditor-it-controls', 'auditor-it-details', 'auditor-it-guide', 'accelerators']
CSS_ = ['case-studies', 'case-study-smartdesk', 'case-study-ai-incident-copilot', 'case-study-sla-transformation']
def l(ico, href, t, s): return (ico, href, t, s)
def logo(n): return f'img/logos/{n}-on-light.svg'  # products show their wordmark in the menu, the name stays as alt text
def ratio(p):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); w, h = map(float, re.search(r'viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"', open(f'{root}/{p}').read()).groups()); return w / h
MENU = [
 ('Advise', 'advise', ADV, 'c2s', [
   ('Strategy', [l('compass', 'ai-transformation-advisory.html', 'AI Transformation Advisory', 'Where to use AI, and in what order'), l('scale', 'ai-governance.html', 'Enterprise AI Governance', 'Owners, rules and risk levels'), l('file-lock-2', 'dpdp-ai-compliance.html', 'DPDP Compliance Advisory', 'Personal data in your AI tools')]),
   ('Security and resilience', [l('shield-check', 'ai-security-audit-readiness.html', 'AI Security &amp; Audit Readiness', 'Evidence for a CERT-In AI audit'), l('life-buoy', 'ai-resilience-review.html', 'AI Resilience Advisory', 'We assess your services with you')])],
   ('Start here', [('ai-strategy-check.html', 'Free AI strategy check'), ('dpdp-readiness-check.html', 'Free DPDP check'), ('sample-dpdp-report.html', 'Sample DPDP report'), ('start-here.html', 'Compare all services')])),
 ('Transform', 'transform', TRA, 'c2s', [
   ('Intelligent operations', [l('activity', 'intelligent-it-operations.html', 'Intelligent IT Operations', 'The full operations picture'), l('radar', 'aiops-consulting.html', 'AIOps &amp; Observability', 'Find and fix incidents faster'), l('chart-line', 'machine-learning-it-operations.html', 'Machine Learning for IT Operations', 'See problems before they happen')]),
   ('Service management', [l('ticket-check', 'ai-for-itsm.html', 'AI for ITSM', 'AI that sorts and answers tickets'), l('workflow', 'servicenow-automation.html', 'ServiceNow Automation', 'More from the platform you own'), l('list-checks', 'itil-governance.html', 'ITSM &amp; ITIL Governance', 'Incident, problem and change')])],
   ('Start here', [('aiops-check.html', 'Free AIOps check'), ('ai-for-itsm-check.html', 'Free AI for ITSM check'), ('index.html#services', 'Services overview'), ('start-here.html', 'Compare all services')])),
 ('Accelerate', 'accelerate', ['assessment', 'dpdp-readiness-check', 'ai-security-check', 'auditor-it-try'], 'c2s', [
   ('Try it now', [l('ticket', 'smartdesk.html', 'SmartDesk simulation', 'Sort a sample support ticket'), l('toggle-right', 'ai-resilience/', 'AI resilience model', 'Switch AI on, degraded and off'), l('clipboard-check', 'auditor-it-try.html', 'AUDITOR-IT sample audit', 'Test your own file in the browser')]),
   ('Free checks', [l('gauge', 'assessment.html', 'AI Readiness Assessment', 'Five questions and a score'), l('file-check-2', 'dpdp-readiness-check.html', 'DPDP Readiness Check', 'Eight questions on personal data'), l('shield-alert', 'ai-security-check.html', 'AI Security Check', 'Fourteen questions on AI security')])],
   ('More to try', [('assessment.html#all-checks', 'All free checks'), ('accelerators.html', 'AI &amp; ITSM accelerators'), ('experiments.html', 'Built in public')])),
 ('Deliver', 'deliver', DEL, 'c1s', [
   ('Enterprise transformation', [l('flag', 'transformation-delivery.html', 'Transformation &amp; Programme Delivery', 'Programmes, PMO and go-live'), l('handshake', 'managed-services-transformation.html', 'Managed Services Transformation', 'The same standard in every account'), l('building-2', 'gcc-setup-operating-model.html', 'GCC Setup &amp; Operating Model', 'Captive, managed or BOT')])],
   ('Start here', [('delivery-check.html', 'Free delivery check'), ('managed-services-check.html', 'Managed services check'), ('gcc-check.html', 'Free GCC check'), ('start-here.html', 'Compare all services')])),
 ('Products', 'products', PRO, 'c2s', [
   ('Prototype accelerators', [l(logo('smartdesk'), 'solution-smartdesk.html', 'SmartDesk', 'AI triage for support tickets'), l(logo('ai-incident-co-pilot'), 'solution-ai-incident-copilot.html', 'AI Incident Co-Pilot', 'Help during major incidents'), l(logo('enterprise-ai-assistant'), 'solution-enterprise-ai-assistant.html', 'Enterprise AI Assistant', 'Answers from your documents'), l(logo('auditor-it'), 'solution-auditor-it.html', 'AUDITOR-IT', 'Test controls on every record')]),
   ('Free to use', [l(logo('ai-resilience-by-design'), 'ai-resilience-by-design.html', 'AI Resilience by Design', 'Reference architecture'), l(logo('ai-audit-register'), 'ai-audit-register.html', 'AI Audit Register', 'List and score every AI system')])],
   ('Next step', [('accelerators.html', 'Compare products'), ('accelerators.html#labels', 'What the labels mean'), ('auditor-it-controls.html', 'AUDITOR-IT Control Library'), ('contact.html?topic=pilot', 'Request a demo')])),
 ('Case Studies', 'case-studies', CSS_, 'c1', [
   ('Client delivery', [l('trending-up', 'case-study-sla-transformation.html', 'SLA Transformation', '96% to 99.8% on an engagement')]),
   ('Prototype accelerators', [l(logo('smartdesk'), 'case-study-smartdesk.html', 'SmartDesk', 'Ticket triage'), l(logo('ai-incident-co-pilot'), 'case-study-ai-incident-copilot.html', 'AI Incident Co-Pilot', 'Incident response')])],
   ('', [('case-studies.html', 'See all case studies')])),
 ('Insights', 'insights', ['blog'], 'c3s', [
   ('AI and transformation', [l('compass', 'blog.html#enterprise-ai-strategy', 'Enterprise AI Strategy', 'Maturity, priorities and cost'), l('network', 'blog.html#ai-architecture-engineering', 'AI Architecture', 'How AI systems are built'), l('scale', 'blog.html#ai-governance-resilience', 'Governance &amp; Resilience', 'Rules, risk and security')]),
   ('Intelligent operations', [l('radar', 'blog.html#aiops-observability', 'AIOps &amp; Observability', 'Monitoring and incidents'), l('headset', 'blog.html#ai-itsm', 'AI + ITSM', 'Service desk, ITIL and SLAs'), l('workflow', 'blog.html#enterprise-automation', 'Enterprise Automation', 'Workflows, ServiceNow and n8n')]),
   ('Emerging technologies', [l('bot', 'blog.html#agentic-ai', 'Agentic AI', 'AI that plans and acts'), l('box', 'blog.html#digital-twins', 'Digital Twins', 'A live model of your IT'), l('atom', 'blog.html#quantum', 'Post-Quantum', 'Encryption that lasts'), l('glasses', 'blog.html#spatial-computing', 'Spatial Computing', '3D views of operations')])],
   ('Read next', [('insights/does-the-dpdp-act-apply-to-your-ai-tools.html', 'Does the DPDP Act apply to your AI tools?'), ('blog.html', 'See all articles')])),
 ('About', 'about', ['about', 'experiments'], 'c1', [
   ('', [l('building-2', 'about.html', 'About SD Advisory', 'What we do and who we help'), l('user-round', 'about.html#founder', 'Founder', 'Siddharth Dutt, Principal Consultant'), l('route', 'about.html#method', 'Our methodology', 'Six steps, from discover to scale'), l('hammer', 'experiments.html', 'Built in Public', 'Prototypes and experiments')])], None),
 ('Contact', 'contact', ['contact'], 'c1', [
   ('', [l('mail', 'contact.html#send', 'Contact us', 'Replies come by email'), l('calendar-check', 'CAL', 'Book a consultation', 'Free, 30 minutes')]),
   ('Follow on LinkedIn', [l('LI', LI, 'SD Advisory', 'Company page'), l('LI', 'https://www.linkedin.com/in/siddharth-dutt', 'Siddharth Dutt', 'Founder')])], None),
]
def nav(page, pre=''):
    camp = 'home' if page == 'index' else page.split('/')[-1]
    def u(h): return CAL.format(m='menu', c=camp) if h == 'CAL' else h if h.startswith('http') else pre + h
    def at(h): return ' target="_blank" rel="noopener"' if h == 'CAL' or h.startswith('http') else ' aria-current="page"' if h == page + '.html' else ''
    out = []
    for name, id_, pages, cls, groups, side in MENU:
        cur = page in pages or (id_ == 'insights' and page.startswith('insights/')) or (id_ == 'accelerate' and page.endswith('-check'))
        cols = ''
        def grp(t, ls):
            h = f'<h2>{t}</h2>' if t else ''
            def item(i, h2, t2, d):
                if i.endswith('.svg'): return f'<li><a class="mm-l mm-p" href="{u(h2)}"{at(h2)}><b><img src="{pre}{i}" width="{round(20 * ratio(i))}" height="20" alt="{t2}" loading="lazy" decoding="async"></b><span>{d}</span></a></li>'
                return f'<li><a class="mm-l" href="{u(h2)}"{at(h2)}><i>{LIN if i == "LI" else ic(i)}</i><b>{t2}</b><span>{d}</span></a></li>'
            return h + '<ul>' + ''.join(item(*x) for x in ls) + '</ul>'
        if cls == 'c1': cols = '<div>' + ''.join(grp(*g) for g in groups) + '</div>'
        else: cols = ''.join('<div>' + grp(*g) + '</div>' for g in groups)
        if side: cols += '<div class="mm-side">' + (f'<h2>{side[0]}</h2>' if side[0] else '') + ''.join(f'<a href="{u(h)}"><span class="mm-t">{t}</span><span class="arr" aria-hidden="true">→</span></a>' for h, t in side[1]) + '</div>'
        out.append(f'    <div class="nav-item{" is-current" if cur else ""}"><button class="nav-top" type="button" aria-expanded="false" aria-controls="menu-{id_}">{name}{ic("chevron-down", 15)}</button><div class="nav-drop" id="menu-{id_}"><div class="mm {cls}">{cols}</div></div></div>')
    cal = CAL.format(m='banner', c=camp)
    return f'''<div class="topbar" role="region" aria-label="Announcements"><div class="wrap"><p>Enterprise AI transformation for IT operations</p><ul><li><a href="{pre}dpdp-readiness-check.html">Take the free DPDP check</a></li><li><a href="{cal}" target="_blank" rel="noopener">Book a consultation</a></li></ul></div></div>
<nav aria-label="Primary"><div class="nav-in">
  <a href="{pre}index.html" class="nav-logo" aria-label="SD Advisory home"><img src="{pre}logo-mark.svg?v=2" width="36" height="36" alt=""><span class="nav-brand-name">SD Advisory</span></a>
  <div class="nav-links" id="nav-menu">
''' + '\n'.join(out) + f'''
    <div class="nav-end"><a href="{pre}assessment.html" class="nav-cta">Start Assessment</a></div>
  </div>
  <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-menu" aria-label="Open menu"><span></span><span></span><span></span></button>
</div></nav>'''
FOOT = [
 ('Services', [('ai-transformation-advisory.html', 'AI Transformation Advisory'), ('ai-governance.html', 'AI Governance'), ('intelligent-it-operations.html', 'Intelligent IT Operations'), ('aiops-consulting.html', 'AIOps Consulting'), ('transformation-delivery.html', 'Transformation &amp; Delivery'), ('start-here.html', 'Compare all services')]),
 ('Products', [('solution-smartdesk.html', 'SmartDesk'), ('solution-ai-incident-copilot.html', 'AI Incident Co-Pilot'), ('solution-enterprise-ai-assistant.html', 'Enterprise AI Assistant'), ('solution-auditor-it.html', 'AUDITOR-IT'), ('ai-resilience-by-design.html', 'AI Resilience by Design'), ('ai-audit-register.html', 'AI Audit Register'), ('accelerators.html', 'Compare all products')]),
 ('Free checks', [('assessment.html', 'AI Readiness Assessment'), ('dpdp-readiness-check.html', 'DPDP Readiness Check'), ('ai-security-check.html', 'AI Security Check'), ('assessment.html#all-checks', 'All free checks')]),
 ('Evidence', [('case-studies.html', 'Case Studies'), ('blog.html', 'Insights'), ('experiments.html', 'Built in Public')]),
 ('Company', [('about.html', 'About'), ('contact.html', 'Contact'), ('CAL', 'Book a consultation'), (LI, 'LinkedIn')]),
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
    <div><p class="f-brand"><img src="{pre}logo-mark.svg?v=2" width="40" height="40" alt="">SD Advisory</p><p class="f-tag">Enterprise IT, intelligently run. We help CIOs and IT leaders move from reactive operations to intelligent, resilient and AI-enabled ones.</p></div>
{cols}
  </div>
  <div class="sd-footer-base"><span>© 2026 SD Advisory. All rights reserved.</span><span>ITIL Expert · PRINCE2 Practitioner · AWS Certified Solutions Architect</span><button class="music-btn" type="button" aria-pressed="false" hidden>{ic("music", 16)}<span>Turn music on</span></button><ul><li><a href="{pre}privacy.html">Privacy</a></li><li><a href="{pre}terms.html">Terms</a></li></ul></div>
</footer>'''
def apply(s, page, pre=''):
    s = re.sub(r'(?:<div class="topbar".*?</div></div>\n)?<nav aria-label="Primary">.*?</nav>', lambda m: nav(page, pre), s, count=1, flags=re.S)
    return re.sub(r'<footer class="sd-footer">.*?</footer>', lambda m: footer(page, pre), s, count=1, flags=re.S)
if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
    for p in sorted(glob.glob('*.html') + glob.glob('insights/*.html')):
        s = open(p, encoding='utf-8').read(); n = apply(s, p[:-5], '../' if '/' in p else '/' if p == '404.html' else '')
        if n != s: open(p, 'w', encoding='utf-8').write(n); print('updated', p)
