"""Cria uma cópia local do jogo com o guia e suas imagens, sem abrir uma sessão."""
from base64 import b64encode
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[2]
guide = root / 'guia'
output = Path(sys.argv[1]) if len(sys.argv)>1 else Path('Sacramento-PC.html')
if output.resolve() in ((root/'jogo.html').resolve(), (root/'index.html').resolve()):
    raise SystemExit('Escolha outro arquivo para a edição portátil.')


def encoded(path):
    return b64encode(path.read_bytes()).decode('ascii')


def inline_guide():
    css = (guide/'guia.css').read_text()
    css = css.replace('url(cinzel.ttf)', 'url(data:font/ttf;base64,' + encoded(guide/'cinzel.ttf') + ')')
    css = css.replace('url(img/capa.webp)', 'url(data:image/webp;base64,' + encoded(guide/'img/capa.webp') + ')')
    html = (guide/'index.html').read_text()
    html = html[:html.index('    <link rel="preload"')] + '<style>' + css + '</style>\n' + html[html.index('  </head>'):]
    html = html.replace('marca.svg','data:image/svg+xml;base64,'+encoded(guide/'marca.svg'))
    html = html.replace('href="../"', 'href="#bestiario"').replace('href="../jogo.html"', 'href="#bestiario" onclick="window.close();return false"')
    html = html.replace('Jogar agora', 'Voltar ao jogo')
    images = {p.relative_to(guide/'img').with_suffix('').as_posix():encoded(p)
              for p in sorted((guide/'img').rglob('*.webp')) if p.name!='capa.webp'}
    # Decodificar cada imagem uma única vez, quando sua ficha aparecer.
    artwork = 'const artFiles='+json.dumps(images, separators=(',',':'))+''';
const localImages=new Map();
function guidePicture(id){
  if(!localImages.has(id)){
    const data=Uint8Array.from(atob(artFiles[id]),ch=>ch.charCodeAt(0));
    localImages.set(id,URL.createObjectURL(new Blob([data],{type:"image/webp"})));
  }
  return localImages.get(id);
}
'''
    js = (guide/'guia.js').read_text().replace('`img/${s}.webp`','guidePicture(s)').replace('"img/mapa.webp"', 'guidePicture("mapa")')
    scripts = ['<script>'+src+'</script>' for src in (artwork, (guide/'dados.js').read_text(), js)]
    return html.replace('</body>', '<!--'+(guide/'Cinzel-OFL.txt').read_text()+'-->'+'\n'.join(scripts)+'</body>')


game = (root/'jogo.html').read_text()
payload = json.dumps(inline_guide(),ensure_ascii=False).replace('</script','<\\/script')
game = game.replace('<script data-game>', '<script type="application/json" data-game id="guiaOffline">'+payload+'</script>\n<script data-game>',1)
offline = '''
// O guia fica isolado numa segunda aba e é lido apenas quando solicitado.
document.addEventListener("click",function(event){
  var link=event.target.closest('a[href="guia/"]');
  if(!link)return;
  event.preventDefault();
  var source=JSON.parse(document.getElementById("guiaOffline").textContent);
  var url=URL.createObjectURL(new Blob([source],{type:"text/html;charset=utf-8"}));
  window.open(url,"_blank","noopener");
  setTimeout(function(){URL.revokeObjectURL(url)},60000);
});
'''
key='var gameTemplate=document.documentElement.cloneNode(true);'
assert key in game
output.write_text(game.replace(key,key+offline))
print(output,output.stat().st_size)
