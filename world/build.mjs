// node build.mjs [--thumbs] -> out/: index.html, game.js and data/<wonder>.js (photos, facts, quiz, ground heights). out/all.html is everything in one file
import{build}from'esbuild';import{readFileSync as R,writeFileSync as W,mkdirSync,existsSync,readdirSync}from'fs';import{execFileSync}from'child_process';
const js=(await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2022',legalComments:'none',logLevel:'warning'})).outputFiles[0].text;
const d=JSON.parse(execFileSync('python3',['-B','-c',`
import sys,json,io,base64;sys.path.insert(0,'../src')
from lessons import LESSONS;from PIL import Image
c=json.load(open('../src/credits.json'));A={}
for k,L in LESSONS.items():
    o=[]
    for n,crop,t,f,a in L['photos']:
        im=Image.open(f'../src/photos/{n}.jpg').convert('RGB');w,h=im.size
        if crop: im=im.crop((int(crop[0]*w),int(crop[1]*h),int(crop[2]*w),int(crop[3]*h)))
        im.thumbnail((1200,1200),Image.LANCZOS);b=io.BytesIO();im.save(b,'JPEG',quality=76,optimize=True,progressive=True)
        o.append(dict(title=t,fact=f,alt=a,by=c[n]['by'],page=c[n]['page'],licence=c[n]['licence'],licenceUrl=c[n]['url'],change='cropped and resized' if crop else 'resized',src='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()))
    A[k]=dict(photos=o,quiz=[dict(photo=p,ask=q,answers=a,right=r,hint=h,why=w) for p,q,a,r,h,w in L['quiz']])
print(json.dumps(A))`],{maxBuffer:1e9}));
const safe=s=>s.replace(/<\/(script)/gi,'<\\/$1'),lic='/* Three.js, MIT licence, (c) 2010-2026 three.js authors */\n';
const page=R('src/page.html','utf8').replace('FONT',()=>'data:font/woff2;base64,'+R('../src/static/fonts/fredoka-latin-wght-normal.woff2').toString('base64'));
const thumbs=existsSync('thumbs')?'window.THUMBS='+JSON.stringify(Object.fromEntries(readdirSync('thumbs').map(f=>[f.replace('.jpg',''),'data:image/jpeg;base64,'+R('thumbs/'+f).toString('base64')]))):'';
mkdirSync('out/data',{recursive:true});const data={};for(const k in d)data[k]=`(window.LESSONS??={}).${k}=${JSON.stringify(d[k])};`+(existsSync(`data/${k}.json`)?`(window.HEIGHTS??={}).${k}=${R(`data/${k}.json`,'utf8')};`:'');
const ver=Date.now().toString(36);for(const k in data)W(`out/data/${k}.js`,data[k]);W('out/game.js',lic+js);
W('out/index.html',page.replace('<!--DATA-->',()=>`<script>${safe(thumbs)}</script><script src="game.js?v=${ver}"></script>`));
W('out/all.html',page.replace('<!--DATA-->',()=>`<script>${safe(thumbs)}</script><script>${safe(Object.values(data).join('\n'))}</script><script>${lic}${safe(js)}</script>`));console.log('game',js.length>>10,'KB');
