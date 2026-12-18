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
def social_links():
    networks = [
        ('YouTube', 'https://www.youtube.com/channel/UCHtkgpgfdahYTd-MgXxcbDQ',
         'M23.5 6.3Q23 4.2 21 4Q12 3 3 4Q1 4.2.5 6.3Q-.5 12 .5 17.7Q1 19.8 3 20Q12 21 21 20Q23 19.8 23.5 17.7Q24.5 12 23.5 6.3ZM9.6 8.3 16 12l-6.4 3.7Z'),
        ('TikTok', 'https://www.tiktok.com/@gustrixstudio?is_from_webapp=1&sender_device=pc',
         'M13 1h4c.3 3.2 2 5 5.2 5.4v4a10 10 0 0 1-5.2-1.6v7.4a7.4 7.4 0 1 1-6.4-7.3v4.2a3.3 3.3 0 1 0 2.4 3.1Z'),
        ('X', '', 'M1 2h6.6l5.6 7.5L19.7 2h2.4l-7.8 9L23 22h-6.6l-6-8L3.5 22H1l8.3-9.5ZM4.5 3.7l12.8 16.6h2.2L6.7 3.7Z'),
        ('Discord', '', 'M20 4.5a20 20 0 0 0-5-1.6l-.6 1.4a18 18 0 0 0-4.8 0L9 2.9a20 20 0 0 0-5 1.6Q.2 10 0 17.8q2.7 2.1 6.2 3.2l1.3-2.1-2.1-1 .5-.4q6.1 2.8 12.2 0l.5.4-2.1 1 1.3 2.1q3.5-1.1 6.2-3.2Q23.8 10 20 4.5ZM6 13a2 2.4 0 1 1 4 0 2 2.4 0 1 1-4 0Zm8 0a2 2.4 0 1 1 4 0 2 2.4 0 1 1-4 0Z')
    ]
    items = []
    for name, link, path in networks:
        icon = f'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="{path}"/></svg>'
        if link:
            items.append(f'<a href="{e(link)}" target="_blank" rel="noopener noreferrer" aria-label="{name} (abre em nova aba)" title="{name}">{icon}</a>')
        else:
            items.append(f'<button type="button" disabled aria-label="{name} — Em breve" title="{name} — Em breve">{icon}</button>')
    return '<nav class="socials" aria-label="Redes sociais">' + ''.join(items) + '</nav>'

SOCIALS = social_links()

email = e(S['email'])
contact_row = f"""<div class="contact-row"><a href="mailto:{email}">{email}</a>
<button type="button" class="copy-email" aria-live="polite">Copiar e-mail</button></div>"""
contact_dialog = f"""<dialog id="contact-panel" aria-labelledby="contact-title">
<form method="dialog"><button aria-label="Fechar contato">×</button></form>
<h2 id="contact-title">Fale com a Gustrix</h2>{contact_row}
<a class="button" href="mailto:{email}">Abrir aplicativo de e-mail</a></dialog>"""

def shell(title,body,base='',desc='Jogos independentes de RPG, sobrevivência e estratégia.'):return f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)} · {e(S['title'])}</title><meta name="description" content="{e(desc)}"><meta name="theme-color" content="#101313"><link rel="icon" href="{base}media/logo.png"><link rel="stylesheet" href="{base}style.css?v=legal7"></head><body><a class="skip" href="#main">Pular para o conteúdo</a><header>{SOCIALS}<a class="brand" href="{base}index.html" aria-label="Gustrix Studio — início"><img src="{media(S.get('logo'),base)}" alt=""><span>GUSTRIX<small>STUDIO</small></span></a></header><main id="main">{body}</main><footer><a class="footer-brand" href="{base}index.html">GUSTRIX <small>STUDIO</small></a><a href="{base}legal/">Privacidade e termos</a><a href="mailto:{email}" aria-haspopup="dialog" id="show-contact">Contato</a><a href="{base}admin.html">Área do estúdio ↗</a></footer>{contact_dialog}<dialog id="lightbox"><button aria-label="Fechar imagem" class="close">×</button><img alt="Captura ampliada do jogo"></dialog><script src="{base}app.js?v=legal7" defer></script></body></html>'''
def gamecard(g,i):return f'''<a class="game-card" href="jogos/{e(g['slug'])}.html"><div class="game-art"><img src="{media(g['cover'])}" alt="{e(g['title'])}" loading="lazy"><span class="status">{e(g['status'])}</span><span class="open-arrow">↗</span></div><div class="game-caption"><div><h3>{e(g['title'])}</h3><p>{e(g['genre'])} <span>·</span> {e(g['platforms'])}</p></div></div></a>'''
featured = sorted(G, key=lambda game: not game.get('featured'))
slides = ''.join(f"""
<a data-game="{e(game['slug'])}" class="portal-slide" href="jogos/{e(game['slug'])}.html" {'inert' if i else ''}>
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
    {contact_row} {social}
  </div>
</section>"""
(D/'index.html').write_text(shell('Início',body))
worlds = {
    'ecos-da-ultima-torre': ('Das ruas de Valdora ao topo da torre', ['Valdora', 'Combate por turnos', 'Equipamentos']),
    'last-stand': ('Defenda a cápsula', ['A linha de defesa', 'Sobreviventes', 'Cartas de melhoria']),
    'maroven': ('Uma criatura por combate', ['Mapa das expedições', 'Duelo de campanha', 'Escolha no Draft']),
}

def game_page(g, buttons, legal):
    slug = g['slug']
    title = e(g['title'])
    intro = e(g['summary'])
    meta = ' · '.join(e(g[k]) for k in ('genre','platforms','status'))
    art = media(g['cover'],'../')
    story = paragraphs(g['description'])
    back = '<a class="return" href="../index.html#jogos">← Todos os jogos</a>'
    labels = worlds.get(slug, ('', []))[1]
    gallery = ''
    frames = []
    for i, image in enumerate(g.get('gallery', [])):
        label = e(labels[i] if i < len(labels) else f'Captura {i+1}')
        src = media(image,'../')
        frames.append(f'<button class="scene" data-image="{src}" aria-label="Ampliar {label}"><img src="{src}" alt="{label}"><span>⤢ &nbsp; {label}</span></button>')
    gallery = ''.join(frames)
    if slug == 'ecos-da-ultima-torre':
        embers = ''.join(f'<i style="left:{(n*37)%100}%;bottom:{n*13%66}%;animation-delay:-{n*.73}s"></i>' for n in range(38))
        body = f"""
        <div class="valley" style="--view:url('{art}')">{back}{embers}
          <div class="pitch"><small>{meta}</small><h1>{title.replace(' da ', ' <em>da</em><br>')}</h1>
          <div class="filigree">✦</div><p>{intro}</p>{buttons}</div>
        </div>
        <section class="journal"><div><small>Crônicas de Avarin</small><h2>Das ruas de Valdora<br>ao topo da torre</h2>{story}
          <nav aria-label="Cenas da jornada"></nav></div><div class="plates">{gallery}</div></section>"""
    elif slug == 'last-stand':
        body = f"""
        <div class="bunker">{back}<div class="poster"><h1><img src="../media/02-banner-1024x500.png" alt="{title}"></h1>
        <div class="pitch"><small>{meta}</small><p>{intro}</p>{buttons}</div></div>
        <div class="hazard"></div>
        <section class="station"><div><small>// Base de operações</small><h2>Defenda a cápsula</h2>{story}
        <nav aria-label="Telas da base"></nav></div>
        <div class="monitor"><div class="signal">● &nbsp; SISTEMA DE DEFESA <span>CAM 01</span></div>{gallery}</div></section></div>"""
    elif slug == 'maroven':
        paths = [
          ('Captura','Encontre sua próxima forma','Cada região abriga criaturas exclusivas. Você tem poucas tentativas de captura. Vale gastar um catalisador agora ou guardá-lo para um encontro raro?'),
          ('Campanha','Uma criatura por combate','Antes de cada duelo, escolha uma criatura e assuma sua forma até o fim da luta. Combine as habilidades dela para vencer os chefes da campanha.'),
          ('Arena Draft','Uma escolha a cada vitória','Escolha uma entre três criaturas, equipe quatro habilidades e grave quatro marcas. A cada vitória, escolha uma relíquia para sobreviver ao próximo duelo.')]
        runes = ''.join(f'<button aria-pressed="{str(i==0).lower()}"><b><svg viewBox="0 0 48 48" aria-hidden="true"><path d="{path}"/></svg></b>{paths[i][0]}</button>' for i,path in enumerate(['M24 4 41 24 24 44 7 24Z M7 24Q24 5 41 24Q24 43 7 24Z M24 19 28 24 24 29 20 24Z','M6 40 24 6 42 40Z M14 40 24 21 34 40 M17 20 24 26 31 20','M9 6 39 36M39 6 9 36M6 28 20 42M28 42 42 28M24 4 28 10 24 16 20 10Z']))
        panels = ''.join(f'<div class="reading" {"" if i==0 else "hidden"}><div><h2>{heading}</h2><p>{copy}</p></div>{frames[i] if i<len(frames) else ""}</div>' for i,(_,heading,copy) in enumerate(paths))
        body = f"""{back}<h1 class="oracle"><img src="{art}" alt="{title}"></h1>
        <section class="arcana"><a class="button" href="../maroven/bestiario/index.html">✧ Bestiário de Maroven</a><br><small>{meta}</small><p>{intro}</p>
        <nav aria-label="Modos de jogo">{runes}</nav><div aria-live="polite">{panels}</div>{buttons}</section>{''.join(frames[3:])}"""
    else:
        body = f'{back}<section class="journal"><div><h1>{title}</h1>{intro}{story}{buttons}</div><img src="{art}" alt=""></section>{gallery}'
    return f'<article class="world {e(slug)}">{body}<div class="legal">{legal}</div></article>'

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

from zipfile import ZipFile
book=D/'best'
book.mkdir()
for file in (P/'best').glob('*.*'):
    shutil.copy(file,book)
for pack in (P/'best/packs').glob('*.zip'):
    with ZipFile(pack) as z:
        for asset in ('map.webp','r11.webp'):
            if asset in z.namelist():z.extract(asset,book)
path=D/'maroven/bestiario'
path.mkdir(parents=True,exist_ok=True)
title='Bestiário de Maroven'
(path/'index.html').write_text(shell(title,'<link rel="stylesheet" href="/best/book.css?v=4"><div id="codex"><div class="crest"><a href="../../jogos/maroven.html">← MAROVEN</a><h1>Bestiário de Maroven</h1>✧ ── ◆ ── ✧</div><div id="indexBook"></div></div><script defer src="/best/book.js?v=4"></script>','../../',title))
from publish import publish
publish(D, S, G, N)
