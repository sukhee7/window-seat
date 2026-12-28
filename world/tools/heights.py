# Real ground heights from the open "Terrain Tiles" set on AWS (SRTM and others). Writes data/<name>.json: metres above base, stored as decimetres
import math,io,json,base64,sys,urllib.request,concurrent.futures as cf
import numpy as np
from PIL import Image
P=dict(wall=(40.44063,116.56011,1500,12.5,14),machu=(-13.1631,-72.545,3200,20,14),christ=(-22.95193,-43.21047,7600,40,13))
def bake(k):
    lat,lon,R,s,z=P[k];n=int(2*R/s)+1;N=2**z;c=np.linspace(-R,R,n);E,S=np.meshgrid(c,c)
    la=np.radians(lat-S/111320);lo=lon+E/(111320*math.cos(math.radians(lat)))
    X=(lo+180)/360*N*256-.5;Y=(1-np.log(np.tan(la)+1/np.cos(la))/math.pi)/2*N*256-.5
    x0,x1,y0,y1=[int(v)//256 for v in(X.min(),X.max()+1,Y.min(),Y.max()+1)];A=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256))
    def get(t):
        x,y=t;b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30).read();a=np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(float);return x,y,a[...,0]*256+a[...,1]+a[...,2]/256-32768
    with cf.ThreadPoolExecutor(8) as ex:
        for x,y,a in ex.map(get,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):A[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a
    X-=x0*256;Y-=y0*256;i=X.astype(int);j=Y.astype(int);u=X-i;v=Y-j
    h=(A[j,i]*(1-u)+A[j,i+1]*u)*(1-v)+(A[j+1,i]*(1-u)+A[j+1,i+1]*u)*v
    base=float(round(h[n//2,n//2]));json.dump(dict(n=n,s=s,base=base,h=base64.b64encode(((h-base)*10).round().astype('<i2').tobytes()).decode()),open(f'data/{k}.json','w'))
    np.save(f'/tmp/claude-0/s/454672018691/scratchpad/{k}.npy',h);im=(h-h.min())/(h.max()-h.min());gy,gx=np.gradient(h,s);sh=np.clip(.6-.5*gx-.4*gy,0,1);Image.fromarray(np.uint8(np.stack([im*sh*255,sh*200,(1-im)*255],-1))).resize((600,600)).save(f'/tmp/claude-0/s/454672018691/scratchpad/w/h_{k}.png');return k,n,base,h.min(),h.max()
if __name__=='__main__':
    for k in sys.argv[1:] or P:print(*bake(k))
