import os, numpy as np, math, random
from PIL import Image
H,W=80,84
BG=(28,26,43); SHAD=(20,18,30)
WHITE=(241,234,231); LG=(189,183,187); MG=(134,134,134); STEEL=(101,114,126)
DK=(68,80,87); OUT=(29,30,36); RED=(200,60,60)
CY1=(200,248,255); CY2=(110,215,250); CY3=(50,150,225); CY4=(30,90,170)
FOOT=68; OFFX=4

def load(view):
    a=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'{view}_base.npy'))
    a=np.roll(a,OFFX,axis=1)
    isbg=(a==BG).all(2); isshad=(a==SHAD).all(2)
    body=~isbg&~isshad
    def rgba(m):
        o=np.zeros((H,W,4),np.uint8); o[...,:3]=a; o[...,3]=m*255; return o
    fan=np.zeros((H,W),bool); tail=np.zeros((H,W),bool)
    if view=='front':
        fan[37:47,15+OFFX:31+OFFX]=True; tail[40:65,56+OFFX:]=True; piv=(28+OFFX,44)
    else:
        fan[40:48,20+OFFX:30+OFFX]=True; tail[43:67,52+OFFX:]=True; piv=(26+OFFX,44)
    fan&=body; tail&=body&~fan
    tx0=(56 if view=='front' else 52)+OFFX
    return dict(body=rgba(body&~fan),fan=rgba(fan),tail=rgba(tail&False),shadow=rgba(isshad),piv=piv,view=view,tx0=tx0)

def warp(layer,squash=1.0,lean=0.0,dx=0,dy=0,spread=0,cx=45+OFFX):
    out=np.zeros_like(layer)
    for yd in range(H):
        yr=yd-dy
        ys=round(FOOT-(FOOT-yr)/squash)
        if not 0<=ys<H: continue
        sh=round(lean*(FOOT-yr)/58)+dx
        row=layer[ys]
        sp= spread if yr>=62 else 0
        for x in range(W):
            if row[x,3]:
                xd=x+sh+((-sp if x<cx else sp) if sp else 0)
                if 0<=xd<W: out[yd,xd]=row[x]
        if sp:
            for x in range(cx+sh-sp,cx+sh+sp+1):
                if 0<=x<W and out[yd,x,3]==0 and layer[ys,cx,3]:
                    out[yd,x]=(*OUT,255)
    return out

def pt(p,squash,lean,dx,dy):
    x,y=p; yr=FOOT-(FOOT-y)*squash
    return (x+round(lean*(FOOT-yr)/58)+dx, round(yr)+dy)

def shift(layer,sx,sy):
    out=np.zeros_like(layer)
    for y in range(H):
        for x in range(W):
            if layer[y,x,3]:
                xx,yy=x+sx,y+sy
                if 0<=xx<W and 0<=yy<H: out[yy,xx]=layer[y,x]
    return out

def blit(c,layer):
    m=layer[...,3]>0; c[m]=layer[m,:3]

def put(c,x,y,col):
    x=int(round(x)); y=int(round(y))
    if 0<=x<W and 0<=y<H: c[y,x]=col

def bres(x0,y0,x1,y1):
    x0,y0,x1,y1=map(lambda v:int(round(v)),(x0,y0,x1,y1)); pts=[]
    dx=abs(x1-x0); dy=-abs(y1-y0); sx=1 if x0<x1 else -1; sy=1 if y0<y1 else -1; e=dx+dy
    while True:
        pts.append((x0,y0))
        if x0==x1 and y0==y1: break
        e2=2*e
        if e2>=dy: e+=dy; x0+=sx
        if e2<=dx: e+=dx; y0+=sy
    return pts

def fade_ok(x,y,fade):
    if fade>=1: return True
    if fade>=.5: return (x+y)%2==0
    if fade>=.25: return x%2==0 and y%2==0
    return False

def draw_pixels(c,pixels,core,glow,fade=1.0):
    S=set(pixels)
    if glow is not None:
        for (x,y) in S:
            for ox,oy in ((1,0),(-1,0),(0,1),(0,-1)):
                if (x+ox,y+oy) not in S and fade_ok(x+ox,y+oy,fade): put(c,x+ox,y+oy,glow)
    for (x,y) in S:
        if fade_ok(x,y,fade): put(c,x,y,core)

def ring_pixels(cx,cy,r,rot,prog):
    P=[]; n=int(720*prog)
    for i in range(n):
        a=math.radians(rot+i*0.5)
        P.append((round(cx+r*math.cos(a)),round(cy+r*math.sin(a))))
    return P

def seal_back(c,cx,cy,R,rot,prog,fade=1.0,bright=False):
    if R<4 or prog<=0: return
    core=CY1 if bright else CY2
    draw_pixels(c,ring_pixels(cx,cy,R,rot,prog),core,CY4,fade)
    draw_pixels(c,ring_pixels(cx,cy,R-3,-rot*0.5,prog),CY3,None,fade)
    P=[]
    if prog>0.3:
        for k in range(12):
            a=math.radians(rot+k*30)
            r0,r1=R-3,R
            P+=bres(cx+r0*math.cos(a),cy+r0*math.sin(a),cx+r1*math.cos(a),cy+r1*math.sin(a))
        for k in range(6):
            a=math.radians(rot*1.0+k*60+15); a2=math.radians(rot+k*60+45); a3=math.radians(rot+k*60+30)
            pts=[(cx+(R+3.5)*math.cos(a),cy+(R+3.5)*math.sin(a)),(cx+(R+3.5)*math.cos(a2),cy+(R+3.5)*math.sin(a2)),(cx+(R+6.5)*math.cos(a3),cy+(R+6.5)*math.sin(a3))]
            for i in range(3):
                P+=bres(*pts[i],*pts[(i+1)%3])
        draw_pixels(c,P,CY2,None,fade)

FOX=[[(-1.05,-1.3),(-0.55,-0.45),(-0.2,-0.62),(0,-0.55),(0.2,-0.62),(0.55,-0.45),(1.05,-1.3),(1.1,-0.35),(1.35,0.1),(0.95,0.25),(1.1,0.7),(0.6,0.75),(0.28,1.0),(0,1.2),(-0.28,1.0),(-0.6,0.75),(-1.1,0.7),(-0.95,0.25),(-1.35,0.1),(-1.1,-0.35),(-1.05,-1.3)],
 [(-0.8,-0.05),(-0.3,0.2)],[(0.8,-0.05),(0.3,0.2)],[(-0.12,0.78),(0.12,0.78),(0,0.92),(-0.12,0.78)],[(0,-0.5),(0,-0.1)]]

def inside(poly,x,y):
    ins=False; n=len(poly)
    for i in range(n):
        x1,y1=poly[i]; x2,y2=poly[(i+1)%n]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: ins=not ins
    return ins

def fox_fill(c,cx,cy,s,fade):
    poly=[(cx+px*s,cy+py*s) for px,py in FOX[0]]
    for y in range(int(cy-1.4*s),int(cy+1.3*s)+1):
        for x in range(int(cx-1.5*s),int(cx+1.5*s)+1):
            if (x+y)%2==0 and fade_ok(x,y,fade) and 0<=x<W and 0<=y<H and inside(poly,x+.5,y+.5) and (c[y,x]==BG).all():
                c[y,x]=CY4

def fox_front(c,cx,cy,s,prog,fade=1.0,bright=False):
    if prog<=0: return
    P=[]
    for pl in FOX:
        for i in range(len(pl)-1):
            P+=bres(cx+pl[i][0]*s,cy+pl[i][1]*s,cx+pl[i+1][0]*s,cy+pl[i+1][1]*s)
    P=P[:int(len(P)*prog)]
    draw_pixels(c,P,CY1 if bright else CY2,CY3,fade)

def fan_open(c,px,py,ang,R,span):
    a0=math.radians(ang); sp=math.radians(span)
    for y in range(int(py-R-2),int(py+R+3)):
        for x in range(int(px-R-2),int(px+R+3)):
            dx,dy=x-px,y-py; r=math.hypot(dx,dy)
            if r<1.5 or r>R+0.8: continue
            d=(math.atan2(dy,dx)-a0+math.pi)%(2*math.pi)-math.pi
            if abs(d)>sp/2: continue
            col=WHITE
            if r>R-0.9: col=LG
            k=(d+sp/2)/(sp/6); 
            if abs(k-round(k))*(sp/6)*r<0.55 and r>3: col=MG
            if abs(abs(d)-sp/2)*r<0.7: col=DK
            if r<3.2: col=DK
            put(c,x,y,col)
    # star mark
    cx=px+math.cos(a0)*R*0.6; cy=py+math.sin(a0)*R*0.6
    for ox,oy in ((0,0),(1,0),(-1,0),(0,1),(0,-1)): put(c,cx+ox,cy+oy,STEEL)

def fan_closed(c,px,py,ang,L=9):
    a=math.radians(ang)
    for t in range(0,L+1):
        x=px+math.cos(a)*t; y=py+math.sin(a)*t
        col=DK if t<3 else (WHITE if t>3 else MG)
        put(c,x,y,col)
        if t>3: put(c,x+math.sin(a),y-math.cos(a),LG)

def spear(c,tip,ang,L=22):
    a=math.radians(ang); tx,ty=tip
    for t in range(0,L):
        x=tx-math.cos(a)*t; y=ty-math.sin(a)*t
        col=MG if t>3 else (WHITE if t<3 else LG)
        if t==L-1 or t==L-2: col=RED
        put(c,x,y,col)
    put(c,tx+math.cos(a),ty+math.sin(a),WHITE)
    for ox,oy in ((0,1),(0,-1)) : put(c,tx-math.cos(a)*2+oy*math.sin(a)*-1+0,ty-math.sin(a)*2+oy*math.cos(a),WHITE)

def burst(c,x,y,r,cols=(WHITE,CY1)):
    for k in range(8):
        a=math.radians(k*45+(10 if r%2 else 0)); L=r if k%2==0 else r*0.6
        for t in range(1,int(L)+1): put(c,x+math.cos(a)*t,y+math.sin(a)*t,cols[0] if t<L*0.6 else cols[1])
    put(c,x,y,WHITE)

def arc_smear(c,px,py,R,a0,a1):
    for y in range(int(py-R-4),int(py+R+5)):
        for x in range(int(px-R-4),int(px+R+5)):
            r=math.hypot(x-px,y-py)
            if R+1<=r<=R+4:
                d=math.degrees(math.atan2(y-py,x-px))%360
                if a0<=d<=a1:
                    t=(d-a0)/(a1-a0)
                    if r< R+2.5-1.5*(1-t) or True:
                        if r<=R+2.2+ (1-t)*0 and ((r-R-1)<(2.6*t+0.4)): put(c,x,y,WHITE if r<R+2.6 else CY1)

def particles(c,seed,cx,cy,R,spread,n=26,dirx=-1):
    rng=random.Random(seed)
    for _ in range(n):
        a=rng.uniform(0,2*math.pi); r=rng.uniform(R*0.5,R)+spread*rng.uniform(.5,1.2)
        x=cx+r*math.cos(a)+dirx*spread*rng.uniform(0,.6); y=cy+r*math.sin(a)*0.9
        put(c,x,y,rng.choice([CY1,CY2,CY2,CY3]))

def glitch(c,layer_alpha,seed,p_white,p_shift,maxshift,noise,streaks):
    rng=random.Random(seed)
    m=layer_alpha
    out=c.copy()
    ys=np.where(m.any(1))[0]
    if len(ys)==0: return out
    for y in ys:
        xs=np.where(m[y])[0]
        white=rng.random()<p_white
        sh=rng.randint(-maxshift,maxshift) if rng.random()<p_shift else 0
        if white or sh:
            for x in xs:
                out[y,x]=BG if sh else out[y,x]
            # redraw (shifted) from c
            for x in xs:
                xx=x+sh
                if 0<=xx<W: out[y,xx]=WHITE if white else c[y,x]
    x0,x1=np.where(m.any(0))[0][[0,-1]]
    for _ in range(noise):
        x=rng.randint(x0-4,x1+4); y=rng.randint(ys[0]-3,ys[-1]+3)
        put(out,x,y,rng.choice([WHITE,WHITE,LG,CY2]))
    for _ in range(streaks):
        y=rng.randint(ys[0],ys[-1]); x=rng.randint(x0-6,x1); L=rng.randint(3,9)
        for t in range(L): put(out,x+t,y,rng.choice([WHITE,LG]))
    return out

def save_gif(frames,durs,path):
    cols=sorted({tuple(p) for f in frames for p in f.reshape(-1,3)})
    assert len(cols)<=256,len(cols)
    idx={c:i for i,c in enumerate(cols)}
    pal=[v for c in cols for v in c]+[0]*(768-3*len(cols))
    ims=[]
    for f in frames:
        a=np.array([[idx[tuple(p)] for p in row] for row in f],np.uint8)
        im=Image.fromarray(a,'P'); im.putpalette(pal)
        ims.append(im.resize((W*6,H*6),Image.NEAREST))
    ims[0].save(path,save_all=True,append_images=ims[1:],duration=durs,loop=0,disposal=1)

def sheet(frames,path,cols=7,scale=3):
    n=len(frames); rows=(n+cols-1)//cols
    s=Image.new('RGB',(cols*W*scale,rows*H*scale))
    for i,f in enumerate(frames):
        s.paste(Image.fromarray(f).resize((W*scale,H*scale),Image.NEAREST),((i%cols)*W*scale,(i//cols)*H*scale))
    s.save(path)


def tail_bend(layer,x0,lx,ly):
    out=np.zeros_like(layer); xmax=W-1
    for xd in range(W):
        t=min(max((xd-x0)/max(1,(xmax-x0)),0),1)**1.0
        sx=round(lx*t); sy=round(ly*t)
        for yd in range(H):
            ys=yd-sy; xs=xd-sx
            if 0<=ys<H and 0<=xs<W and layer[ys,xs,3]: out[yd,xd]=layer[ys,xs]
    return out

# ---------- v3 overrides: attached tail + round seal ----------
_load_old=load
def load(view):
    S=_load_old(view)
    S['body']=S['body'].copy()
    m=S['tail'][...,3]>0
    S['body'][m]=S['tail'][m]
    S['tail']=np.zeros_like(S['tail'])
    S['tailcut']=(52 if view=='front' else 50)+OFFX
    return S

def warp(layer,squash=1.0,lean=0.0,dx=0,dy=0,spread=0,cx=45+OFFX):
    out=np.zeros_like(layer)
    for yd in range(H):
        yr=yd-dy
        ys=round(FOOT-(FOOT-yr)/squash)
        if not 0<=ys<H: continue
        sh=round(lean*(FOOT-yr)/58)+dx
        row=layer[ys]
        sp= spread if yr>=62 else 0
        for x in range(W):
            if row[x,3]:
                ex=0
                if sp and cx-18<=x<=cx+10: ex=-sp if x<cx else sp
                xd=x+sh+ex
                if 0<=xd<W: out[yd,xd]=row[x]
        if sp:
            for x in range(cx+sh-sp,cx+sh+sp+1):
                if 0<=x<W and out[yd,x,3]==0 and layer[ys,cx,3]:
                    out[yd,x]=(*OUT,255)
    return out

def bend_tail(layer,cut,lx,ly,span=16):
    if lx==0 and ly==0: return layer
    out=np.zeros_like(layer)
    for yd in range(H):
        for xd in range(W):
            t=min(max((xd-cut)/span,0),1)
            xs=round(xd-lx*t*t) if xd>cut else xd
            if 0<=xs<W and layer[yd,xs,3]: out[yd,xd]=layer[yd,xs]
    out2=np.zeros_like(out)
    for xd in range(W):
        t=min(max((xd-cut)/span,0),1)
        for yd in range(H):
            ys=round(yd-ly*t*t) if xd>cut else yd
            if 0<=ys<H and out[ys,xd,3]: out2[yd,xd]=out[ys,xd]
    return out2

def chaikin(pts,it=3,closed=True):
    for _ in range(it):
        n=len(pts); new=[]
        rng=range(n) if closed else range(n-1)
        if not closed: new.append(pts[0])
        for i in rng:
            p,q=pts[i],pts[(i+1)%n]
            new.append((0.75*p[0]+0.25*q[0],0.75*p[1]+0.25*q[1]))
            new.append((0.25*p[0]+0.75*q[0],0.25*p[1]+0.75*q[1]))
        if not closed: new.append(pts[-1])
        pts=new
    return pts

FOXR=[(-0.95,-1.25),(-0.62,-0.55),(-0.18,-0.62),(0.18,-0.62),(0.62,-0.55),(0.95,-1.25),(1.15,-0.2),(1.15,0.5),(0.55,0.95),(0,1.2),(-0.55,0.95),(-1.15,0.5),(-1.15,-0.2)]
FOXS=chaikin(FOXR,3,True)
FOXIN=[chaikin([(-0.85,-0.1),(-0.55,0.12),(-0.25,0.15)],2,False),chaikin([(0.85,-0.1),(0.55,0.12),(0.25,0.15)],2,False),
       chaikin([(-0.12,0.72),(0.12,0.72),(0,0.88)],2,True),[(0,-0.5),(0,-0.12)]]

def _poly_pixels(P,cx,cy,s,closed):
    out=[]
    n=len(P)
    for i in range(n if closed else n-1):
        a,b=P[i],P[(i+1)%n]
        out+=bres(cx+a[0]*s,cy+a[1]*s,cx+b[0]*s,cy+b[1]*s)
    return out

def fox_fill(c,cx,cy,s,fade):
    poly=[(cx+px*s,cy+py*s) for px,py in FOXS]
    for y in range(int(cy-1.4*s),int(cy+1.3*s)+1):
        for x in range(int(cx-1.5*s),int(cx+1.5*s)+1):
            if (x+y)%2==0 and fade_ok(x,y,fade) and 0<=x<W and 0<=y<H and inside(poly,x+.5,y+.5) and (c[y,x]==BG).all():
                c[y,x]=CY4

def fox_front(c,cx,cy,s,prog,fade=1.0,bright=False):
    if prog<=0: return
    P=_poly_pixels(FOXS,cx,cy,s,True)
    for q in FOXIN: P+=_poly_pixels(q,cx,cy,s,len(q)>3 and q[0]==q[-1] or q is FOXIN[2])
    P=P[:int(len(P)*prog)]
    draw_pixels(c,P,CY1 if bright else CY2,None,fade)

def seal_back(c,cx,cy,R,rot,prog,fade=1.0,bright=False):
    if R<4 or prog<=0: return
    core=CY1 if bright else CY2
    draw_pixels(c,ring_pixels(cx,cy,R,rot,prog),core,None,fade)
    draw_pixels(c,ring_pixels(cx,cy,R-2.5,0,prog),CY3,None,fade)
    if prog<0.3: return
    # dashed rotating ring
    P=[]
    for k in range(12):
        a0=rot*-1.2+k*30
        for i in range(0,16):
            a=math.radians(a0+i)
            P.append((round(cx+(R-5.5)*math.cos(a)),round(cy+(R-5.5)*math.sin(a))))
    draw_pixels(c,P,CY2,None,fade)
    # round beads outside
    B=[]
    for k in range(8):
        a=math.radians(rot*0.8+k*45)
        bx,by=cx+(R+4)*math.cos(a),cy+(R+4)*math.sin(a)
        B+=[(round(bx),round(by)),(round(bx)+1,round(by)),(round(bx),round(by)+1),(round(bx)+1,round(by)+1)]
    draw_pixels(c,B,CY2,None,fade)
    # hexafoil flower (overlapping circles)
    F=[]
    rr=R*0.36
    for k in range(6):
        a=math.radians(rot*0.5+k*60)
        F+=ring_pixels(cx+rr*math.cos(a),cy+rr*math.sin(a),rr,0,1.0)
    draw_pixels(c,F,CY3,None,fade*0.5 if fade>=1 else fade)
    # soft dithered disc
    if fade>=1:
        for y in range(int(cy-R),int(cy+R)+1):
            for x in range(int(cx-R),int(cx+R)+1):
                if (x%2==0 and y%2==0) and math.hypot(x-cx,y-cy)<R-3 and 0<=x<W and 0<=y<H and (c[y,x]==BG).all():
                    c[y,x]=CY4

def burst(c,x,y,r,cols=(WHITE,CY1)):
    for rr in (r*0.5,r):
        draw_pixels(c,ring_pixels(x,y,rr,0,1.0),cols[0] if rr<r else cols[1],None,1.0 if rr<r else 0.5)
    put(c,x,y,WHITE)

_fox_old=fox_front
def fox_front(c,cx,cy,s,prog,fade=1.0,bright=False):
    if prog<=0: return
    P=_poly_pixels(FOXS,cx,cy,s,True)
    for q in FOXIN: P+=_poly_pixels(q,cx,cy,s,q is FOXIN[2])
    P=P[:int(len(P)*prog)]
    if fade>=0.5:
        T=set(P)|{(x+1,y) for x,y in P}|{(x,y+1) for x,y in P}
        draw_pixels(c,list(T),CY2,None,fade)
    draw_pixels(c,P,CY1 if bright else CY2,None,fade)

# ---------- v4: kitsune mask + water seal + off-hand arm ----------
PH=0.0
_left=[(0,-0.8),(-0.18,-0.8),(-0.73,-1.57),(-0.84,-0.9),(-0.8,-0.25),(-1.02,-0.02),(-0.76,0.1),(-0.72,0.38),(-0.38,0.76),(-0.12,0.88),(0,0.92)]
KOUT=_left+[(-x,y) for x,y in reversed(_left[1:-1])]
def _mir(p): return [(-x,y) for x,y in p]
_eye=[(-0.65,-0.12),(-0.4,-0.04),(-0.1,0.3),(-0.14,0.38),(-0.42,0.2),(-0.66,-0.02)]
_pet=[(-0.5,-0.52),(-0.38,-0.38),(-0.26,-0.14)]
_chk=[(-0.8,0.22),(-0.55,0.32)]
_ear=[(-0.66,-1.2),(-0.5,-0.72)]
KDET=[(_eye,True),(_mir(_eye),True),([(0,-0.72),(0.09,-0.45),(0,-0.12),(-0.09,-0.45)],True),
      (_pet,False),(_mir(_pet),False),(_chk,False),(_mir(_chk),False),(_ear,False),(_mir(_ear),False),
      ([(-0.1,0.74),(0.1,0.74),(0,0.84)],True)]
KCY=0.33
def _kpix(P,cx,cy,s,closed):
    out=[];n=len(P)
    for i in range(n if closed else n-1):
        a,b=P[i],P[(i+1)%n]; out+=bres(cx+a[0]*s,cy+a[1]*s,cx+b[0]*s,cy+b[1]*s)
    return out

def fox_fill(c,cx,cy,s,fade):
    cy=cy+KCY*s
    poly=[(cx+px*s,cy+py*s) for px,py in KOUT]
    for y in range(int(cy-1.7*s),int(cy+1.0*s)+1):
        for x in range(int(cx-1.1*s),int(cx+1.1*s)+1):
            if 0<=x<W and 0<=y<H and (c[y,x]==BG).all() and inside(poly,x+.5,y+.5):
                wy=int(math.floor(y+1.4*math.sin(x*0.5+PH)))%4
                col=CY3 if wy==0 else (CY4 if (x+y)%2==0 else None)
                if col is not None and fade_ok(x,y,fade): c[y,x]=col

def fox_front(c,cx,cy,s,prog,fade=1.0,bright=False):
    if prog<=0: return
    cy=cy+KCY*s
    P=_kpix(KOUT,cx,cy,s,True)
    D=[]
    for q,cl in KDET: D+=_kpix(q,cx,cy,s,cl)
    allp=P+D; allp=allp[:int(len(allp)*prog)]
    if fade>=1 and prog>=1:
        poly=[(cx+px*s,cy+py*s) for px,py in KOUT]
        for y in range(int(cy-1.7*s),int(cy+1.0*s)+1):
            if y%3: continue
            for x in range(int(cx-1.1*s),int(cx+1.1*s)+1):
                if 0<=x<W and 0<=y<H and inside(poly,x+.5,y+.5):
                    if (x+int(round(2*math.sin(y*0.9+PH))))%6<3: put(c,x,y,CY2)
    if fade>=0.5:
        T=set(allp)|{(x+1,y) for x,y in allp}|{(x,y+1) for x,y in allp}
        draw_pixels(c,list(T),CY2,None,fade)
    draw_pixels(c,allp,CY1 if bright else CY2,None,fade)

def seal_back(c,cx,cy,R,rot,prog,fade=1.0,bright=False):
    global PH
    if R<4 or prog<=0: return
    ph=math.radians(rot)*2; PH=ph
    if prog>=0.5:
        for y in range(int(cy-R-3),int(cy+R+4)):
            for x in range(int(cx-R-3),int(cx+R+4)):
                if not(0<=x<W and 0<=y<H) or not (c[y,x]==BG).all(): continue
                dx,dy=x-cx,y-cy; r=math.hypot(dx,dy); th=math.atan2(dy,dx)
                if r<=R-3+1.2*math.sin(5*th+ph):
                    band=int(math.floor(y+1.6*math.sin(x*0.4+ph*1.3)))%5
                    if band==0: col=CY3
                    elif band==2 and (x//2+y)%2==0: col=CY2
                    elif r>R-7: col=CY4 if (x+y)%3 else CY3
                    else: col=CY4 if (x+y)%2==0 else None
                    if col is not None and fade_ok(x,y,fade): c[y,x]=col
    # wavy rims
    n=int(900*prog); A=[];B=[];Hh=[]
    for i in range(n):
        th=math.radians(rot*0.3)+i*2*math.pi/900
        r=R+1.5*math.sin(6*th+ph*1.5)
        p=(round(cx+r*math.cos(th)),round(cy+r*math.sin(th)))
        (Hh if math.cos(th+2.4)>0.25 else A).append(p)
        r2=R-2.6+1.2*math.sin(6*th-ph*1.5+1)
        B.append((round(cx+r2*math.cos(th)),round(cy+r2*math.sin(th))))
    draw_pixels(c,A,CY2,None,fade); draw_pixels(c,Hh,CY1,None,fade); draw_pixels(c,B,CY3,None,fade)
    if prog>=1:
        for k,(dr,f) in enumerate(((5,.5),(9,.25))):
            P=[]
            for i in range(900):
                th=i*2*math.pi/900
                r=R+dr+0.9*math.sin(7*th-ph*(1+k))
                P.append((round(cx+r*math.cos(th)),round(cy+r*math.sin(th))))
            draw_pixels(c,P,CY2 if k==0 else CY3,None,min(f,fade) if fade<1 else f)
        for k in range(6):
            a=k*1.05+ph*0.2; rr=R+2+3*(k%2)
            bx=cx+rr*math.cos(a); by=cy+rr*math.sin(a)-((ph*4+k*3)%7)
            for ox,oy in ((-1,0),(1,0),(0,-1),(0,1)): put(c,bx+ox,by+oy,CY1)

def _drop(c,x,y,big=True):
    put(c,x,y,CY1); put(c,x,y+1,CY2)
    if big: put(c,x,y+2,CY3)

def particles(c,seed,cx,cy,R,spread,n=26,dirx=-1):
    rng=random.Random(seed)
    for _ in range(n):
        a=rng.uniform(0,2*math.pi); r=rng.uniform(R*0.6,R*1.05)
        x=cx+r*math.cos(a)+dirx*spread*rng.uniform(0,.6)
        y=cy+r*math.sin(a)*0.9+spread*rng.uniform(0.05,0.45)   # gravity
        k=rng.random()
        if k<0.55: _drop(c,x,y,rng.random()<.5)
        elif k<0.8: put(c,x,y,CY2)
        else:
            for ox,oy in ((-1,0),(1,0),(0,-1),(0,1)): put(c,x+ox,y+oy,CY1)

def splash(c,x,y,r):
    for k in range(7):
        a=math.radians(-160+k*20+ (5 if r%2 else 0)); d=r*(0.6+0.4*((k*5)%3)/2)
        _drop(c,x+math.cos(a)*d,y+math.sin(a)*d,k%2==0)

def burst(c,x,y,r,cols=(WHITE,CY1)):
    for rr in (r*0.5,r):
        draw_pixels(c,ring_pixels(x,y,rr,0,1.0),cols[0] if rr<r else cols[1],None,1.0 if rr<r else 0.5)
    splash(c,x,y,r+3); put(c,x,y,WHITE)

def arm_layer(sh,elbow,hand):
    L=np.zeros((H,W,4),np.uint8)
    ex,ey=sh[0]+elbow[0],sh[1]+elbow[1]; hx,hy=sh[0]+hand[0],sh[1]+hand[1]
    pts=bres(sh[0],sh[1],ex,ey)+bres(ex,ey,hx,hy); n=len(pts)
    def disk(x,y,r,col):
        for yy in range(int(y-r-1),int(y+r+2)):
            for xx in range(int(x-r-1),int(x+r+2)):
                if 0<=xx<W and 0<=yy<H and (xx-x)**2+(yy-y)**2<=r*r: L[yy,xx]=(*col,255)
    for i,(x,y) in enumerate(pts): disk(x,y,1.7+1.0*i/max(n-1,1)+0.7,OUT)
    for i,(x,y) in enumerate(pts): disk(x,y,1.7+1.0*i/max(n-1,1)-0.1,DK)
    for i,(x,y) in enumerate(pts):
        if i%2==0 and 0<=y-1<H and 0<=x<W and L[y-1,x,3] and tuple(L[y-1,x,:3])==DK: L[y-1,x]=(*STEEL,255)
    disk(hx,hy,3.0,OUT); disk(hx,hy,2.0,WHITE)
    for ox,oy in ((1,1),(0,1),(1,0)):
        if 0<=hy+oy<H and 0<=hx+ox<W: L[hy+oy,hx+ox]=(*LG,255)
    return L

# ---------- v5 tuning ----------
CY5=(22,56,120)
def fox_front(c,cx,cy,s,prog,fade=1.0,bright=False):
    if prog<=0: return
    cy=cy+KCY*s
    P=_kpix(KOUT,cx,cy,s,True)
    D=[]
    for q,cl in KDET: D+=_kpix(q,cx,cy,s,cl)
    if fade>=1 and prog>=1:
        poly=[(cx+px*s,cy+py*s) for px,py in KOUT]
        for y in range(int(cy-1.7*s),int(cy+1.0*s)+1):
            if y%4: continue
            for x in range(int(cx-1.1*s),int(cx+1.1*s)+1):
                if 0<=x<W and 0<=y<H and inside(poly,x+.5,y+.5):
                    if (x+int(round(2*math.sin(y*0.9+PH))))%7<3: put(c,x,y,CY3)
    n=len(P)+len(D)
    keep=int(n*prog)
    draw_pixels(c,D[:max(0,keep-len(P))],CY2,None,fade)
    draw_pixels(c,P[:keep],CY1 if bright else CY2,None,fade)

def seal_back(c,cx,cy,R,rot,prog,fade=1.0,bright=False):
    global PH
    if R<4 or prog<=0: return
    ph=math.radians(rot)*2; PH=ph
    if prog>=0.5:
        for y in range(int(cy-R-3),int(cy+R+4)):
            for x in range(int(cx-R-3),int(cx+R+4)):
                if not(0<=x<W and 0<=y<H) or not (c[y,x]==BG).all(): continue
                dx,dy=x-cx,y-cy; r=math.hypot(dx,dy); th=math.atan2(dy,dx)
                if r<=R-3+1.2*math.sin(5*th+ph):
                    wv=y+1.8*math.sin(x*0.35+ph*1.3)+0.8*math.sin(x*0.9-ph)
                    band=int(math.floor(wv))%6
                    if band==0: col=CY4
                    elif band==1 and (x+int(wv))%5<2: col=CY3
                    else: col=CY5
                    if r>R-6 and band!=0: col=CY4 if band==3 else col
                    if fade_ok(x,y,fade): c[y,x]=col
    n=int(900*prog); A=[];B=[];Hh=[]
    for i in range(n):
        th=math.radians(rot*0.3)+i*2*math.pi/900
        r=R+1.5*math.sin(6*th+ph*1.5)
        p=(round(cx+r*math.cos(th)),round(cy+r*math.sin(th)))
        (Hh if math.cos(th+2.4)>0.25 else A).append(p)
        r2=R-2.6+1.2*math.sin(6*th-ph*1.5+1)
        B.append((round(cx+r2*math.cos(th)),round(cy+r2*math.sin(th))))
    draw_pixels(c,A,CY2,None,fade); draw_pixels(c,Hh,CY1,None,fade); draw_pixels(c,B,CY3,None,fade)
    if prog>=1:
        for k,(dr,f) in enumerate(((5,.5),(9,.25))):
            P=[]
            for i in range(900):
                th=i*2*math.pi/900
                r=R+dr+0.9*math.sin(7*th-ph*(1+k))
                P.append((round(cx+r*math.cos(th)),round(cy+r*math.sin(th))))
            draw_pixels(c,P,CY2 if k==0 else CY3,None,min(f,fade) if fade<1 else f)
        for k in range(6):
            a=k*1.05+ph*0.2; rr=R+2+3*(k%2)
            bx=cx+rr*math.cos(a); by=cy+rr*math.sin(a)-((ph*4+k*3)%7)
            for ox,oy in ((-1,0),(1,0),(0,-1),(0,1)): put(c,bx+ox,by+oy,CY1)

def fox_fill(c,cx,cy,s,fade):
    cy=cy+KCY*s
    poly=[(cx+px*s,cy+py*s) for px,py in KOUT]
    for y in range(int(cy-1.7*s),int(cy+1.0*s)+1):
        for x in range(int(cx-1.1*s),int(cx+1.1*s)+1):
            if 0<=x<W and 0<=y<H and inside(poly,x+.5,y+.5):
                wv=int(math.floor(y+1.4*math.sin(x*0.5+PH)))%4
                col=CY3 if wv==0 else CY4
                if fade_ok(x,y,fade): c[y,x]=col

CY6=(12,30,78)
def _fillpoly(c,pts,cx,cy,s,colfn,fade):
    poly=[(cx+px*s,cy+py*s) for px,py in pts]
    xs=[p[0] for p in poly]; ys=[p[1] for p in poly]
    for y in range(int(min(ys)),int(max(ys))+2):
        for x in range(int(min(xs)),int(max(xs))+2):
            if 0<=x<W and 0<=y<H and inside(poly,x+.5,y+.5) and fade_ok(x,y,fade):
                col=colfn(x,y)
                if col: c[y,x]=col

def fox_back(c,cx,cy,s,prog,fade=1.0,bright=False):
    if prog<=0: return
    cy=cy+KCY*s
    if prog>=1:
        def water(x,y):
            wv=int(math.floor(y+1.5*math.sin(x*0.45+PH*1.2)))%5
            return CY2 if wv==0 and (x+y)%3 else (CY3 if wv in (1,) else CY4)
        _fillpoly(c,KOUT,cx,cy,s,water,fade)
        for q,cl in KDET[:2]: _fillpoly(c,q,cx,cy,s,lambda x,y:CY6,fade)      # eyes hollow
        _fillpoly(c,KDET[2][0],cx,cy,s,lambda x,y:CY1,fade)                    # forehead leaf
        _fillpoly(c,KDET[9][0],cx,cy,s,lambda x,y:CY6,fade)                    # nose
    P=_kpix(KOUT,cx,cy,s,True)
    D=[]
    for q,cl in KDET[3:9]: D+=_kpix(q,cx,cy,s,cl)
    n=len(P)+len(D); keep=int(n*prog)
    T=set(P[:keep])|{(x+1,y) for x,y in P[:keep]}
    if fade>=0.5: draw_pixels(c,list(T),CY2,None,fade)
    draw_pixels(c,P[:keep],CY1,None,fade)
    draw_pixels(c,D[:max(0,keep-len(P))],CY1,None,fade)
    if prog<1:
        for q,cl in KDET[:3]: draw_pixels(c,_kpix(q,cx,cy,s,cl)[:int(len(_kpix(q,cx,cy,s,cl))*prog)],CY2,None,fade)

# ---------- v6: sleeve flutter + front outline fox ----------
_load6=load
def load(view):
    S=_load6(view)
    if view=='side':
        m=np.zeros((H,W),bool); m[47:61,24+OFFX:31+OFFX]=True
        m&=S['body'][...,3]>0
        sl=np.zeros_like(S['body']); sl[m]=S['body'][m]
        S['body']=S['body'].copy(); S['body'][m]=0
        S['sleeve']=sl; S['sl_top']=47; S['sl_hem']=61
    return S

def shear_sleeve(layer,top,hem,amp,lift):
    out=np.zeros_like(layer)
    for y in range(H):
        t=min(max((y-top)/max(hem-top,1),0),1)
        for x in range(W):
            if layer[y,x,3]:
                xd=x+round(amp*t**1.3); yd=y-round(lift*t**1.5)
                if 0<=xd<W and 0<=yd<H: out[yd,xd]=layer[y,x]
    return out

def fox_out(c,cx,cy,s,prog,fade=1.0,phase=0):
    global PH
    if prog<=0: return
    cy=cy+KCY*s
    P=_kpix(KOUT,cx,cy,s,True)
    P=P[:int(len(P)*prog)]
    seen=[];S=set()
    for p in P:
        if p not in S: S.add(p); seen.append(p)
    n=len(seen)
    if fade>=0.5:
        T={(x+1,y) for x,y in seen}|{(x,y+1) for x,y in seen}
        draw_pixels(c,[p for p in T if p not in S],CY3,None,fade)
    for i,(x,y) in enumerate(seen):
        hi=((i*1.0+phase*9)%46)<16
        if fade_ok(x,y,fade): put(c,x,y,CY1 if hi else CY2)
    if prog>=1 and fade>=1:
        bottom=[p for p in seen if p[1]>=cy+0.7*s]
        for k,p in enumerate(bottom[::5][:5]):
            off=int((phase*6+k*3)%9)
            if off>1: _drop(c,p[0],p[1]+off,False)

# ---------- v7: correct sleeve (far arm, right of gem), pendulum swing ----------
def load(view):
    S=_load6(view)
    if view=='side':
        m=np.zeros((H,W),bool); m[42:59,37+OFFX:47+OFFX]=True
        m&=S['body'][...,3]>0
        sl=np.zeros_like(S['body']); sl[m]=S['body'][m]
        S['body']=S['body'].copy(); S['body'][m]=(*OUT,255)   # dark backing under the sleeve
        S['sleeve']=sl; S['sl_anchor']=(40+OFFX,42)
    return S

def rotate_layer(layer,anchor,deg):
    if abs(deg)<0.5: return layer
    ax,ay=anchor; th=math.radians(deg); co,si=math.cos(th),math.sin(th)
    out=np.zeros_like(layer)
    for y in range(H):
        for x in range(W):
            rx,ry=x-ax,y-ay
            sx=ax+co*rx-si*ry; sy=ay+si*rx+co*ry      # inverse rotate
            ix,iy=int(round(sx)),int(round(sy))
            if 0<=ix<W and 0<=iy<H and layer[iy,ix,3]: out[y,x]=layer[iy,ix]
    return out
