import html,json
from pathlib import Path

def load_guides():
    lines=Path(__file__).with_name('game-guides.txt').read_text().splitlines()
    guides={}
    heading=lines.pop(0).split('|')
    for line in lines:
        if line.startswith('# '):
            group=guides[line[2:]]=[heading]
        else:
            fields=line.split('|')
            assert len(fields)==7 and all(fields)
            group.append(fields)
    return guides

def questions(rows,index):
    heading,subtitle,desc,q1,a1,q2,a2=[html.escape(r[index]) for r in rows]
    body=f'<section class="game-help"><h2>{heading}</h2>'
    for q,a in [(q1,a1),(q2,a2)]:
        body+=f'<details><summary>{q}</summary><p>{a}</p></details>'
    return subtitle,html.unescape(desc),body+'</section>'

def directory(catalog,lang):
    i=['pt','en','es','de','fr','ru','ja'].index(lang)
    body='<div class="region-list">'
    for r,names in enumerate(catalog['reg']):
        names_here=[html.escape(x['n']) for x in catalog['rows'] if x['r']==r]
        body+=f'<h2>{html.escape(names[i])}</h2><p>'+ ' · '.join(names_here)+'</p>'
    return body+'</div>'
