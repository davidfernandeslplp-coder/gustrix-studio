"""Run locally with ImageMagick when the source artwork changes."""
import hashlib,json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def generate():
    out=root/'media'/'web'
    out.mkdir(exist_ok=True)
    catalog={}
    for src in sorted((root/'media').iterdir()):
        if src.suffix.lower() not in ('.png','.webp','.jpg'):continue
        name=src.stem
        if name.startswith('Última'): name='resistencia'
        if not name.isascii() or name=='city':continue
        widths={'logo':[144],'ecos-cover':[480,800,1200],'resistencia':[480,800,1024],'maroven':[512,1024]}.get(name,[480,768] if name.startswith(('ecos','maroven-')) else [720,1024] if name.startswith('02') else [720,1280])
        digest=hashlib.sha256(src.read_bytes()).hexdigest()
        sizes=[]
        for width in widths:
            dest=out/f'{name}-{width}-{digest[:8]}.webp'
            subprocess.run(['convert',src,'-auto-orient','-resize',f'{width}x>','-strip','-quality','94' if name=='logo' else '86',dest],check=True)
            w,h=map(int,subprocess.check_output(['identify','-format','%w %h',dest]).split())
            sizes.append([w,h,'/media/web/'+dest.name])
        catalog[src.name]=[digest,sizes]
    (root/'scripts/web-images.json').write_text(json.dumps(catalog,indent=2,ensure_ascii=False))
if __name__=='__main__':generate()
