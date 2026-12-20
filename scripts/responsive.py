"""Use prebuilt variants only while they match the current CMS artwork."""
import hashlib, json, re
from pathlib import Path

def renderer(dist):
    manifest=json.loads(Path(__file__).with_name('web-images.json').read_text())
    assets={}
    for name,(digest,sizes) in manifest.items():
        source=dist/'media'/name
        if source.is_file() and hashlib.sha256(source.read_bytes()).hexdigest()==digest and all((dist/url[1:]).is_file() for _,_,url in sizes):
            assets[name]=sizes

    def render(content,key):
        first=True
        def image(m):
            nonlocal first
            tag,name=m[0],m[2]
            if name not in assets:return tag
            choices=assets[name]
            w,h,url=choices[-1]
            attrs=' decoding="async"'
            if name=='logo.png':
                attrs+=' style="height:auto"'
            else:
                if 'draggable=' in tag:
                    size='(max-width: 700px) 100vw, (max-width: 1350px) 69vw, 930px'
                    attrs+=' fetchpriority="'+('high' if first else 'low')+'"'
                elif key=='index.html':
                    attrs+=' style="height:auto"'
                    size='(max-width: 700px) 100vw, (max-width: 1350px) 69vw, 930px'
                else:
                    size='(max-width: 700px) 100vw, '+('480px' if h>w else '1100px')
                    if first and h<w:attrs+=' fetchpriority="high"'
                    elif 'loading=' not in tag:attrs+=' loading="lazy"'
                    attrs+=' style="height:auto"'
                attrs+=' srcset="'+', '.join(f'{path} {width}w' for width,_,path in choices)+'" sizes="'+size+'"'
                first=False
            return tag.replace(m[1],url,1).replace('<img ',f'<img width="{w}" height="{h}"'+attrs+' ',1)
        content=re.sub(r'<img [^>]*?\bsrc="((?:\.\./|/)*media/([^"]+))"[^>]*>',image,content)
        if 'logo.png' in assets:
            content=content.replace('rel="icon" href="/media/logo.png"','rel="icon" href="'+assets['logo.png'][0][2]+'"')
        return content
    return render
