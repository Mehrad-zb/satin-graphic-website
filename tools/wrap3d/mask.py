import json, gzip, sys, numpy as np
from PIL import Image, ImageDraw
D='/home/claude/hp/pkg/new.satingraphic.ca/satin/wrap3d/'
M=json.load(open(D+'meta.json'))
GW=512
def load(k):
    b=open(D+'models/'+k+'.m3d','rb').read()
    if b[:2]==b'\x1f\x8b': b=gzip.decompress(b)
    return b
def tris(b,meta,p):
    mn=np.array(meta['min']);mx=np.array(meta['max'])
    q=np.frombuffer(b,np.uint16,p['nv']*3,p['pos']).reshape(-1,3).astype(np.float64)
    pos=mn+q*(mx-mn)/65535
    idx=np.frombuffer(b,np.uint32 if p.get('i32') else np.uint16,p['nt']*3,p['idx']).reshape(-1,3)
    return pos,idx
def build(k, sg=1):
    meta=M[k]['meta'];b=load(k);mn=meta['min'];mx=meta['max']
    L=mx[2]-mn[2]; y0=mn[1]+(mx[1]-mn[1])*.03; Hh=mx[1]-y0
    GH=int(round(GW*Hh/L))
    pos_img=Image.new('L',(GW,GH),0); neg=Image.new('L',(GW,GH),0)
    dp=ImageDraw.Draw(pos_img); dn=ImageDraw.Draw(neg); depth=Image.new('L',(GW,GH),0); dd=ImageDraw.Draw(depth); negs=[]
    hw=mx[0] if sg>0 else -mn[0]
    def uv(P): return [((mx[2]-z)/L*GW,(1-(y-y0)/Hh)*GH) for x,y,z in P]
    for p in meta['parts']:
        pos,idx=tris(b,meta,p)
        if p['role']=='paint':
            tri_ok=np.zeros(len(idx),bool); trim=np.zeros(len(idx),bool)
            for st,n,zone,*t in p['panels']:
                if zone in('body','hood','roof') and not t: tri_ok[st:st+n]=True
                else: trim[st:st+n]=True
        T=pos[idx].copy(); T[:,:,0]*=sg; c=T.mean(1); n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); nl=np.linalg.norm(n,axis=1)+1e-12; n/=nl[:,None]; n[:,0]=np.abs(n[:,0])
        side=c[:,0]>hw*.55
        if p['role']=='paint':
            good=tri_ok&side&(n[:,0]>.8)
            order=np.argsort(c[:,0])
            for i in order:
                if good[i]: dp.polygon(uv(T[i]),fill=255); dd.polygon(uv(T[i]),fill=int(max(1,min(255,(c[i,0]-hw*.5)/(hw*.5)*255))))
            bad=(trim|(tri_ok&(n[:,0]<.8)&(n[:,0]>.2)))&side
            for t in T[bad]: negs.append(t)
        elif p['role']!='interior':
            for t in T[side & (n[:,0]>-0.2)]: negs.append(t)
    dep=np.array(depth).astype(float)
    for t in negs:
        cx=t[:,0].mean(); pts=uv(t); px=int(min(GW-1,max(0,sum(q[0] for q in pts)/3))); py=int(min(GH-1,max(0,sum(q[1] for q in pts)/3)))
        d=dep[py,px]
        if d==0 or (cx-hw*.5)/(hw*.5)*255 > d-6: dn.polygon(pts,fill=255)
    a=(np.array(pos_img)>0)&~(np.array(neg)>0)
    return a,GH
if __name__=='__main__':
    for k in sys.argv[1:]:
        a,GH=build(k)
        Image.fromarray((a*255).astype(np.uint8)).save(f'/tmp/claude-0/zones/{k}.png')
        np.save(f'/tmp/claude-0/zones/{k}.npy',a)
        print(k,a.shape,a.mean())
