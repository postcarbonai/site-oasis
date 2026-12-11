import json, math, sys
from shapely.geometry import Polygon, box, LineString
from shapely.ops import split
W=json.load(open('/tmp/plans/walls.json'))
K=28.3465; OX,OY=2604.3,1384.8
def M(x,y): return ((x-OX)/K,(y-OY)/K)
mask_pts=[(1630,1327),(1888,1296),(1888,1286),(1960,1283),(2016,1276),(2035,1274),(2033,1222),(2027,1222),(2026,1186),(2030,1176),
 (2228,1150),(2470,1120),(2479.6,1131),(2479.6,1137),(2503.5,1335),(2503.5,1327),(2656,1308.5),(2704,1302.5),(2738,1298.4),(2746,1297.5),
 (2960,1272),(2962,1820),(2598.5,1820),(2598.5,1385.3),(2250,1385.3),(2250.5,1371.5),(2053,1394.2),(2052,1396),(1913,1412),(1630,1446)]
mask=Polygon([M(*p) for p in mask_pts]).buffer(0)
# hall-d'accueil frame
A=M(2226.6,1165.9); B=M(2470.9,1136.8)
ux,uz=B[0]-A[0],B[1]-A[1]; L=math.hypot(ux,uz); ux,uz=ux/L,uz/L
nx,nz=-uz,ux   # normal; make it point south (into the hall)
if nz<0: nx,nz=-nx,-nz
def dAcc(x,z): return (x-A[0])*nx+(z-A[1])*nz
HALL_W=(2945.9-OX)/K; HALL_D=(1804.0-OY)/K
SAW=[(0,6.04),(1.50,7.68),(7.30,4.97),(9.39,7.68),(HALL_D,4.84)]
ACC=[(-5,4.97),(0,4.97),(1.24,7.20),(6.96,4.94),(7.10,3.10),(50,3.10)]
def interp(prof,t):
    for (a,ha),(b,hb) in zip(prof,prof[1:]):
        if a<=t<=b: return ha+(hb-ha)*(t-a)/(b-a) if b>a else ha
    return prof[0][1] if t<prof[0][0] else prof[-1][1]
FILL=[
 [(1910.1,1392.3),(2052.1,1384.0),(2053.1,1392.4),(1911.1,1400.8)],   # corridor south wall, wide opening
 [(1956.3,1287.5),(2017.8,1280.1),(2018.8,1288.5),(1957.4,1296.0)],   # corridor north wall
 [(2033.2,1221.2),(2041.7,1220.2),(2045.0,1248.3),(2036.6,1249.3)],   # loge east wall
 [(2242.2,1296.2),(2250.6,1295.2),(2257.6,1353.8),(2249.1,1354.8)],   # welcome-hall double door
 [(2339.8,1373.4),(2390.8,1373.4),(2390.8,1384.8),(2339.8,1384.8)],   # west-half doors on the corridor
 [(2525.6,1373.4),(2573.6,1373.4),(2573.6,1384.8),(2525.6,1384.8)],
 [(2663.1,1373.4),(2711.1,1373.4),(2711.1,1384.8),(2663.1,1384.8)],   # hall door
 [(2653.9,1310.8),(2704.6,1304.7),(2705.1,1308.9),(2654.4,1315.0)],   # door to the back room
 [(2741.9,1332.2),(2750.3,1331.2),(2753.3,1356.6),(2744.9,1357.6)],   # sanitaires door
]
acc_zone=Polygon([M(2224,1150),M(2482,1120),M(2507,1340),M(2235,1300)])
walls=[]; ctx=[]; pieces={}
def kind_of(poly,idx):
    c=poly.centroid; x,z=c.x,c.y
    if idx in (22,27,23,24,25,26,94,95,96,97): return ('flat',2.2)
    if acc_zone.contains(c) and idx in (102,105,93,75,42,61,100,101,len(W)+3): return ('acc',None)
    if -0.5<x<HALL_W+0.6 and -0.6<z<HALL_D+0.6:
        if x>HALL_W-0.05: return ('saw',None)
        if z>HALL_D-0.05: return ('flat',4.84)
        if x<0.05 and z>0: return ('flat',4.84)
        if z<0.05: return ('flat',6.04)
    return ('flat',3.1)
def cut_by(poly,axis_fn,ks):
    pieces=[poly]
    return pieces
for i,p in enumerate(W+FILL):
    if i==106: continue   # section marker, not a wall
    P=Polygon([M(*q) for q in p]).buffer(0)
    if P.area<1e-4: continue
    inside=P.intersection(mask)
    rest=P.difference(mask)
    for g in getattr(rest,'geoms',[rest]):
        if not g.is_empty and g.area>1e-3: ctx.append([list(map(lambda v:[round(v[0],3),round(v[1],3)],g.exterior.coords))[:-1]])
    for g in getattr(inside,'geoms',[inside]):
        if g.is_empty or g.area<1e-3 or g.geom_type!='Polygon': continue
        pieces.setdefault(kind_of(g,i),[]).append(g)
from shapely.ops import unary_union
from shapely.geometry import Polygon as Pg
def emit(g,k,h):
    g=g.buffer(0.004,join_style=2).buffer(-0.004,join_style=2).simplify(0.01)
    for gg in getattr(g,'geoms',[g]):
        if gg.area<2e-3: continue
        coords=list(gg.exterior.coords)[:-1]
        tris=None
        if k in('saw','acc'):
            prof=SAW if k=='saw' else ACC
            f=(lambda x,z:z) if k=='saw' else dAcc
            kinks=[a for a,_ in prof]
            dense=[]
            for a,b in zip(coords,coords[1:]+coords[:1]):
                dense.append(a); ta,tb=f(*a),f(*b)
                ks=sorted([t for t in kinks if min(ta,tb)+1e-6<t<max(ta,tb)-1e-6],reverse=(tb<ta))
                for t in ks:
                    q=(t-ta)/(tb-ta); dense.append((a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q))
            coords=dense
            hs=[interp(prof,f(x,z)) for x,z in coords]
            # top triangles strip by strip, so every triangle lies between two kinks (exact roof line)
            tv=[f(x,z) for x,z in coords]
            bounds=sorted(set([min(tv)]+[t for t in kinks if min(tv)<t<max(tv)]+[max(tv)]))
            tris=[]
            from shapely.ops import triangulate
            dpoly=Pg(coords)
            def band(lo,hi):
                if k=='saw': return box(-100,lo,100,hi)
                P=lambda d,t: (A[0]+ux*t+nx*d, A[1]+uz*t+nz*d)
                return Pg([P(lo,-100),P(lo,100),P(hi,100),P(hi,-100)])
            def nearest(pt):
                return min(range(len(coords)),key=lambda j:(coords[j][0]-pt[0])**2+(coords[j][1]-pt[1])**2)
            for lo,hi in zip(bounds,bounds[1:]):
                piece=dpoly.intersection(band(lo,hi))
                for pc in getattr(piece,'geoms',[piece]):
                    if pc.geom_type!='Polygon' or pc.area<1e-5: continue
                    for tri in triangulate(pc):
                        if not pc.buffer(1e-6).contains(tri.centroid): continue
                        ids=[nearest(v) for v in list(tri.exterior.coords)[:3]]
                        if len(set(ids))==3: tris.append(ids)
        else: hs=[h]*len(coords)
        w={'k':k,'p':[[round(x,3),round(z,3),round(hh,3)] for (x,z),hh in zip(coords,hs)]}
        if tris: w['t']=tris
        walls.append(w)
for (k,h),gs in pieces.items(): emit(unary_union([g.buffer(0.003,join_style=2) for g in gs]),k,h)
wallU=unary_union([Polygon([(x,z) for x,z,_ in w['p']]).buffer(0) for w in walls])
free=mask.difference(wallU).buffer(-0.15,join_style=2).buffer(0.15,join_style=2)
free=unary_union([g for g in getattr(free,'geoms',[free]) if g.area>3.0])
fl=unary_union([free,wallU]).buffer(0.02,join_style=2).buffer(-0.02,join_style=2).intersection(mask)
fl=unary_union([g for g in getattr(fl,'geoms',[fl]) if g.area>3.0])
floor=[[[round(x,3),round(z,3)] for x,z in list(g.exterior.coords)[:-1]] for g in getattr(fl,'geoms',[fl]) if g.area>0.5]
print('floor parts',len(floor),[len(f) for f in floor])
out={'walls':walls,'ctx':ctx,'floor':floor,'hall':{'w':round(HALL_W,3),'d':round(HALL_D,3)},'saw':SAW,'acc':{'A':A,'n':[nx,nz],'u':[ux,uz],'prof':ACC},
     'bar':[list(M(2250,1251)),list(M(2318,1251)),list(M(2318,1279)),list(M(2250,1279))]}
print(len(walls),'walls',len(ctx),'ctx', 'hall',HALL_W,HALL_D, 'acc n',nx,nz)
from collections import Counter; print(Counter(w['k'] for w in walls))
json.dump(out,open(sys.argv[1],'w'))
