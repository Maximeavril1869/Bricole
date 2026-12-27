"""Icône : le chat dans son engin, dessiné par le jeu lui-même."""
import os, subprocess, time
from playwright.sync_api import sync_playwright
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = subprocess.Popen(['python3', '-m', 'http.server', '8137', '--directory', R], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for n, s in (('icon-512', 512), ('icon-192', 192), ('apple-touch-icon', 180)):
            g = b.new_page(viewport={'width': 256, 'height': 256}, device_scale_factor=s / 256); g.goto('http://localhost:8137/'); g.wait_for_timeout(500)
            g.evaluate("""()=>{for(const e of document.querySelectorAll('body>div'))e.style.display='none';window.requestAnimationFrame=()=>0;const n={sol:[[-30,0],[60,0]],depart:[0,0],grille:[3,3]},J=Engin.neuf(n,[{k:'chat',x:1,y:1},{k:'roue',x:0,y:0},{k:'roue',x:2,y:0},{k:'caisse',x:0,y:1},{k:'horloge',x:2,y:1}]);J.humeur=0;J.enMax=1;J.en=.8;for(let i=0;i<60;i++)Engin.pas(J);setTimeout(()=>{Dessin.S=74;Dessin.cx=1.5;Dessin.cy=1.12;Dessin.image(.3,{niv:n,sol:J.m.sol,blocs:[],J});window.fait=1},80)}"""); g.wait_for_timeout(400); g.screenshot(path=f'{R}/icons/{n}.png'); g.close()
finally: S.kill()
