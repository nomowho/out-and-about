"""Rebuild mobile-only WebP copies from existing JPEG derivatives. No upscaling.
Incremental (2026-11-28): a WebP that already exists and is newer than its source JPEG is kept as is,
so only new or replaced photos are encoded. Output is byte-identical to a full run. Use --all to re-encode everything."""
from pathlib import Path
from PIL import Image, ImageOps
import json,re,hashlib,sys
FORCE='--all' in sys.argv
root=Path(__file__).resolve().parents[1] if Path(__file__).parent.name=='src' else Path(r'C:\Users\nomo\out-and-about')
out=root/'src'/'mobile-images'; out.mkdir(exist_ok=True)
rels=set()
for page in [*(root/'stories').glob('*/index.html'),root/'stories/index.html',*(root/'series').glob('*/index.html')]:
 for tag in re.findall(r'<img\s[^>]+>',page.read_text(encoding='utf-8')):
  match=re.search(r'src="(?:https://img\.nomowho\.com)?/([^"?]+\.jpg)(?:\?[^"]*)?"',tag)
  if not match: continue
  rel=re.sub(r'\.[msl]\.jpg$','.jpg',match[1]); rels.add(rel)
manifest={};before=after=0;encoded=skipped=0
for rel in sorted(rels):
 original=root/rel
 if not original.exists():continue
 with Image.open(original) as im: base_ratio=im.width/im.height
 stem=original.with_suffix(''); candidates=[Path(str(stem)+'.s.jpg'),Path(str(stem)+'.m.jpg')]
 candidates=[p for p in candidates if p.exists()] or [original]
 variants=[];seen=set()
 for p in candidates:
  with Image.open(p) as im:
   im=ImageOps.exif_transpose(im).convert('RGB')
   if abs(im.width/im.height-base_ratio)>.03:continue
   im.thumbnail((720,2000),Image.Resampling.LANCZOS)
   if im.width in seen:continue
   seen.add(im.width)
   name=hashlib.sha256((rel+str(im.width)).encode()).hexdigest()[:16]+'.webp'
   dest=out/name
   if FORCE or not dest.exists() or dest.stat().st_size==0 or dest.stat().st_mtime<p.stat().st_mtime:
    im.save(dest,'WEBP',quality=82,method=6);encoded+=1
   else:skipped+=1
   variants.append({'file':name,'width':im.width,'height':im.height})
   before+=p.stat().st_size;after+=(out/name).stat().st_size
 if variants:manifest[rel]=sorted(variants,key=lambda x:x['width'])
# 文章首圖（手機版容器固定 4:3）：從原圖裁成 4:3 再出 800／1200／1600 寬，避免 720 寬小圖被放大 2 倍而模糊（2026-11-29 Nomo：美景宮手機首圖好模糊）
# 以 'cover:<圖檔路徑>' 為鍵，只給文章首圖用，卡片與其他版位仍用上面的一般版本
cover_made=cover_skipped=0
for page in sorted((root/'stories').glob('*/index.html')):
 html=page.read_text(encoding='utf-8')
 box=re.search(r'<div class="cover">(.*?)</div>',html,re.S)
 if not box: continue
 tag=re.search(r'<img\s[^>]+>',box[1])
 if not tag: continue
 src=re.search(r'src="(?:https://img\.nomowho\.com)?/([^"?]+\.jpg)(?:\?[^"]*)?"',tag[0])
 if not src: continue
 rel=re.sub(r'\.[msl]\.jpg$','.jpg',src[1]); original=root/rel
 if not original.exists(): continue
 pos=re.search(r'object-position:\s*([\d.]+)%\s+([\d.]+)%',tag[0])
 fx,fy=(float(pos[1])/100,float(pos[2])/100) if pos else (.5,.5)
 with Image.open(original) as im0:
  im0=ImageOps.exif_transpose(im0).convert('RGB'); w,h=im0.size
  if w/h>4/3: cw,ch=round(h*4/3),h
  else: cw,ch=w,round(w*3/4)
  x,y=round((w-cw)*fx),round((h-ch)*fy)
  crop=None
  widths=[v for v in (800,1200,1600) if v<=cw]
  if not widths or (max(widths)<cw*.9 and cw<1600): widths.append(cw)
  variants=[]
  for W in widths:
   name=hashlib.sha256(('cover:'+rel+str(W)+str(round(fx,3))+str(round(fy,3))).encode()).hexdigest()[:16]+'.webp'
   dest=out/name; H=round(W*3/4)
   if FORCE or not dest.exists() or dest.stat().st_size==0 or dest.stat().st_mtime<original.stat().st_mtime:
    if crop is None: crop=im0.crop((x,y,x+cw,y+ch))
    crop.resize((W,H),Image.Resampling.LANCZOS).save(dest,'WEBP',quality=82,method=6);cover_made+=1
   else:cover_skipped+=1
   variants.append({'file':name,'width':W,'height':H})
 manifest['cover:'+rel]=variants
(out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'images':len(manifest),'variants':sum(map(len,manifest.values())),'source_bytes':before,'webp_bytes':after,'saving_percent':round((1-after/before)*100,1),'encoded':encoded,'skipped':skipped,'cover_made':cover_made,'cover_skipped':cover_skipped}))
