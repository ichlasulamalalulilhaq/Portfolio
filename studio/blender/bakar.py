"""Membakar cahaya ke peta cahaya, lalu menulis ruangan sebagai satu berkas ringkas untuk web."""
import sys,json,time,struct;sys.path.insert(0,'/home/claude/kerja/bakar')
from dunia import *
import numpy as np, cv2
UK=int(sys.argv[1]);SPP=int(sys.argv[2]);OUT='/tmp/bk/hasil2/';import os;os.makedirs(OUT,exist_ok=True)
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:.0f}s]',*a,flush=True)
o=muat();R=ruang('#e2e6ef');cahaya()
IDS=[];
# --- atlas gambar
pak={}
for x in o:
    if x['tex']!='-':
        u=np.empty(len(x.data.loops)*2,'f');x.data.uv_layers[0].data.foreach_get('uv',u);u=u.reshape(-1,2);co=np.array([v.co for v in x.data.vertices]);d=np.sort(co.max(0)-co.min(0))
        pak[x.name]=(x,u,u.min(0),u.max(0))
ker=[]
DENS={'statis':120,'laptop':420,'bingkai':330,'papan':230,'kamera':260,'kotakpos':420,'paper':330,'absensi':560,'portfolio':520}
for nm,(x,u,a,b) in pak.items():
    im=cv2.imread(D+x['tex']+'.png',cv2.IMREAD_UNCHANGED);h,w=im.shape[:2]
    if im.shape[2]==4:
        al=im[:,:,3:]/255.;im=(im[:,:,:3]*al+np.array([0x66,0xbd,0xff])*(1-al)).astype('uint8') if x['tex']=='t4' else im[:,:,:3]
    x0,x1=int(max(0,a[0])*w),int(min(1,b[0])*w+.999);y0,y1=int((1-min(1,b[1]))*h),int((1-max(0,a[1]))*h+.999);c=im[y0:y1,x0:x1]
    ed=x.data;L=[ (ed.vertices[e.vertices[0]].co-ed.vertices[e.vertices[1]].co).length for e in ed.edges];sisi=sorted(L)[-1]
    k=min(1,DENS.get(x['id'],250)*(1.6 if x['tex']=='t2' else 1)*sisi/math.hypot(*c.shape[:2]));c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);ker.append((nm,c))
ker.sort(key=lambda q:-q[1].shape[0]);AW=2048;px=16;py=0;bh=16;G=np.full((4096,AW,3),255,'uint8');POS={}
px=4;py=16;bh=0;P=6
for nm,c in ker:
    h,w=c.shape[:2]
    if px+w+2*P>AW:px=4;py+=bh;bh=0
    G[py:py+h+2*P,px:px+w+2*P]=cv2.copyMakeBorder(c,P,P,P,P,cv2.BORDER_REPLICATE);POS[nm]=(px+P,py+P,w,h);px+=w+2*P;bh=max(bh,h+2*P)
AH=py+bh;AH=(AH+3)//4*4;G=G[:AH];cv2.imwrite(OUT+'gambar.png',G);log('atlas',AW,AH)
for x in o:
    me=x.data;n=len(me.loops);u=np.full((n,2),[4/AW,1-4/AH],'f')
    if x.name in POS:
        _,q,a,b=pak[x.name];a=np.maximum(a,0);b=np.minimum(b,1);X,Y,w,h=POS[x.name];f=(q-a)/np.maximum(b-a,1e-6);u[:,0]=(X+f[:,0]*w)/AW;u[:,1]=1-(Y+(1-f[:,1])*h)/AH
    while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
    # gambar untuk pantulan warna tetap memakai atlas
    me.uv_layers.new(name='A').data.foreach_set('uv',u.ravel());me.uv_layers.new(name='L')
    w=np.ones((n,4),'f')
    if x['v']:
        ca=me.color_attributes[0];q=np.empty(len(ca.data)*4,'f');ca.data.foreach_get('color',q);q=q.reshape(-1,4)
        if ca.domain=='POINT':
            vi=np.empty(n,'i');me.loops.foreach_get('vertex_index',vi);q=q[vi]
        w[:]=q
    elif x['tex']=='-':w[:,:3]=lin(x['hx'])
    while me.color_attributes:me.color_attributes.remove(me.color_attributes[0])
    me.color_attributes.new('W','FLOAT_COLOR','CORNER').data.foreach_set('color',w.ravel())
    if x['id'] not in IDS:IDS.append(x['id'])
    g=me.attributes.new('g','INT','FACE');g.data.foreach_set('value',np.full(len(me.polygons),IDS.index(x['id']),'i'))
    nn=np.empty(n*3,'f');me.corner_normals.foreach_get('vector',nn);me.attributes.new('N','FLOAT_VECTOR','CORNER').data.foreach_set('vector',nn)
    s=me.attributes.new('s','FLOAT_VECTOR','FACE');s.data.foreach_set('vector',np.tile(np.array([x['r'],x['m'],1. if x['u'] else 0.],'f'),len(me.polygons)))
import bmesh
for x in o:
    bm=bmesh.new();bm.from_mesh(x.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5);bm.to_mesh(x.data);bm.free()
bpy.data.images.load(OUT+'gambar.png');IMG=bpy.data.images['gambar.png']
BK=bpy.data.images.new('peta',UK,UK,float_buffer=True,alpha=False);BK.colorspace_settings.name='Non-Color'
m=bpy.data.materials.new('satu');m.use_nodes=True;N=m.node_tree.nodes;K=m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.7;b.inputs['Specular IOR Level'].default_value=0
def node(t,**k):
    q=N.new(t)
    for a,v in k.items():setattr(q,a,v)
    return q
uv=node('ShaderNodeUVMap',uv_map='A');ti=node('ShaderNodeTexImage',image=IMG);K.new(uv.outputs[0],ti.inputs[0]);wc=node('ShaderNodeVertexColor',layer_name='W')
mu=node('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');mu.inputs['Factor'].default_value=1;K.new(ti.outputs[0],mu.inputs['A']);K.new(wc.outputs[0],mu.inputs['B'])
cl=node('ShaderNodeMix',data_type='RGBA',blend_type='DARKEN');cl.inputs['Factor'].default_value=1;cl.inputs['B'].default_value=(.86,.86,.86,1);K.new(mu.outputs['Result'],cl.inputs['A'])
li=node('ShaderNodeMix',data_type='RGBA',blend_type='LIGHTEN');li.inputs['Factor'].default_value=1;li.inputs['B'].default_value=(.02,.02,.02,1);K.new(cl.outputs['Result'],li.inputs['A']);K.new(li.outputs['Result'],b.inputs['Base Color'])
tj=node('ShaderNodeTexImage',image=BK);N.active=tj
bpy.ops.object.select_all(action='DESELECT')
for x in o:x.data.materials.clear();x.data.materials.append(m);x.select_set(True)
bpy.context.view_layer.objects.active=o[0];bpy.ops.object.join();S=bpy.context.object;S.name='benda';me=S.data
while len(me.materials)>1:me.materials.pop()
qn=np.empty(len(me.loops)*3,'f');me.attributes['N'].data.foreach_get('vector',qn);me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.normals_split_custom_set(qn.reshape(-1,3).tolist());me.update()
log('gabung',len(me.polygons),IDS)
me.uv_layers.active=me.uv_layers['L'];me.uv_layers['L'].active_render=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=0,area_weight=0,scale_to_bounds=False,correct_aspect=False)
bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
n=len(me.loops);u=np.empty(n*2,'f');me.uv_layers['L'].data.foreach_get('uv',u);u=u.reshape(-1,2)
g=np.empty(len(me.polygons),'i');me.attributes['g'].data.foreach_get('value',g);tot=np.empty(len(g),'i');me.polygons.foreach_get('loop_total',tot);gl=np.repeat(g,tot)
F={'statis':1,'papan':.9,'laptop':1.5,'bingkai':1.4,'kamera':1.6,'kotakpos':1.5,'kucing':1.5};f=np.array([F.get(i,2.0) for i in IDS],'f')[gl]
nf=np.empty(len(g)*3,'f');me.polygons.foreach_get('normal',nf);nf=nf.reshape(-1,3);cf=np.empty(len(g)*3,'f');me.polygons.foreach_get('center',cf);cf=cf.reshape(-1,3)
u*=f[:,None];me.uv_layers['L'].data.foreach_set('uv',u.ravel())
bm=bmesh.new();bm.from_mesh(me);ul=bm.loops.layers.uv['L'];lihat=set();pulau=0
for f0 in bm.faces:
    if f0.index in lihat:continue
    pulau+=1;st=[f0];lihat.add(f0.index)
    while st:
        f1=st.pop()
        for l in f1.loops:
            r=l.link_loop_radial_next
            if r is l or r.face.index in lihat:continue
            if (l[ul].uv-r.link_loop_next[ul].uv).length<1e-4 and (l.link_loop_next[ul].uv-r[ul].uv).length<1e-4:lihat.add(r.face.index);st.append(r.face)
bm.free();log('pulau',pulau)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=2.6/2048,shape_method='AABB',merge_overlap=False);bpy.ops.object.mode_set(mode='OBJECT')
me.uv_layers['L'].data.foreach_get('uv',u:=np.empty(n*2,'f'));u=u.reshape(-1,2);log('uv',u.min(0),u.max(0))
# --- tulis geometri
me.calc_loop_triangles();vi=np.empty(n,'i');me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)[vi];co=np.stack([co[:,0],co[:,2],-co[:,1]],1)
no=np.empty(n*3,'f');me.attributes['N'].data.foreach_get('vector',no);no=no.reshape(-1,3);no=np.stack([no[:,0],no[:,2],-no[:,1]],1)
wa=np.empty(n*4,'f');me.color_attributes['W'].data.foreach_get('color',wa);wa=wa.reshape(-1,4)[:,:3]
ua=np.empty(n*2,'f');me.uv_layers['A'].data.foreach_get('uv',ua);ua=ua.reshape(-1,2)
s=np.empty(len(g)*3,'f');me.attributes['s'].data.foreach_get('vector',s);s=np.repeat(s.reshape(-1,3),tot,0)
lo,hi=co.min(0),co.max(0)
q=np.zeros((n,24),'uint8')
q[:,0:6]=np.round((co-lo)/(hi-lo)*65535).astype('<u2').view('uint8').reshape(n,6)
q[:,6:9]=np.round(no*127).astype('int8').view('uint8').reshape(n,3)
sr=np.where(wa<=.0031308,wa*12.92,1.055*np.maximum(wa,1e-9)**(1/2.4)-.055);q[:,9:12]=np.round(np.clip(sr,0,1)*255)
q[:,12:16]=np.round(np.clip(ua,0,1)*65535).astype('<u2').view('uint8').reshape(n,4)
q[:,16:20]=np.round(np.clip(u,0,1)*65535).astype('<u2').view('uint8').reshape(n,4)
q[:,20:23]=np.round(s*255)
tl=np.empty(len(me.loop_triangles)*3,'i');me.loop_triangles.foreach_get('loops',tl);tl=tl.reshape(-1,3);tp=np.empty(len(tl),'i');me.loop_triangles.foreach_get('polygon_index',tp);tg=g[tp]
bag=[];V=[];I=[];nv=0;ni=0
for k,i in enumerate(IDS):
    T=tl[tg==k];un,inv=np.unique(q[T.ravel()].view('V24').ravel(),return_inverse=True);bv=un.view('uint8').reshape(-1,24);idx=inv.astype('u4')
    # urutan pemakaian, supaya mampat
    urut=np.full(len(bv),-1,'i8');_,p1=np.unique(idx,return_index=True);od=np.argsort(p1);urut[od]=np.arange(len(bv));bv=bv[od];idx=urut[idx].astype('u4')
    p=co[T.ravel()];bag.append(dict(id=i,v=[nv,len(bv)],i=[ni,len(idx)],min=p.min(0).round(3).tolist(),max=p.max(0).round(3).tolist()));V.append(bv);I.append(idx);nv+=len(bv);ni+=len(idx)
V=np.concatenate(V);I=np.concatenate(I);json.dump(dict(min=lo.tolist(),max=hi.tolist(),nv=nv,ni=ni,bagian=bag,dinding=dict(kiri=KI,kanan=KA,lantai=-3.06,atas=AT,depan=DP)),open(OUT+'ruang.json','w'))
import gzip
def d16(A):
    A=A.astype('i4');d=np.diff(A,prepend=0)&65535;return (d&255).astype('u1').tobytes()+(d>>8).astype('u1').tobytes()
def d8(A):return (np.diff(A.astype('i4'),prepend=0)&255).astype('u1').tobytes()
u2=lambda a:V[:,a:a+2].copy().view('<u2').ravel()
isi=b''.join(d16(u2(a)) for a in(0,2,4,12,14,16,18))+b''.join(d8(V[:,a]) for a in(6,7,8,9,10,11,20,21,22))
dI=np.diff(I.astype('i8'),prepend=0);dI=np.where(dI>=0,dI*2,-dI*2-1).astype('<u4');isi+=b''.join(((dI>>(8*b))&255).astype('u1').tobytes() for b in range(3))
open(OUT+'ruang.bin.gz','wb').write(gzip.compress(isi,9));log('titik',nv,'segitiga',ni//3,'gz',os.path.getsize(OUT+'ruang.bin.gz'))
# --- bakar
s=cycles(SPP,False);s.cycles.max_bounces=4;s.cycles.diffuse_bounces=3;s.render.bake.use_pass_direct=True;s.render.bake.use_pass_indirect=True;s.render.bake.use_pass_color=False;s.render.bake.margin=4;s.render.bake.margin_type='EXTEND';s.cycles.use_adaptive_sampling=False
def bakar(x,im,nm):
    bpy.ops.object.select_all(action='DESELECT');x.select_set(True);bpy.context.view_layer.objects.active=x;bpy.ops.object.bake(type='DIFFUSE')
    a=np.empty(im.size[0]*im.size[1]*4,'f');im.pixels.foreach_get(a);np.save(OUT+nm+'.npy',a.reshape(im.size[1],im.size[0],4)[::-1,:,:3]);log('bakar',nm)
k=min(1,UK/2048)
if 'dinding' in sys.argv:
  for nm,(w,h) in dict(belakang=(1280,1000),lantai=(1024,1104),kiri=(512,370),kanan=(512,370)).items():
      im=bpy.data.images.new('p_'+nm,int(w*k),int(h*k),float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color';x=R[nm];nt=x.data.materials[0].node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;nt.nodes.active=t;bakar(x,im,nm)
bakar(S,BK,'benda')
