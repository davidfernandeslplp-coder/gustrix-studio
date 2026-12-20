from guides import load_guides, questions, directory
from responsive import renderer
from legal import local_document
import re, html, json, posixpath
from pathlib import Path
from urllib.parse import quote

ROOT = 'https://gustrix.com.br'
LANGS = {'pt':'Português','en':'English','es':'Español','ru':'Русский','de':'Deutsch','fr':'Français','ja':'日本語'}
PREVIEWS = {'last-stand':'/media/02-banner-1024x500.png','maroven':'/media/maroven.png','ecos-da-ultima-torre':'/media/ecos-cover.webp'}

def publish(dist, site, games, posts):
    rows = [s.split('|') for s in Path(__file__).with_name('translations.txt').read_text().splitlines() if s]
    assert all(len(r)==len(LANGS) for r in rows)
    pattern = re.compile('|'.join(re.escape(r[0]) for r in sorted(rows,key=lambda r:-len(r[0]))))
    pages = {f'jogos/{g["slug"]}.html':g for g in games}
    pages.update({f'novidades/{p["slug"]}.html':p for p in posts})
    pages['index.html'] = {'title':site['title'],'summary':'Jogos independentes de RPG, sobrevivência e estratégia.','cover':'/media/logo.png'}
    pages['maroven/bestiario/index.html'] = dict(title='Bestiário de Maroven',summary='Explore as 120 criaturas e os 12 guardiões de Maroven. Filtre por raridade, natureza ou região e navegue pelo mapa.',cover='/media/maroven.png')
    guides=load_guides()
    catalog=json.loads((dist/'best/data.json').read_text())
    optimize=renderer(dist)
    sitemap = []
    ga = site.get('analytics_id','').strip() if site.get('analytics_id') else ''
    if not re.fullmatch('G-[A-Z0-9]+',ga): ga=''
    for file in list(dist.rglob('*.html')):
        key = file.relative_to(dist).as_posix()
        raw = file.read_text()
        if key in ['admin.html','404.html']:
            file.write_text(raw.replace('</head>','<meta name="robots" content="noindex"></head>'))
            continue
        entry = pages.get(key,{})
        title = entry.get('title') or html.unescape(re.search('<title>(.*?)</title>',raw)[1]).split(' · Gustrix')[0]
        game = key.startswith('jogos/')
        picture = PREVIEWS.get(entry.get('slug'),entry.get('cover') or '/media/logo.png')
        if not picture.startswith('https://'): picture=ROOT+'/'+quote(picture.lstrip('/'))
        def route(lang, page=key):
            return ('/' if lang=='pt' else '/'+lang+'/') + page.removesuffix('index.html') if page=='index.html' or page.endswith('/index.html') else ('/' if lang=='pt' else '/'+lang+'/')+page
        document = key.startswith(('privacidade/', 'termos/'))
        languages = LANGS
        alternates = ''.join(f'<link rel="alternate" hreflang="{l}" href="{ROOT}{route(l)}">' for l in languages)
        alternates += f'<link rel="alternate" hreflang="x-default" href="{ROOT}{route("pt")}">'
        for index, lang in enumerate(languages):
            mapping = {row[0]:row[index] for row in rows}
            def tr(s): return pattern.sub(lambda m:mapping[m[0]],s)
            def href(m):
                value=m[1]
                if value.endswith('?original=pt'): return 'href="/'+value.removeprefix('../../')+'"'
                if value.startswith(('#','/')) or ':' in value: return m[0]
                page,sep,frag=value.partition('#')
                dest=posixpath.normpath(posixpath.join(posixpath.dirname(key),page))
                if page.endswith('/') and dest.split('/')[0] in ('privacidade','termos','legal'):
                    dest += '/index.html'
                    path=route(lang,dest)
                else:
                    path=route(lang,dest) if dest in pages else '/'+dest+('/' if page.endswith('/') else '')
                return 'href="'+path+sep+frag+'"'
            content=raw
            if ga and entry:
                content=content.replace('</footer>','<button id="stats-settings">Estatísticas</button></footer><aside id="stats" hidden data-id="'+ga+'"><span>Permitir que o Google Analytics registre páginas vistas e cliques para a Gustrix?</span> <button value="yes">Permitir</button> <button value="no">Recusar</button></aside>')
            if lang!='pt':
                if document:
                    content, translated = local_document(key,lang,content)
                # Translate copy and accessibility labels without changing paths, slugs or artwork.
                content=re.sub(r'(<[^>]+>)|([^<]+)',lambda m:re.sub(r'((?:alt|title|aria-label|aria-roledescription|content)=")([^"]*)"',lambda a:a[1]+tr(a[2])+'"',m[1]) if m[1] else tr(m[2]),content)
                if document:
                    content=content.replace('<!--document-body-->',translated)
                content=content.replace('lang="pt-BR"',f'lang="{lang}"',1)
                content=re.sub(r'((?:src|data-image)="|url\(\x27)(?:\.\./)*media/',r'\1/media/',content)
                content=re.sub(r'(src=")(?:\.\./)*app.js',r'\1/app.js',content)
            content=re.sub(r'href="([^"]*)"',href,content)
            content=optimize(content,key)
            canonical=ROOT+route(lang)
            sitemap.append(canonical)
            desc=tr(entry.get('summary') or title)
            if game and entry.get('description') and entry.get('slug')!='maroven':
                desc+=' '+tr(entry['description'].split('\n')[0])
            if key=='index.html':
                desc=tr('Conheça os jogos da Gustrix Studio para Android. Explore Ecos da Última Torre, Last Stand e Maroven e acompanhe as novidades do estúdio.')
            label=tr(title)+(' · Gustrix Studio' if key!='index.html' else ' — '+tr(entry['summary']))
            slug=entry.get('slug')
            book=key=='maroven/bestiario/index.html'
            if game and slug in guides:
                subtitle,desc,faq=questions(guides[slug],index)
                label=f'{title} — {subtitle} | Gustrix'
                content=content.replace('<div class="legal">',faq+'<div class="legal">',1)
            if book:
                content=content.replace('<div id="indexBook"></div>','<div id="indexBook">'+directory(catalog,lang)+'</div>')
            content=content.replace('style.css?v=legal7','style.css?v=guides1')
            content=re.sub('<title>.*?</title>',lambda _:f'<title>{html.escape(label)}</title>',content)
            content=re.sub('<meta name="description"[^>]*>',lambda _:'<meta name="description" content="'+html.escape(desc)+'">',content)
            tags={'og:title':label,'og:description':desc,'og:url':canonical,'og:image':picture,'og:image:alt':title,'og:type':'article' if key.startswith('novidades/') else 'website','og:site_name':'Gustrix Studio','twitter:card':'summary_large_image','twitter:title':label,'twitter:description':desc,'twitter:image':picture}
            head=alternates+f'<link rel="canonical" href="{canonical}">'
            for tag,val in tags.items():
                attr='name' if tag.startswith('twitter') else 'property'
                head+=f'<meta {attr}="{tag}" content="{html.escape(val)}">'
            schema={'@context':'https://schema.org','@type':'VideoGame' if game else 'WebSite' if key=='index.html' else 'WebPage','name':tr(title),'url':canonical,'description':desc,'image':picture,'inLanguage':lang}
            if game: schema.update(gamePlatform=entry['platforms'],genre=tr(entry['genre']),publisher={'@type':'Organization','name':site['title']})
            if game:
                schema.update(operatingSystem=entry['platforms'],applicationCategory='GameApplication')
                if entry.get('play_url'): schema['installUrl']=entry['play_url']
                if slug=='maroven':schema['subjectOf']=ROOT+route(lang,'maroven/bestiario/index.html')
            if book:
                schema.update({'@type':'CollectionPage','about':{'@type':'VideoGame','name':'Maroven','url':ROOT+route(lang,'jogos/maroven.html')},
                               'mainEntity':{'@type':'ItemList','numberOfItems':len(catalog['rows']),'itemListElement':[x['n'] for x in catalog['rows']]}})
            head+='<script type="application/ld+json">'+json.dumps(schema).replace('<',r'\u003c')+'</script>'
            if entry or document or key=="legal/index.html":
                options=''.join(f'<option value="{l}" {"selected" if l==lang else ""}>{name}</option>' for l,name in LANGS.items())
                content=content.replace('</header>',f'<label class="language"><span aria-hidden="true">{lang.upper()} ▾</span><select aria-label="Idioma / Language">{options}</select></label></header>',1)
                texts={k:mapping[k] for k in ['Copiar e-mail','Copiado ✓','Copie o texto selecionado','Pausar troca automática','Retomar troca automática']}
                head+='<script>window.ui='+json.dumps(texts)+';</script>'
            target=dist/key if lang=='pt' else dist/lang/key
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_text(content.replace('</head>',head+'</head>'))
    (dist/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+html.escape(u)+'</loc></url>' for u in sitemap)+'</urlset>')
    (dist/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+ROOT+'/sitemap.xml\n')
