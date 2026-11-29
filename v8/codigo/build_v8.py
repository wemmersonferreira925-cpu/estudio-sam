# Monta o site do Sam Studio v8: index.html (estúdio completo, um arquivo só) + grok.html (carregador para o Grok)
import base64, json, os, sys
R = '/home/claude/v8'; OUT = sys.argv[1] if len(sys.argv) > 1 else R + '/out/site'
os.makedirs(OUT, exist_ok=True)
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
safe = lambda s: s.replace('</script>', '<\\/script>')
tpl = open(R + '/studio/studio-v8-template.html').read()
def demo(pasta, audio):
    rot = json.load(open(f'{R}/{pasta}/roteiro.json')); rot.pop('voz', None)
    return {'roteiro': rot, 'voz': 'data:audio/mp4;base64,' + b64(f'{R}/{pasta}/{audio}')}
DEMO = {'cafe': demo('demo-cafe', 'narracao.m4a'), 'sono': demo('demo', 'narracao.m4a')}
html = (tpl.replace('__FONT_ANTON__', b64('/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'))
           .replace('__FONT_ARCHIVO__', b64('/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf'))
           .replace('__ENGINE__', safe(open(R + '/studio/sam-engine.js').read()))
           .replace('__AUDIO__', safe(open(R + '/studio/audio-v7.js').read()))
           .replace('__DEMO__', json.dumps(DEMO, ensure_ascii=False)))
open(OUT + '/index.html', 'w').write(html)
import shutil; shutil.copy(R + '/studio/sam3d.bundle.js', OUT + '/sam3d.bundle.js')
grok = open(R + '/studio/grok-template.html').read()
open(OUT + '/grok.html', 'w').write(grok)
ex = json.load(open(R + '/demo-cafe/roteiro.json')); ex.pop('voz', None); ex.pop('sfx_auto', None)
open(OUT + '/grok-exemplo.html', 'w').write(grok.replace('/*ROTEIRO*/null/*FIM*/', '/*ROTEIRO*/' + json.dumps(ex, ensure_ascii=False, indent=1) + '/*FIM*/'))
print('index.html', round(len(html) / 1e6, 2), 'MB · sam3d.bundle.js', round(os.path.getsize(OUT + '/sam3d.bundle.js') / 1e6, 2), 'MB · grok.html', len(grok), 'bytes')
