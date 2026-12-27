// node build.mjs -> out/index.html, one file that opens by double-click. Facts, photos and quiz come from ../src/lessons.py
import{build}from'esbuild';import{readFileSync as R,writeFileSync,mkdirSync}from'fs';import{execFileSync}from'child_process';
const js=(await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2022',legalComments:'none',logLevel:'warning'})).outputFiles[0].text;
const d=JSON.parse(execFileSync('python3',['-B','-c',`
import sys,json,io,base64;sys.path.insert(0,'../src')
from lessons import LESSONS;from PIL import Image
c=json.load(open('../src/credits.json'));L=LESSONS['taj'];o=[]
for n,crop,t,f,a in L['photos']:
    im=Image.open(f'../src/photos/{n}.jpg').convert('RGB');w,h=im.size
    if crop: im=im.crop((int(crop[0]*w),int(crop[1]*h),int(crop[2]*w),int(crop[3]*h)))
    im.thumbnail((1200,1200),Image.LANCZOS);b=io.BytesIO();im.save(b,'JPEG',quality=78,optimize=True,progressive=True)
    o.append(dict(title=t,fact=f,alt=a,by=c[n]['by'],page=c[n]['page'],licence=c[n]['licence'],licenceUrl=c[n]['url'],change='cropped and resized' if crop else 'resized',src='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()))
print(json.dumps(dict(photos=o,quiz=[dict(photo=p,ask=q,answers=a,right=r,hint=h,why=w) for p,q,a,r,h,w in L['quiz']])))`],{maxBuffer:1e8}));
const safe=s=>s.replace(/<\/(script)/gi,'<\\/$1');let h=R('src/page.html','utf8');
h=h.replace('FONT',()=>'data:font/woff2;base64,'+R('../src/static/fonts/fredoka-latin-wght-normal.woff2').toString('base64')).replace('/*LESSON*/0',()=>safe(JSON.stringify(d))).replace('/*GAME*/',()=>'/* Three.js, MIT licence, (c) 2010-2026 three.js authors */\n'+safe(js));
mkdirSync('out',{recursive:true});writeFileSync('out/index.html',h);console.log('out/index.html',(h.length/1e6).toFixed(2),'MB; game code',js.length>>10,'KB');
