from pathlib import Path
import json,shutil,html,re
P=Path(__file__).resolve().parent.parent; D=P/'dist'
if D.exists():shutil.rmtree(D)
D.mkdir();shutil.copytree(P/'media',D/'media')
S=json.loads((P/'content/site.json').read_text())
e=lambda s:html.escape(str(s or ''),quote=True)
def url(s):
 s=str(s or '');return '../'+s.split('gustrix.com.br/')[1] if s.startswith(('https://gustrix.com.br/privacidade/', 'https://gustrix.com.br/termos/')) else s if s.startswith(('https://','http://','mailto:')) else '#'
def media(s,base=''):
 s=str(s or '');return e(s) if s.startswith('https://') else base+e(s.lstrip('/'))
def paragraphs(s):return ''.join('<p>'+e(t).replace('\n','<br>')+'</p>' for t in str(s or '').split('\n\n') if t.strip())
def load(folder):
 out=[]
 for f in (P/'content'/folder).glob('*.json'):
  x=json.loads(f.read_text()); assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',x['slug']),f'Endereço inválido: {f}'
  if x.get('published'):out.append(x)
 assert len({x['slug'] for x in out})==len(out),'Endereços duplicados'
 return out
G=sorted(load('games'),key=lambda x:x.get('order',10));N=sorted(load('posts'),key=lambda x:str(x.get('date','')),reverse=True)
def shell(title,body,base='',desc='Jogos independentes de RPG, sobrevivência e estratégia.'):return f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)} · {e(S['title'])}</title><meta name="description" content="{e(desc)}"><meta name="theme-color" content="#101313"><link rel="icon" href="{base}media/logo.png"><link rel="stylesheet" href="{base}style.css"></head><body><a class="skip" href="#main">Pular para o conteúdo</a><header><a class="brand" href="{base}index.html" aria-label="Gustrix Studio — início"><img src="{media(S.get('logo'),base)}" alt=""><span>GUSTRIX<small>STUDIO</small></span></a></header><main id="main">{body}</main><footer><a class="footer-brand" href="{base}index.html">GUSTRIX <small>STUDIO</small></a><a href="{base}legal/">Privacidade e termos</a><a href="{base}index.html#contato">Contato</a><a href="{base}admin.html">Área do estúdio ↗</a></footer><dialog id="lightbox"><button aria-label="Fechar imagem" class="close">×</button><img alt="Captura ampliada do jogo"></dialog><script src="{base}app.js" defer></script></body></html>'''
def gamecard(g,i):return f'''<a class="game-card" href="jogos/{e(g['slug'])}.html"><div class="game-art"><img src="{media(g['cover'])}" alt="{e(g['title'])}" loading="lazy"><span class="status">{e(g['status'])}</span><span class="open-arrow">↗</span></div><div class="game-caption"><div><h3>{e(g['title'])}</h3><p>{e(g['genre'])} <span>·</span> {e(g['platforms'])}</p></div></div></a>'''
featured = sorted(G, key=lambda game: not game.get('featured'))
slides = ''.join(f"""
<a class="portal-slide" href="jogos/{e(game['slug'])}.html" {'inert' if i else ''}>
  <img src="{media(game['cover'])}" alt="" draggable="false">
  <div class="portal-caption">
    <span class="eyebrow">{e(game['genre'])} · {e(game['platforms'])}</span>
    <h2>{e(game['title'])}</h2>
    <p>{e(game['summary'])}</p>
    <span class="button">Conhecer o jogo ↗</span>
  </div>
</a>""" for i, game in enumerate(featured))
controls=''.join(f'<button class="story-dot" aria-label="Mostrar {e(g["title"])}" aria-pressed="{str(i==0).lower()}"><span></span></button>' for i,g in enumerate(featured)) if len(G)>1 else ''
hero=f'<div class="portal stories" role="region" aria-label="Jogos em destaque" aria-roledescription="carrossel">{slides}<div class="story-controls">{controls}</div>'+('<button class="story-pause" aria-label="Pausar troca automática">Ⅱ</button>' if len(G)>1 else '')+'</div>' if G else ''

news=''.join(f'''<a class="news-row" href="novidades/{e(n['slug'])}.html"><span class="news-date">{e(str(n.get('date',''))[:10])}<small>{e(n.get('category'))}</small></span><h3>{e(n['title'])}</h3><span class="news-arrow">↗</span></a>''' for n in N) or '<p class="muted">As próximas histórias chegam por aqui.</p>'
social=''.join(f'<a href="{e(url(S.get(k)))}" target="_blank" rel="noopener noreferrer">{k.title()} ↗</a>' for k in ['instagram','youtube','discord'] if S.get(k))
body=f"""
<section class="hero">{hero}</section>
<section class="section" id="jogos">
  <h1>{e(S['headline'])}</h1>
  <div class="game-grid">{''.join(gamecard(g,i+1) for i,g in enumerate(G))}</div>
</section>
<section class="section news" id="novidades"><h2>Novidades</h2>{news}</section>
<section class="section studio" id="studio">
  <h2>Uma nova jornada.</h2>
  <div id="contato">{paragraphs(S.get('about'))}
    <a href="mailto:{e(S['email'])}">{e(S['email'])} ↗</a> {social}
  </div>
</section>"""
(D/'index.html').write_text(shell('Início',body))
worlds = {
    'ecos-da-ultima-torre': ('Das ruas de Valdora ao topo da torre', ['Valdora', 'Combate por turnos', 'Equipamentos']),
    'last-stand': ('Defenda a cápsula', ['A linha de defesa', 'Sobreviventes', 'Cartas de melhoria']),
    'maroven': ('Três formas para uma jornada', []),
}

def game_page(g, buttons, legal):
    slug = g['slug']
    heading, labels = worlds.get(slug, ('Sobre o jogo', []))
    artwork = '/media/Cápsula verde entre sobreviventes.png' if slug == 'last-stand' else g['cover']
    shots = []
    for i, image in enumerate(g.get('gallery', [])):
        label = e(labels[i] if i < len(labels) else f'Captura {i+1}')
        src = media(image, '../')
        shots.append(f"""
          <button class="scene" data-image="{src}" aria-label="Ampliar {label}">
            <img src="{src}" alt="{label}" loading="lazy">
            <span>{label} <b>↗</b></span>
          </button>""")
    modes = ''
    if slug == 'maroven':
        modes = """
          <div class="modes">
            <details open><summary>Captura</summary><p>Explore cada região em busca de criaturas exclusivas. Escolha quando gastar seus catalisadores, pois as tentativas são limitadas.</p></details>
            <details><summary>Campanha</summary><p>Troque de forma durante o combate para escapar de um ataque ou usar a habilidade certa contra o chefe.</p></details>
            <details><summary>Arena Draft</summary><p>Escolha uma entre três criaturas, monte seu conjunto de habilidades e escolha uma relíquia a cada vitória.</p></details>
          </div>"""
    return f"""
      <article class="world {e(slug)}">
        <div class="landscape">
          <img class="scenery" src="{media(artwork,'../')}" alt="">
          <div class="stage">
            <a class="back" href="../index.html#jogos">← Todos os jogos</a>
            <div class="pitch">
              <div class="eyebrow">{e(g['genre'])} · {e(g['platforms'])} · {e(g['status'])}</div>
              <h1>{e(g['title'])}</h1>
              <p>{e(g['summary'])}</p>
              <div class="buttons">{buttons}</div>
            </div>
          </div>
        </div>
        <div class="chapter">
          <div class="story"><h2>{e(heading)}</h2><div>{paragraphs(g['description'])}</div></div>
          <div class="scenes">{''.join(shots)}</div>{modes}
          <div class="legal">{legal}</div>
        </div>
      </article>"""

for g in G:
 b='../';buttons=''.join(f'<a class="button" href="{e(url(g.get(k)))}" target="_blank" rel="noopener noreferrer">{label} ↗</a>' for k,label in [('play_url','Baixar no Google Play'),('web_url','Jogar na web')] if g.get(k))
 legal=' · '.join(f'<a href="{e(url(g.get(k)))}">{label}</a>' for k,label in [('privacy_url','Privacidade'),('terms_url','Termos de Serviço')] if g.get(k))
 content=game_page(g, buttons, legal)
 (D/'jogos').mkdir(exist_ok=True);(D/'jogos'/f'{g["slug"]}.html').write_text(shell(g['title'],content,b,g['summary']))
for n in N:
 cover=f'<img class="article-cover" src="{media(n["cover"],"../")}" alt="{e(n["title"])}">' if n.get('cover') else ''
 content=f'''<article class="article section"><a class="back" href="../index.html#novidades">← Novidades</a><p class="eyebrow">{e(n.get('category'))} / {e(n.get('date'))}</p><h1>{e(n['title'])}</h1><p class="intro">{e(n.get('summary'))}</p>{cover}<div class="article-body">{paragraphs(n.get('body'))}</div></article>'''
 (D/'novidades').mkdir(exist_ok=True);(D/'novidades'/f'{n["slug"]}.html').write_text(shell(n['title'],content,'../',n.get('summary')))
(D/'admin.html').write_text(shell('Área do estúdio','''<section class="admin section"><p class="eyebrow">GUSTRIX / ADMINISTRAÇÃO</p><h1>Seu próximo capítulo.</h1><p>Jogos, novidades e imagens. Tudo no mesmo lugar.</p><a class="button" href="https://app.pagescms.org/">Entrar com GitHub ↗</a><p class="muted">Acesso pelo Pages CMS, reservado às contas autorizadas no repositório.</p></section>'''))
(D/'404.html').write_text(shell('Página não encontrada','<section class="section admin"><h1>Este caminho ainda não existe.</h1><a class="button" href="./index.html">Voltar ao início</a></section>'))
directory = D / 'legal'
directory.mkdir()
rows = []
for folder in sorted((P / 'content/legal').iterdir()):
 if not folder.is_dir():
  continue
 key = folder.name
 title = next((g['title'] for g in G if g.get('privacy_url') == f'https://gustrix.com.br/privacidade/{key}/'), key.replace('-', ' ').title())
 links = []
 for kind, label in [('privacidade','Política de privacidade'),('termos','Termos de serviço')]:
  target = D / kind / key
  target.mkdir(parents=True)
  text = (folder / (kind+'.html')).read_text()
  article = f'<article class="document"><a class="back" href="../../legal/">← Privacidade e termos</a>{text}</article>'
  (target / 'index.html').write_text(shell(label+' · '+title, article, '../../', label+' de '+title))
  links.append(f'<a href="../{kind}/{key}/">{label} ↗</a>')
 rows.append(f'<div class="document-row"><h2>{e(title)}</h2>{"".join(links)}</div>')
hub = '<section class="section"><h1>Privacidade e termos</h1>'+''.join(rows)+'</section>'
(directory/'index.html').write_text(shell('Privacidade e termos',hub,'../'))
shutil.copy(P/'app-ads.txt', D/'app-ads.txt')
for n in ['style.css','app.js']:shutil.copy(P/n,D/n)
(D/'.nojekyll').touch()
print(f'Build: {len(G)} jogos, {len(N)} posts. Saída: {D}')
