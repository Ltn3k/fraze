import numpy as np, cairocffi as cairo, cv2, sys
from PIL import Image
# osa x, osa y poloosy polní cesty (změřeno), střed
GEO={'w':dict(cx=1320,cy=727,a=742,b=595),'p':dict(cx=741,cy=1333,a=675,b=558)}
def curve(g,off,N=2400):
    t=np.linspace(0,2*np.pi,N,endpoint=False)
    x=g['cx']+g['a']*np.cos(t); y=g['cy']+g['b']*np.sin(t)
    nx=np.cos(t)/g['a']; ny=np.sin(t)/g['b']; n=np.hypot(nx,ny); nx/=n; ny/=n
    return x+off*nx, y+off*ny, nx, ny
def poly(ctx,x,y):
    ctx.move_to(x[0],y[0])
    for i in range(1,len(x)): ctx.line_to(x[i],y[i])
    ctx.close_path()
def band(ctx,g,o0,o1):
    x0,y0,_,_=curve(g,o0); x1,y1,_,_=curve(g,o1)
    poly(ctx,x1,y1); ctx.new_sub_path(); poly(ctx,x0[::-1],y0[::-1])
def render(kind,W,H,S):
    g=GEO[kind]
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s); c.set_antialias(cairo.ANTIALIAS_BEST)
    c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    RO=8*S          # posun středu silnice ven
    RW=36*S         # půl šířky silnice
    GAP=12*S        # tráva mezi obrubníkem a kolejemi
    BED=22*S        # půl šířky štěrkového lože
    GA=10*S         # půl rozchodu kolejí
    rc=RO+RW+GAP+BED  # osa kolejí
    # stín pod silnicí a ložem
    c.set_source_rgba(0.15,0.25,0.05,0.22); band(c,g,RO-RW-4*S,RO+RW+5*S); c.fill()
    c.set_source_rgba(0.15,0.25,0.05,0.20); band(c,g,rc-BED-3*S,rc+BED+4*S); c.fill()
    # štěrkové lože
    c.set_source_rgb(0.69,0.64,0.57); band(c,g,rc-BED,rc+BED); c.fill()
    # asfalt
    c.set_source_rgb(0.33,0.34,0.36); band(c,g,RO-RW,RO+RW); c.fill()
    # obrubníky
    for o in (RO-RW,RO+RW):
        x,y,_,_=curve(g,o); poly(c,x,y); c.set_source_rgb(0.86,0.83,0.76); c.set_line_width(5*S); c.stroke()
        x,y,_,_=curve(g,o+(1.8*S if o>RO else -1.8*S)); poly(c,x,y); c.set_source_rgba(0.55,0.52,0.47,0.8); c.set_line_width(1.4*S); c.stroke()
    # přerušovaná středová čára (stejná délka podle oblouku)
    x,y,_,_=curve(g,RO,6000); d=np.hypot(np.diff(np.r_[x,x[0]]),np.diff(np.r_[y,y[0]])); L=np.r_[0,np.cumsum(d)]
    per=36*S; on=20*S; tot=L[-1]; nper=int(round(tot/per)); per=tot/nper
    c.set_source_rgb(0.97,0.96,0.90); c.set_line_width(3.6*S); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for k in range(nper):
        i0=np.searchsorted(L,k*per); i1=np.searchsorted(L,k*per+on)
        if i1<=i0+1: continue
        c.move_to(x[i0%len(x)],y[i0%len(x)])
        for i in range(i0+1,i1): c.line_to(x[i%len(x)],y[i%len(x)])
        c.stroke()
    # pražce rovnoměrně podle oblouku
    x,y,nx,ny=curve(g,rc,8000); d=np.hypot(np.diff(np.r_[x,x[0]]),np.diff(np.r_[y,y[0]])); L=np.r_[0,np.cumsum(d)]
    sp=11*S; n=int(round(L[-1]/sp)); sp=L[-1]/n; hw=2.6*S; hl=GA+6*S
    for k in range(n):
        i=np.searchsorted(L,k*sp)%len(x); tx,ty=-ny[i],nx[i]
        px,py=x[i],y[i]
        c.move_to(px-hl*nx[i]-hw*tx,py-hl*ny[i]-hw*ty); c.line_to(px+hl*nx[i]-hw*tx,py+hl*ny[i]-hw*ty)
        c.line_to(px+hl*nx[i]+hw*tx,py+hl*ny[i]+hw*ty); c.line_to(px-hl*nx[i]+hw*tx,py-hl*ny[i]+hw*ty); c.close_path()
        c.set_source_rgb(0.47,0.31,0.19); c.fill_preserve(); c.set_source_rgba(0.28,0.17,0.09,0.9); c.set_line_width(0.9*S); c.stroke()
    # kolejnice
    for o in (rc-GA,rc+GA):
        xx,yy,_,_=curve(g,o); poly(c,xx,yy); c.set_source_rgb(0.35,0.36,0.39); c.set_line_width(3.4*S); c.stroke()
        xx,yy,_,_=curve(g,o-0.7*S); poly(c,xx,yy); c.set_source_rgba(0.86,0.88,0.92,0.95); c.set_line_width(1.3*S); c.stroke()
    buf=np.ndarray((H,W,4),np.uint8,s.get_data()).copy()  # BGRA premult
    a=buf[...,3:4].astype(np.float32)/255; rgb=np.where(a>0,buf[...,:3]/np.maximum(a,1e-3),0)[..., ::-1]
    # jemná textura (šum) pro malířský dojem
    rng=np.random.default_rng(3); nz=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1.2*S)
    rgb=np.clip(rgb*(1+0.07*nz[...,None]),0,255)
    return rgb.astype(np.float32),a
def comp(base,ov,a,night=None):
    b=np.array(base.convert('RGB')).astype(np.float32)
    if night is not None: ov=ov*night
    out=b*(1-a)+ov*a
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))
if __name__=='__main__':
    root='/home/claude/fraze/img/'
    for kind,f in (('w','map-vesnice'),('p','map-vesnice-vyska')):
        day=Image.open(root+f+'.webp'); nig=Image.open(root+f+'-noc.webp')
        W,H=day.size; ov,a=render(kind,W,H,1.0)
        d=np.array(day.convert('RGB')).astype(np.float32); n=np.array(nig.convert('RGB')).astype(np.float32)
        tint=(n.reshape(-1,3).mean(0)/d.reshape(-1,3).mean(0))*0.95
        comp(day,ov,a).save(f'/tmp/rr/{f}-silnice.png'); comp(nig,ov,a,tint).save(f'/tmp/rr/{f}-silnice-noc.png')
        print(f,tint)
