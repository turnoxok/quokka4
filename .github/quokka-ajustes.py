# Ajustes propios de Quokka sobre la web armada (los corre armar.yml después de empaquetar; también se puede correr a mano).
# 1) Si la pantalla de carga está apagada en el editor, no se muestra nada mientras baja el código (ni contador ni fondo azul): se ve el cartel de la promo y el 3D armándose detrás.
# 2) Saca los «preload» de modelos que el 3D no usa (bajaban de gusto y hacían más lenta la entrada).
# 3) app.js con versión (como Planeta Niños), así nadie queda con uno viejo guardado. (El «siempre bk-lite» de Planeta Niños necesita cambiar el motor, no se hace acá.)
import re, sys, os, hashlib
d = sys.argv[1] if len(sys.argv) > 1 else '.'
ip, ap = os.path.join(d, 'index.html'), os.path.join(d, 'app.js')
h = open(ip, encoding='utf-8').read(); a = open(ap, encoding='utf-8').read()
n0 = len(h)
if ('id="q-ent"' in h or 'Tw={enabled:!1' in a) and '#pre-ldr{display:none!important}' not in h:   # q-ent = el editor lo pone solo con la carga apagada
    h = h.replace('<div id="pre-ldr"><span>000</span></div>', '<div id="pre-ldr"><span></span></div>', 1)
    h = h.replace('<style>#pre-ldr span{display:none}</style>\n', '')
    h = h.replace('</head>', '<style>#pre-ldr{display:none!important}</style>\n</head>', 1)
def pre(m):
    f = m.group(1).split('/')[-1]
    return m.group(0) if f in a else ''
h = re.sub(r'<link rel="preload" as="fetch" crossorigin="anonymous" href="\./assets/models/([^"]+)">\n?', pre, h)
# 4) Imagen al compartir por WhatsApp/redes (por si el 3D se publicó sin imagen).
OG = 'https://quokkapelotero.com/assets/marca/og.jpg'
if 'property="og:image"' not in h:
    h = h.replace('<meta name="twitter:card" content="summary" />', '<meta property="og:image" content="' + OG + '" />\n<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:image" content="' + OG + '" />', 1)
# 5) Verificación de Google Search Console (no se pierde al publicar).
GV = '<meta name="google-site-verification" content="FNhymLs_QaQs0iKJNqkAV70hRzU3OEebWkQDtcD_wHo" />'
if 'google-site-verification' not in h:
    h = h.replace('</head>', GV + '\n</head>', 1)
v = hashlib.md5(a.encode('utf-8')).hexdigest()[:10]
h = re.sub(r"'\./app\.js(\?v=[0-9a-z]+)?'", "'./app.js?v=" + v + "'", h)
open(ip, 'w', encoding='utf-8').write(h)
print('quokka-ajustes: listo', n0, '->', len(h))
