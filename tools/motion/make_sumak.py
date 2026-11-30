import sys, os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from lib import *

def pose_layers(S,sq,lean,dx,dy,spread,lag=(0,0),slv=(0,0)):
    body=warp(S['body'],sq,lean,dx,dy,spread)
    body=tail_bend(body,S['tx0']+dx+round(lean*(FOOT-50)/58),round(lag[0]*2.5),round(lag[1]*2.5))
    tail=np.zeros_like(body)
    sh=S['shadow']; shd=np.zeros_like(sh)
    for s in (-spread,spread,0):
        t=shift(sh,dx+s,0); m=t[...,3]>0; shd[m]=t[m]
    pv=pt(S['piv'],sq,lean,dx,dy)
    if 'sleeve' in S:
        sl=warp(S['sleeve'],sq,lean,dx,dy,spread)
        anc=pt(S['sl_anchor'],sq,lean,dx,dy)
        sl=rotate_layer(sl,anc,slv[0])
        m=sl[...,3]>0; body=body.copy(); body[m]=sl[m]
    return body,tail,shd,pv

def compose(S,P,slv=(0,0),fxb=None,arm=None,seal=None,fox=None,fan=None,sp=None,fx=None,flash=None,gl=None,wind=False,seed=0):
    sq,lean,dx,dy,spread,lag=P
    body,tail,shd,pv=pose_layers(S,sq,lean,dx,dy,spread,lag,slv)
    c=np.zeros((H,W,3),np.uint8); c[:]=BG
    if seal: seal_back(c,seal['cx'],seal['cy'],seal['R'],seal['rot'],seal['prog'],seal['fade'],seal.get('bright',False))
    blit(c,shd)
    if fxb:
        for f in fxb: f(c)
    blit(c,tail); blit(c,body)
    armL=None
    if arm:
        shb=(51+OFFX,43) if S['view']=='front' else (47+OFFX,44)
        shp=pt(shb,sq,lean,dx,dy)
        armL=arm_layer(shp,arm[0],arm[1]); blit(c,armL)
    if wind:
        for y,l in ((38,7),(47,10),(56,6)):
            for t in range(l): put(c,66+OFFX+t+ (seed%2)*2,y,LG if t<l-2 else MG)
    char_alpha=(body[...,3]>0)|(tail[...,3]>0)
    if armL is not None: char_alpha=char_alpha|(armL[...,3]>0)
    if fan:
        px,py=pv
        if fan[0]=='open': fan_open(c,px+fan[4],py+fan[5],fan[1],fan[2],fan[3])
        else: fan_closed(c,px+fan[2],py+fan[3],fan[1])
        char_alpha=char_alpha.copy()
    if fox: fox_out(c,fox['cx'],fox['cy'],fox['s'],fox['prog'],fox['fade'],seal['rot']/25 if seal else 0)
    if sp: spear(c,sp[0],sp[1],sp[2] if len(sp)>2 else 22)
    if fx:
        for f in fx: f(c)
    if gl:
        full=char_alpha.copy()
        # include fan region
        px,py=pv; full[max(0,py-8):py+8,max(0,px-14):px+4]|=(c[max(0,py-8):py+8,max(0,px-14):px+4]!=BG).any(2)
        c=glitch(c,full,**gl)
    return c,pv

SARMS=[None,((7,3),(11,-3)),((8,4),(13,-1)),((9,2),(14,-5)),((9,1),(17,-2)),((9,1),(17,0)),((8,3),(16,3)),((8,4),(15,4)),((7,5),(13,7)),((5,6),(7,12)),((3,7),(3,13)),None,None]
FARMS=[None,((7,3),(11,-3)),((8,4),(13,-1)),((8,3),(13,-2)),((8,-3),(14,-10)),((7,-1),(12,-7)),((6,0),(11,-6)),((6,2),(10,-3)),((5,3),(9,-1)),((4,5),(7,3)),((3,6),(5,8)),((2,7),(3,12)),None]
SSLV=[(a,0) for a in (0,8,14,18,-30,-42,-36,-26,-14,8,4,-3,0)]
FSLV=[(a,0) for a in (0,8,14,18,32,20,-22,14,-14,8,-6,3,0)]
def success(view):
    S=load(view)
    # seal geometry
    if view=='front': cx,cy,R=32,40,30
    else: cx,cy,R=24,40,22
    s=R*1.05
    fox=lambda prog,fade=1.0,b=False:dict(cx=cx+2,cy=cy,s=s,prog=prog,fade=fade,bright=b)
    seal=lambda r,rot,prog,fade=1.0,b=False,fill=False:dict(cx=cx,cy=cy,R=r,rot=rot,prog=prog,fade=fade,bright=b,fill=fill,s=s*r/R)
    frames=[];durs=[]
    # contact point estimate
    def add(P,d,**k):
        k.setdefault('slv',SSLV[len(frames)])
        c,pv=compose(S,P,**k); frames.append(c); durs.append(d); return pv
    # pose tuples: squash, lean, dx, dy, spread, lag
    add((.97,1,0,0,1,(0,0)),110,fan=('closed',235,-1,-1))
    add((.93,3,2,0,2,(0,0)),80,fan=('closed',300,0,0),fx=[lambda c:[put(c,0,46,RED),put(c,1,46,RED),put(c,0,45,WHITE)]])
    pvw=add((.88,4,3,1,4,(1,0)),70,fan=('closed',330,0,0),sp=((13,46),0))
    add((.86,5,4,1,4,(2,0)),60,fan=('closed',345,0,0),sp=((19,46),0))
    # JUDGE
    P4=(.82,-7,-4,2,5,(3,-1))
    _,pv=pose_layers(S,*P4[:5])[0:1]+(pose_layers(S,*P4[:5])[3],)
    fanrim=pv[0]-14
    fanA=('open',195,14,170,0,-1)
    add(P4,90,fan=fanA,sp=((fanrim+1,46),0),seal=seal(R*0.45,0,0.6,.5),
        fx=[lambda c:burst(c,fanrim,46,6),lambda c:arc_smear(c,pv[0],pv[1]-1,15,150,250)])
    P5=(.81,-8,-5,2,5,(4,-2))
    add(P5,80,fan=('open',195,14,170,0,-1),sp=((fanrim-3,34),235,18),seal=seal(R*0.8,25,0.85,1.0),fox=fox(.5),
        fx=[lambda c:burst(c,fanrim-1,44,4,(CY1,CY2))])
    add(P5,90,fan=('open',195,14,170,-1,-1),sp=((fanrim-6,22),245,12),seal=seal(R,50,1.0,1.0,True,True),fox=fox(1.0,1.0,True),wind=True,seed=1,
        fx=[lambda c:particles(c,1,cx,cy,R,3,14)])
    add(P5,90,fan=('open',195,15,170,-1,-1),seal=seal(R*1.05,75,1.0,1.0,True,True),fox=fox(1.0,1.0,True),wind=True,seed=2,
        fx=[lambda c:particles(c,2,cx,cy,R,8,26)])
    add((.84,-6,-4,1,4,(3,-1)),80,fan=('open',195,14,150,0,-1),seal=seal(R*1.2,100,1.0,.5,False,False),fox=fox(1.0,.5),
        fx=[lambda c:particles(c,3,cx,cy,R,14,30)])
    add((.89,-3,-2,1,3,(2,0)),80,fan=('open',205,11,110,0,-1),seal=seal(R*1.35,125,1.0,.25),fox=fox(1.0,.25),
        fx=[lambda c:particles(c,4,cx,cy,R,22,20)])
    add((.94,-1,-1,0,2,(1,0)),80,fan=('open',225,9,60,0,0),
        fx=[lambda c:particles(c,5,cx-4,cy,R*.5,16,10)])
    add((.97,1,0,0,1,(0,0)),90,fan=('closed',215,-1,-1))
    add((.99,0,0,0,1,(0,0)),140,fan=('closed',235,-1,-1))
    return frames,durs

def fail(view):
    S=load(view); frames=[];durs=[]
    def add(P,d,**k):
        k.setdefault('slv',FSLV[len(frames)])
        c,pv=compose(S,P,**k); frames.append(c); durs.append(d)
    add((.97,1,0,0,1,(0,0)),110,fan=('closed',235,-1,-1))
    add((.93,3,2,0,2,(0,0)),80,fan=('closed',300,0,0),fx=[lambda c:[put(c,0,46,RED),put(c,1,46,RED),put(c,0,45,WHITE)]])
    add((.88,4,3,1,4,(1,0)),70,fan=('closed',330,0,0),sp=((13,46),0))
    add((.88,3,3,1,4,(1,0)),60,fan=('open',250,6,60,0,0),sp=((24,46),0))
    # HIT
    hx=S['piv'][0]
    add((.95,7,4,0,2,(1,-1)),70,fan=('closed',20,0,2),gl=dict(seed=1,p_white=1.0,p_shift=0.0,maxshift=0,noise=6,streaks=1),
        fx=[lambda c:burst(c,hx-1,44,7)])
    G=lambda seed,pw,ps,ms,n,st:dict(seed=seed,p_white=pw,p_shift=ps,maxshift=ms,noise=n,streaks=st)
    add((.96,8,5,0,1,(2,-1)),60,fan=('closed',20,0,2),gl=G(2,.6,.7,3,18,4))
    add((.96,7,4,0,1,(2,0)),60,fan=('closed',25,0,2),gl=G(3,1.0,.5,2,22,5))
    add((.97,5,4,0,1,(1,0)),60,fan=('closed',25,0,2),gl=G(4,.5,.7,3,16,4))
    add((.97,4,3,0,1,(1,0)),60,fan=('closed',30,0,2),gl=G(5,1.0,.4,2,20,4))
    add((.97,3,3,0,1,(1,0)),60,fan=('closed',30,0,2),gl=G(6,.45,.6,2,12,3))
    add((.97,2,2,0,1,(0,0)),60,fan=('closed',30,0,2),gl=G(7,.8,.3,1,10,2))
    add((.97,1,1,0,1,(0,0)),80,fan=('closed',230,-1,-1),gl=G(8,.2,.3,1,5,1))
    add((.99,0,0,0,1,(0,0)),140,fan=('closed',235,-1,-1))
    return frames,durs

if __name__=='__main__':
    for v in ('side',):
        for n,fn in (('success',success),('fail',fail)):
            fr,du=fn(v)
            out=os.path.join(HERE,'..','..','img','motion',f'sumak_{v}_{n}.gif')
            os.makedirs(os.path.join(HERE,'..','..','img','motion'),exist_ok=True)
            save_gif(fr,du,out); os.makedirs(os.path.join(HERE,'frames_preview'),exist_ok=True); sheet(fr,os.path.join(HERE,'frames_preview',f'frames_{v}_{n}.png'),cols=7,scale=3)
            print(out,len(fr),sum(du))
