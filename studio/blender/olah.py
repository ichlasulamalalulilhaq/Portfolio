"""Membersihkan noise dan mengemas peta cahaya menjadi gambar web."""
import sys,numpy as np,cv2,oidn,os
from PIL import Image
I='/tmp/bk/hasil/';O=sys.argv[1]
def isi(a):
    m=(a.sum(2)>1e-5).astype('f4');P=[(a*m[...,None],m)]
    while min(P[-1][1].shape)>2:
        x,w=P[-1];P.append((cv2.resize(x,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.resize(w,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)))
    f=P[-1][0]/np.maximum(P[-1][1],1e-6)[...,None]
    for x,w in reversed(P[:-1]):
        f=cv2.resize(f,(x.shape[1],x.shape[0]),interpolation=cv2.INTER_LINEAR);c=x/np.maximum(w,1e-6)[...,None];b=(w>.01)[...,None];f=np.where(b,c,f)
    return f.astype('f4')
def bersih(a):
    a=np.ascontiguousarray(isi(a));r=np.zeros_like(a);d=oidn.NewDevice();oidn.CommitDevice(d);f=oidn.NewFilter(d,'RTLightmap')
    oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]);oidn.SetSharedFilterImage(f,'output',r,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]);oidn.CommitFilter(f);oidn.ExecuteFilter(f);print(oidn.GetDeviceError(d));return r
d={n:bersih(np.load((I if n!='benda' else '/tmp/bk/hasil2/')+n+'.npy').astype('f4')) for n in('belakang','lantai','kiri','kanan','benda')}
b=d['belakang'];h=b.shape[0];z=b[int(h*.45):int(h*.95)];med=np.median(z.reshape(-1,3),0);print('median',med,'pct',np.percentile(z.mean(2),[1,10,50,90,99]))
rng=np.random.default_rng(1)
def simpan(a,n,q=90):
    v=np.sqrt(np.clip(a*.97/med/2.5,0,1))*255+rng.random(a.shape)-.5;im=Image.fromarray(np.clip(np.round(v),0,255).astype('u1'));im.save(O+n+'.webp',quality=q,method=6);print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB');return im
for n in('belakang','lantai','kiri','kanan'):simpan(d[n],n,92)
B=simpan(d['benda'],'cahaya',86);B.resize((1536,1536),Image.LANCZOS).save(O+'cahaya-kecil.webp',quality=86,method=6)
Image.open('/tmp/bk/hasil2/gambar.png').convert('RGB').save(O+'gambar.webp',quality=86,method=6)
