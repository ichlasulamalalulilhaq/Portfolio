"""Foto studio untuk gambar tiap proyek."""
import sys;sys.path.insert(0,'/home/claude/kerja/bakar')
from dunia import *
import os,time
O=sys.argv[1];SPP=int(sys.argv[2]);K=float(sys.argv[3]);pilih=sys.argv[4].split(',')
LATAR=dict(paper='#b4ceff',spk='#ffcdb6',tomat='#d6e2ff',unscoot='#a6c5ff',fitbot='#ffdcc8',cuaca='#ffcdb6',absensi='#b4ceff')
for id in pilih:
    t=time.time();o=muat()
    for x in [x for x in o if x['id']!=id]:bpy.data.objects.remove(x)
    ob=[x for x in bpy.data.objects if x.type=='MESH'];P=[x.matrix_world@v.co for x in ob for v in x.data.vertices]
    lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)];c=[(a+b)/2 for a,b in zip(lo,hi)];S=max(hi[0]-lo[0],(hi[2]-lo[2])*1.35)
    for x in ob:x.location=[(x.location[0]-c[0])/S,(x.location[1]-c[1])/S,(x.location[2]-lo[2])/S];x.scale=[q/S for q in x.scale]
    w=lin(LATAR[id]);n=24;V=[];pr=[(6,0)]+[(-1.6-1.4*math.sin(a*math.pi/2/n),1.4-1.4*math.cos(a*math.pi/2/n)) for a in range(n+1)]+[(-3,8)]
    for z,y in pr:V+=[B(-9,y,z),B(9,y,z)]
    me=bpy.data.meshes.new('latar');me.from_pydata(V,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)])
    for p in me.polygons:p.use_smooth=True
    l=bpy.data.objects.new('latar',me);bpy.context.collection.objects.link(l);me.materials.append(bahan('latar',w,.85))
    W=bpy.data.worlds.new('w');s=cycles(SPP);s.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.95,.97,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.72
    a=lampu('a','AREA',185,(1,.95,.88),arah=(1.6,-1.9,-1.3),p=(-2.4,3.2,2.2),size=1.5)
    b=lampu('b','AREA',38,(.88,.93,1),arah=(-1,-.35,-.6),p=(3.2,1.4,2),size=2.5)
    H=(hi[2]-lo[2])/S;L_=(hi[0]-lo[0])/S
    f=22;t2=2*math.tan(math.radians(f/2));j=max(H/.68,L_/.62/1.6)/t2
    cam=bpy.data.cameras.new('k');k=bpy.data.objects.new('k',cam);bpy.context.collection.objects.link(k);pos=Vector((.10,.20,1)).normalized()*j;T=Vector((0,H*.5,0));k.location=B(*(T+pos));k.rotation_euler=Vector(B(*(-pos))).to_track_quat('-Z','Y').to_euler();cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=12/math.tan(math.radians(f/2));s.camera=k
    s.render.resolution_x=int(1200*K);s.render.resolution_y=int(750*K);s.render.filepath=f'{O}{id}.png';bpy.ops.render.render(write_still=True);print('JADI',id,round(time.time()-t),flush=True)
