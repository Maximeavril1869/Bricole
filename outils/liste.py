"""Met à jour la liste hors ligne de sw.js."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); L = ['./', 'index.html', 'style.css', 'manifest.webmanifest'] + [d + '/' + f for d in ('js', 'icons') for f in sorted(os.listdir(os.path.join(R, d)))]
s = open(R + '/sw.js').read(); s = re.sub(r'/\*LISTE\*/.*?/\*FIN\*/', lambda m: '/*LISTE*/const ASSETS = [' + ', '.join("'%s'" % x for x in L) + '];/*FIN*/', s, flags=re.S); open(R + '/sw.js', 'w').write(s); print(len(L), 'fichiers')
