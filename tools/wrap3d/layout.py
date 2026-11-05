import numpy as np, json, sys
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0,'.')
import mask as MK
def sidemask(k):
    return MK.build(k)
def best_rect(m, amin, amax, umin, umax, minh=0.12):
    H,W=m.shape; I=np.zeros((H+1,W+1),np.int32); I[1:,1:]=m.cumsum(0).cumsum(1)
    best=(0,None)
    x0=int(umin*W); x1=int(umax*W)
    for h in range(int(minh*H),H+1):
        for w in range(max(1,int(h*amin)),min(x1-x0,int(h*amax))+1):
            if w*h<=best[0]: continue
            S=I[h:,w:]-I[:-h,w:]-I[h:,:-w]+I[:-h,:-w]  # sums for top-left (y,x)
            S=S[:, x0:x1-w+1] if x1-w+1>x0 else S[:,:0]
            ok=np.argwhere(S==w*h)
            if len(ok): y,x=ok[len(ok)//2]; best=(w*h,(x+x0,y,w,h))
    return best
def run(k, kind, sg=1):
    a,GH=MK.build(k,sg)
    # close seams, remove specks
    m=ndimage.binary_closing(a,structure=np.ones((3,3)),iterations=1)
    m=ndimage.binary_erosion(m,structure=np.ones((3,3)),iterations=1,border_value=0)  # keep ~1% clear of handles, trim, edges
    H0,W0=m.shape; m=m[:H0//4*4,:W0//4*4]
    small=m.reshape(H0//4,4,W0//4,4).all(axis=(1,3))  # a cell counts only if all of it is flat paint
    H,W=small.shape
    res=None
    pick=kind=='pickup'
    if pick:
        f=lambda r:[round(r[0]/W,4),round(r[1]/H,4),round(r[2]/W,4),round(r[3]/H,4)]
        t=best_rect(small,2.4,7,.18,.66,.09)
        m2=ndimage.binary_erosion(ndimage.binary_closing(a,structure=np.ones((3,3)),iterations=2),structure=np.ones((3,3)),iterations=1,border_value=0)[:H*4,:W*4].reshape(H,4,W,4).all(axis=(1,3))
        mm=best_rect(m2,1.8,6,max(.66,(t[1][0]+t[1][2])/W+.03),1.0,.09)
        return {'text':f(t[1]),'contact':f(mm[1])},a,small
    for us in (np.arange(.56,.7,.02) if pick else np.arange(.38,.86,.04)):
        for order in (0,1):
            if order==0: t=best_rect(small,1.9,4.6,.2,us,.14); mm=best_rect(small,.55,1.15,us,1.0,.3)
            else: mm=best_rect(small,.55,1.15,.2,us,.3); t=best_rect(small,1.9,4.6,us,1.0,.14)
            if not t[1] or not mm[1]: continue
            sc=t[0]**.6*mm[0]**.4*(1 if order==0 else .9)
            if not res or sc>res[0]: res=(sc,t[1],mm[1],us)
    sc,t,mm,us=res
    f=lambda r:[round(r[0]/W,4),round(r[1]/H,4),round(r[2]/W,4),round(r[3]/H,4)]
    return {'text':f(t),'mascot':f(mm)},a,small
if __name__=='__main__':
    P='/home/claude/hp/pkg/new.satingraphic.ca/satin/wrap3d/meta.json'
    meta=json.load(open(P))
    for k in sys.argv[1:]:
        kind='pickup' if k in('rebel','ram2019','sierra_at4') else 'van'
        sides=[]
        for sg in (1,-1):
            z,a,small=run(k,kind,sg)
            lay={'name':z['text']}
            if kind=='van': lay['mascot']=z['mascot']
            else: lay['contact']=z['contact']
            sides.append(lay); print(k,sg,lay)
            im=Image.fromarray((a*200).astype(np.uint8)).convert('RGB'); d=ImageDraw.Draw(im); W,H=im.size
            for n,c in (('text','red'),('mascot','blue'),('contact','blue')):
                if n not in z: continue
                x,y,w,h=z[n]; d.rectangle([x*W,y*H,(x+w)*W,(y+h)*H],outline=c,width=3)
            im.save(f'L_{k}_{sg}.png')
        meta[k]['layout']={'kind':kind,'sides':sides}
    json.dump(meta,open(P,'w'),separators=(',',':'))
