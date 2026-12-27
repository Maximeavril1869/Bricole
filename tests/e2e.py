"""Joue au doigt : établi, essai, niveaux, route. python3 tests/e2e.py [captures] [formats…]"""
from playwright.sync_api import sync_playwright
import subprocess, time, sys, os, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; os.makedirs(OUT, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8135', '--directory', R], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
T = {'ipad': (1194, 834), 'ipadp': (834, 1194), 'iphone': (852, 393), 'iphonese': (667, 375), 'iphonep': (393, 852)}
def joue(b, nom, w, h):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=True, service_workers='block'); g = c.new_page(); g.set_default_timeout(9000); er = []; g.on('pageerror', lambda e: er.append(str(e))); ev = g.evaluate; cl = c.new_cdp_session(g)
    def doigt(L, pas=10):
        cl.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': L[0][0], 'y': L[0][1]}]})
        for a, z in zip(L, L[1:]):
            for i in range(1, pas + 1): cl.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': a[0] + (z[0]-a[0])*i/pas, 'y': a[1] + (z[1]-a[1])*i/pas}]}); g.wait_for_timeout(12)
        cl.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(60)
    def shot(n):
        g.wait_for_timeout(250); g.screenshot(path=f'{OUT}/{nom}_{n}.jpg', type='jpeg', quality=85)
        q = ev("(()=>{const r=[];for(const b of document.querySelectorAll('button,.feuille,#note')){const z=b.getBoundingClientRect();if(!z.width||b.closest('#etabli'))continue;if(z.right>innerWidth+1||z.left<-1||(!b.closest('#page,#modale')&&z.bottom>innerHeight+1))r.push(b.textContent.slice(0,20)+b.dataset.a);if(b.tagName==='BUTTON'&&b.scrollWidth>b.clientWidth+2)r.push('serré '+b.textContent.slice(0,20));}const c=[...document.querySelectorAll('.cmds button')].map(b=>b.getBoundingClientRect());for(let i=0;i<c.length;i++)for(let j=0;j<i;j++)if(c[i].left<c[j].right-2&&c[j].left<c[i].right-2&&c[i].top<c[j].bottom-2&&c[j].top<c[i].bottom-2)r.push('boutons superposés');return r})()"); assert not q, (n, q)
    tap = lambda s: g.locator(s).first.tap()
    mil = lambda s: (lambda r: [r['x'] + r['width']/2, r['y'] + r['height']/2])(g.locator(s).first.bounding_box())
    case = lambda x, y: ev(f'App.caseEcran({x},{y})'); plan = lambda: sorted((p['k'], p['x'], p['y']) for p in ev('App.plan'))
    g.goto('http://localhost:8135/'); g.wait_for_timeout(900); shot('titre'); tap('[data-a=niveau]'); g.wait_for_timeout(300); shot('commande'); tap('[data-a=okM]'); g.wait_for_timeout(200); shot('etabli0')
    # glisser une pièce : vers le haut depuis l'établi, le doigt 34 points sous la case visée
    def tire(k, x, y): a = mil(f'.pc[data-p={k}]'); q = case(x, y); doigt([a, [a[0], a[1] - 30], [q[0], q[1] + 34]])
    tire('roue', 1, 0); assert ('roue', 1, 0) in plan(), plan(); tire('roue', 3, 0); tire('caisse', 1, 1); assert len(plan()) == 4, plan()
    # toucher la pièce puis la case ; déplacer ; enlever ; remettre
    tap('.pc[data-p=caisse]'); g.touchscreen.tap(*case(3, 1)); g.wait_for_timeout(80); assert ('caisse', 3, 1) in plan(); g.touchscreen.tap(*case(4, 3)); g.wait_for_timeout(80); assert ('caisse', 4, 3) in plan(); tap('.pc[data-p=caisse]'); shot('etabli1')
    q = case(4, 3); r = case(4, 2); doigt([q, [r[0], r[1] + 34]]); assert ('caisse', 4, 2) in plan(), plan(); q = case(4, 2); doigt([q, [q[0] + ev('Dessin.S') * 3, q[1]]]); assert len(plan()) == 5, plan()
    q = case(2, 1); doigt([q, [q[0] + ev('Dessin.S') * 6, q[1]]]); assert ('chat', 2, 1) in plan(), 'chat perdu'
    tap('[data-a=visite]'); g.wait_for_timeout(2500); shot('visite'); tap('[data-a=visite]'); tap('[data-a=lache]'); g.wait_for_timeout(1800); shot('essai')
    g.wait_for_selector('.feuille .buts', timeout=25000); shot('gagne'); assert ev("Niveaux.L[0].id in JSON.parse(localStorage.getItem('bricole:v1:profil')).faits"); tap('.feuille .gros'); g.wait_for_timeout(300); assert ev('App.niv.id') == 'trou'; tap('[data-a=okM]'); tap('[data-a=lache]'); g.wait_for_timeout(300); tap('[data-a=atelier]'); tap('[data-a=niveaux]'); shot('niveaux')
    # toutes les commandes à la fois
    ev("localStorage.setItem('bricole:v1:profil',JSON.stringify({faits:Object.fromEntries(Niveaux.L.map(n=>[n.id,[1,1,0]])),record:130,vus:Niveaux.L.map(n=>n.id).concat('route')}))"); g.reload(); g.wait_for_timeout(700); shot('titre2'); ev("App.charge('dome')"); ev("App.plan=[{k:'chat',x:2,y:3},{k:'caisse',x:1,y:3},{k:'horloge',x:3,y:3},{k:'motrice',x:1,y:2},{k:'motrice',x:3,y:2},{k:'vis',x:2,y:4,o:1},{k:'ballon',x:1,y:4},{k:'fusee',x:0,y:3},{k:'ressort',x:2,y:2,o:3},{k:'balancier',x:4,y:3},{k:'soufflet',x:0,y:2}]"); g.wait_for_timeout(200)
    q = case(2, 4); g.touchscreen.tap(*q); g.wait_for_timeout(80); assert ev("App.plan.find(p=>p.k==='vis').o") == 0, 'tourner'; [g.touchscreen.tap(*q) or g.wait_for_timeout(60) for _ in range(3)]; assert ev("App.plan.find(p=>p.k==='vis').o") == 1; shot('dome')
    tap('[data-a=lache]'); g.wait_for_timeout(150); a = mil('[data-c=pedale][data-v="1"]'); cl.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': a[0], 'y': a[1]}]}); g.wait_for_timeout(200); assert ev('App.J.cmd.pedale') == 1; g.wait_for_timeout(700); cl.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(80); assert ev('App.J.cmd.pedale') == 0, 'pédale collée'; shot('commandes'); W = ev('innerWidth'); r = mil('[data-c=pedale][data-v="-1"]'); assert r[0] < W * .3 < W * .7 < a[0], (r, a); B = ev("[...document.querySelectorAll('.cmds button')].map(b=>{const r=b.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})"); assert not [1 for i, p in enumerate(B) for q in B[:i] if min(p[2], q[2]) - max(p[0], q[0]) > 1 and min(p[3], q[3]) - max(p[1], q[1]) > 1], ('commandes superposées', B); cl.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': r[0], 'y': r[1]}]}); g.wait_for_timeout(120); assert ev('App.J.cmd.pedale') == -1; cl.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(80); n = ev("Engin.reste(App.J,'ballon')"); tap('[data-f=ballon]'); assert ev("Engin.reste(App.J,'ballon')") == n - 1
    tap('[data-a=atelier]'); tap('[data-a=niveaux]'); tap('[data-a=page]'); tap('[data-a=route]'); g.wait_for_timeout(300); ev("App.plan=[{k:'chat',x:1,y:1},{k:'caisse',x:0,y:1},{k:'horloge',x:2,y:1},{k:'motrice',x:0,y:0},{k:'motrice',x:2,y:0}]"); shot('route0'); tap('[data-a=lache]'); ev('App.J.cmd.pedale=1;window.VITESSE=5'); g.wait_for_timeout(3000); shot('route1'); ev('App.J.cmd.pedale=0'); 
    if not g.locator('.feuille').count(): tap('[data-a=arrive]')
    g.wait_for_selector('.feuille'); shot('route2')
    # améliorations : acheter, reprendre, refus au-delà des points, budget
    tap('.feuille [data-a=atelier]'); tap('[data-a=arbre]'); g.wait_for_timeout(200); shot('arbre0'); pt = lambda: ev("Arbre.gagnes(24,JSON.parse(localStorage.getItem('bricole:v1:profil')).loin)-Arbre.depense(JSON.parse(localStorage.getItem('bricole:v1:profil')).arbre)"); p0 = pt(); assert p0 >= 9, p0
    for k in ('bois:0', 'bois:1', 'bois:2', 'chat:0', 'chat:1'): tap(f'[data-k="{k}"]')
    assert pt() == p0 - 9; shot('arbre1'); assert ev('Engin.balance(App.plan,{chene:1}).kg > Engin.balance(App.plan,{}).kg'); assert g.locator('[data-k="air:2"]').is_disabled(); tap('[data-k="chat:1"]'); assert pt() == p0 - 7; tap('[data-k="chat:1"]'); tap('[data-a=fermeA]'); assert 'sur 27' in g.locator('#haut .t').inner_text(), g.locator('#haut .t').inner_text()
    tap('[data-a=lache]'); ev('Object.assign(App.J,{maxX:60})'); ev('App.J.fin=2'); g.wait_for_timeout(1300); assert ev('App.J.repris') == 1 and ev('App.mode') == 'essai', 'sur ses pattes'; shot('pattes'); ev('App.J.fin=2'); g.wait_for_selector('.feuille'); tap('.feuille [data-a=atelier]'); tap('[data-a=arbre]'); tap('[data-a=reprend]'); assert pt() == p0; tap('[data-a=fermeA]'); ev("App.charge('pente')"); assert ev("!document.querySelector('[data-a=arbre]')")
    print(nom, 'terminé, erreurs :', er); c.close(); return not er
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); sys.exit(0 if all([joue(b, n, *t) for n, t in T.items() if len(sys.argv) < 3 or n in sys.argv[2:]]) else 1)
finally: S.kill()
