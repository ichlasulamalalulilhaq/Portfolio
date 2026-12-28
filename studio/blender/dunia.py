"""Menyiapkan ruangan di Blender dari hasil ekspor situs."""
import bpy, math
from mathutils import Vector, Color
D='/tmp/bk/'
DINDING='#c3d8ff'
def lin(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
B=lambda x,y,z:(x,-z,y)
def bahan(nama,w=(1,1,1),kasar=.6,logam=0,tex=None,unlit=False,cc=False,vc=False,latar=None):
    m=bpy.data.materials.new(nama);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=kasar;b.inputs['Metallic'].default_value=logam*.4
    b.inputs['Base Color'].default_value=(*[min(.86,c) for c in w],1)
    if cc:b.inputs['Coat Weight'].default_value=.6
    src=None
    if vc:
        a=n.new('ShaderNodeVertexColor');a.layer_name='Color';src=a.outputs['Color']
    if tex:
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+tex+'.png',check_existing=True);src=t.outputs['Color']
        if latar:
            mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs['A'].default_value=(*latar,1);l.new(t.outputs['Alpha'],mx.inputs['Factor']);l.new(src,mx.inputs['B']);src=mx.outputs['Result']
    if src:l.new(src,b.inputs['Base Color'])
    if unlit:
        b.inputs['Emission Strength'].default_value=.75
        if src:l.new(src,b.inputs['Emission Color'])
        else:b.inputs['Emission Color'].default_value=(*w,1)
        b.inputs['Base Color'].default_value=(0,0,0,1)
        for k in list(b.inputs['Base Color'].links):l.remove(k)
    return m
def muat():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=D+'r.glb')
    o=[x for x in bpy.data.objects if x.type=='MESH']
    simpan={}
    for x in o:
        if x.parent:
            mw=x.matrix_world.copy();x.parent=None;x.matrix_world=mw
        nm=x.data.materials[0].name
        id,tk,u,c,v,a,hx,r,me,_=nm.split('|')
        x['id']=id;x['tex']=tk;x['u']=u=='u';x['hx']=hx;x['r']=float(r);x['m']=float(me);x['v']=v=='v'
        k=(tk,u,c,v,a,hx,r,me)
        if k not in simpan:simpan[k]=bahan('b'+str(len(simpan)),lin(hx),float(r),float(me),None if tk=='-' else tk,u=='u',c=='c',v=='v',lin('#ffbd66') if a=='a' else None)
        if tk!='-' and x.data.uv_layers:
            for d in x.data.uv_layers[0].data:d.uv[1]=1-d.uv[1]
        x.data.materials.clear();x.data.materials.append(simpan[k])
    for i,x in enumerate(o):
        if x['id']=='statis' and x['hx']=='fdfdfd' and x['tex']=='-':
            vs=x.data.vertices;c=[sum(v.co[k] for v in vs)/len(vs) for k in range(3)];e=.0012*(1+i%7)
            for v in vs:
                for k in range(3):v.co[k]-=math.copysign(min(e,abs(v.co[k]-c[k])),v.co[k]-c[k])
    return o
def bidang(nama,p,w):
    me=bpy.data.meshes.new(nama);me.from_pydata([B(*q) for q in p],[],[(0,1,2,3)]);u=me.uv_layers.new(name='UVMap')
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]):u.data[i].uv=c
    o=bpy.data.objects.new(nama,me);bpy.context.collection.objects.link(o);me.materials.append(bahan(nama,w,.9));return o
L=-3.06;KI,KA=-10.4,12.8;AT=15.0;DP=22.0
def ruang(w=DINDING):
    c=lin(w);f=[a+(1-a)*.34 for a in c]
    return {'belakang':bidang('belakang',[(KI,L,-3),(KA,L,-3),(KA,AT,-3),(KI,AT,-3)],c),
            'lantai':bidang('lantai',[(KI,L,DP),(KA,L,DP),(KA,L,-3),(KI,L,-3)],f),
            'kiri':bidang('kiri',[(KI,L,DP),(KI,L,-3),(KI,AT,-3),(KI,AT,DP)],c),
            'kanan':bidang('kanan',[(KA,L,-3),(KA,L,DP),(KA,AT,DP),(KA,AT,-3)],c)}
def lampu(nama,tipe,e,w,arah=None,p=(0,0,0),**k):
    d=bpy.data.lights.new(nama,tipe);d.energy=e;d.color=w
    for a,b in k.items():setattr(d,a,b)
    o=bpy.data.objects.new(nama,d);bpy.context.collection.objects.link(o);o.location=B(*p)
    if arah:o.rotation_euler=Vector(B(*arah)).to_track_quat('-Z','Y').to_euler()
    return o
def cahaya(sinar=2.6,lembut=1.0,langit=1.0):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True
    bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.93,.96,1,1);bg.inputs[1].default_value=.80*langit;w.cycles.sampling_method='NONE'
    key=lampu('kunci','SUN',1.9*lembut,(1,.96,.91),arah=(.52,-.72,-.62),angle=math.radians(22))
    # Matahari lewat kusen jendela di depan ruangan: hanya sinar ini yang terhalang kusen.
    ar=Vector((.40,-.40,-.82)).normalized()
    sun=lampu('surya','SUN',sinar,(1,.84,.66),arah=tuple(ar),angle=math.radians(.9))
    lubang=[]
    def jendela(cx,cy,l,t,kol,bar,g=.16):
        for i in range(kol):
            for j in range(bar):
                a=cx-l/2+l*i/kol+g/2;b=cx-l/2+l*(i+1)/kol-g/2;c=cy-t/2+t*j/bar+g/2;d=cy-t/2+t*(j+1)/bar-g/2
                lubang.append((a,b,c,d))
    # koordinat = titik jatuh di dinding belakang
    jendela(-1.2,3.2,4.4,7.6,2,3);jendela(4.2,3.2,4.4,7.6,2,3)
    xs=sorted({-60,60,*[v for q in lubang for v in q[:2]]});ys=sorted({-60,60,*[v for q in lubang for v in q[2:]]})
    T=17/ -ar.z
    V=[];F=[]
    for i in range(len(xs)-1):
        for j in range(len(ys)-1):
            mx=(xs[i]+xs[i+1])/2;my=(ys[j]+ys[j+1])/2
            if any(a<mx<b and c<my<d for a,b,c,d in lubang):continue
            q=len(V)
            for x,y in((xs[i],ys[j]),(xs[i+1],ys[j]),(xs[i+1],ys[j+1]),(xs[i],ys[j+1])):
                P=Vector((x,y,-3))-ar*T;V.append(B(*P))
            F.append((q,q+1,q+2,q+3))
    me=bpy.data.meshes.new('kusen');me.from_pydata(V,[],F);o=bpy.data.objects.new('kusen',me)
    c=bpy.data.collections.new('halang');bpy.context.scene.collection.children.link(c);c.objects.link(o)
    for a in('camera','diffuse','glossy','transmission','volume_scatter'):setattr(o,'visible_'+a,False)
    for n in('kiri','kanan'):
        if n in bpy.data.objects:bpy.data.objects[n]['x']=1
    ks=bpy.data.collections.new('tanpa2')
    for n in('kiri','kanan'):ks.objects.link(bpy.data.objects[n])
    sun.light_linking.blocker_collection=ks
    for q in ks.collection_objects:q.light_linking.link_state='EXCLUDE'
    kc=bpy.data.collections.new('tanpa');kc.objects.link(o)
    for n in('kiri','kanan'):kc.objects.link(bpy.data.objects[n])
    key.light_linking.blocker_collection=kc;[setattr(q.light_linking,'link_state','EXCLUDE') for q in kc.collection_objects]
    return o
def cycles(spp,denoise=True):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_denoising=denoise;s.cycles.max_bounces=5;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=2;s.cycles.sample_clamp_indirect=4;s.cycles.use_adaptive_sampling=denoise
    s.cycles.use_light_tree=False;s.view_settings.view_transform='Standard';s.render.threads_mode='AUTO';return s
def kamera(lihat,jarak,fov_v,w,h,ox=.5,oy=.5,dx=0,dy=0):
    """Kamera datar (garis tegak tetap tegak); lihat jatuh di (ox,oy) layar."""
    s=bpy.context.scene;c=bpy.data.cameras.new('k');o=bpy.data.objects.new('k',c);bpy.context.collection.objects.link(o)
    p=Vector((lihat[0]+dx,lihat[1]+dy,lihat[2]+jarak));o.location=B(*p);yaw=math.atan2(dx,jarak);o.rotation_euler=(math.pi/2,0,yaw)
    c.sensor_fit='VERTICAL';c.sensor_height=24;c.lens=12/math.tan(math.radians(fov_v/2));d=math.hypot(dx,jarak);hh=2*d*math.tan(math.radians(fov_v/2))
    m=max(w,h);c.shift_x=(.5-ox)*w/ h ;c.shift_y=-dy/hh-(.5-oy)
    s.camera=o;s.render.resolution_x=w;s.render.resolution_y=h;return o
