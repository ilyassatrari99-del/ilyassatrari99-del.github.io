import cv2,numpy as np,math
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
import os
if not os.path.exists('t/b.ttf'):
    f=TTFont('f/package/files/archivo-latin-wdth-normal.woff2');f.flavor=None;f=inst(f,{'wght':900,'wdth':118});f.save('t/b.ttf')
E={3:((536.3,399.9),(442.2,738.6),6.0),2:((567.8,389.5),(433,715),1.06)}
OFF={3:(0,540,'4944312','t/metal.png'),2:(100,740,'4944006','t/metal2.png')}
DIR={3:np.array([-460,-12.])/460.2,2:np.array([-427,55.])/430.5}
COL={'red':(200,24,38),'blue':(22,74,170),'yellow':(247,184,0),'green':(18,132,70)}
WORD={'red':'COACH','blue':'BOXE','yellow':'COURS','green':'SAUNA'}
def aff(e):
    (cx,cy),(w,h),t=e;t=math.radians(t);c,s=math.cos(t),math.sin(t);R=np.array([[c,-s],[s,c]]);M=R@np.diag([w/2,h/2])@R.T;return M,np.array([cx,cy])
def ring(words,S=1200):
    im=Image.new('L',(S,S),0);r=.655*S/2
    for w,mid,size,sp in words:
        F=ImageFont.truetype('t/b.ttf',int(size*S/2));adv=[F.getlength(c)+sp*S/2 for c in w];tot=sum(adv);a=mid-tot/r/2
        for c,ad in zip(w,adv):
            th=a+ad/r/2;a+=ad/r
            t=Image.new('L',(S,S),0);ImageDraw.Draw(t).text((S/2,S/2-r),c,font=F,fill=255,anchor='mm')
            im=Image.fromarray(np.maximum(np.array(im),np.array(t.rotate(-math.degrees(th),center=(S/2,S/2),resample=3))))
    return np.array(im)
def letters(e,words,shape,S=1200):
    M,c=aff(e);A=np.zeros((2,3));A[:,:2]=M/(S/2);A[:,2]=c-M@np.ones(2);return cv2.warpAffine(ring(words,S),A,shape[1::-1],flags=cv2.INTER_AREA).astype(np.float32)/255
def emboss(img,L,col,L0,mean):
    # raised letters: lit top-left edge, soft shadow below
    sh=cv2.GaussianBlur(np.roll(L,(4,3),(0,1)),(0,0),2.2);img=img*(1-.55*np.clip(sh-L,0,1)[...,None])
    hi=np.clip(L-np.roll(L,(2,2),(0,1)),0,1)[...,None];tex=(.72+.28*np.clip(L0/mean,.3,2.2))[...,None]
    return (img*(1-L[...,None])+np.array(col[::-1],np.float32)*tex*L[...,None]+hi*40).clip(0,255)
def main():
    for k in (3,2):
        x0,y0,i,mp=OFF[k];e=E[k];a=cv2.imread(f't/clean{i}.png')[y0:y0+800,x0:x0+1200].astype(np.float32)
        bi=cv2.imread(f't/bi{i}.png',0)[y0:y0+800,x0:x0+1200].astype(np.float32)/255
        metal=cv2.GaussianBlur((cv2.imread(mp,0)>128).astype(np.float32),(0,0),.8)
        el=np.zeros(a.shape[:2],np.uint8);cv2.ellipse(el,e,255,-1,cv2.LINE_AA);el=el.astype(np.float32)/255
        yy,xx=np.mgrid[:800,:1200].astype(np.float32)
        zone=el.copy()
        for q in range(4,(80 if k==3 else 74),4):zone=np.maximum(zone,cv2.warpAffine(el,np.float32([[1,0,q],[0,1,-DIR[k][1]*q]]),(1200,800)))
        zone[(el>.5).sum(1)<8]=0;bi=np.minimum(bi,zone);bi[cv2.morphologyEx((bi>.5).astype(np.uint8),2,np.ones((9,9),np.uint8))==0]=0
        # keep sleeve only inside the face
        cxl=e[0][0];sil=bi.copy();sil[(xx<cxl)&(el<.02)]=0
        g=cv2.cvtColor(a.astype(np.uint8),6).astype(np.float32);face=(el>.9)&(metal<.05);mean=g[face].mean()
        L0=cv2.GaussianBlur(g,(0,0),.6)
        xr=np.array([np.where(r>.5)[0].max() if (r>.5).any() else -1 for r in el]);K=.62
        mapx=xx.copy();
        for y in range(800):
            if xr[y]>0:mapx[y]=np.where(xx[y]>xr[y],xr[y]+(xx[y]-xr[y])/K,xx[y])
            else:
                mid=cxl+ (e[1][0]*.12);mapx[y]=mid+(xx[y]-mid)/K
        for n,c in COL.items():
            r=(L0/mean);rel=np.clip(.27+.62*np.power(r.clip(0,3),.8),0,1.45)
            rel[xx>np.maximum(xr,0)[:,None]]*=.84
            C=np.array(c[::-1],np.float32);t=C*rel[...,None]+np.clip(rel-1.12,0,1)[...,None]*70
            ink=(24,24,26) if n=='yellow' else (245,244,238)
            t=emboss(t,letters(e,[('REFDA',-.12,.235,.012),(WORD[n],1.82,.2,.01)],a.shape),ink,L0,mean)
            t=t*(1-metal[...,None])+a*metal[...,None]
            t=t.clip(0,255).astype(np.float32)
            o=cv2.remap(t,mapx,yy,1);al=cv2.remap(sil,mapx,yy,1);al=np.clip((al-.25)/.6,0,1)
            s=cv2.GaussianBlur(np.roll(al,(3,12),(0,1)),(0,0),7)*.5;A=al+s*(1-al);rgb=o*al[...,None]/np.maximum(A,1e-3)[...,None]
            cv2.imwrite(f't/p{k}_{n}.png',np.dstack([rgb,A*255]).clip(0,255).astype(np.uint8))
        full=cv2.imread(f't/clean{i}.png').astype(np.float32);b=a.copy()
        def base(b,e,L0,mean,metal):
            L=letters(e,[('REFDA',-.12,.235,.012),('REFDA',1.82,.2,.01)],b.shape)*(1-metal);return emboss(b,L,(214,216,214),L0,mean)
        full[y0:y0+800,x0:x0+1200]=base(b,e,L0,mean,metal)
        cv2.imwrite(f't/base{i}.png',full)
        if k==2:
            i='4944004';f=cv2.imread(f't/clean{i}.png').astype(np.float32);b=f[y0-50:y0+750,x0-6:x0+1194].copy();g=cv2.cvtColor(b.astype(np.uint8),6).astype(np.float32)
            m=cv2.warpAffine(metal,np.float32([[1,0,0],[0,1,3]]),(1200,800));e1=((e[0][0]-4,e[0][1]),e[1],e[2])
            f[y0-50:y0+750,x0-6:x0+1194]=base(b,e1,g,mean,m);cv2.imwrite(f't/base{i}.png',f)
def comp(k,order,step=50):
    x0,y0,i,_=OFF[k];a=cv2.imread(f't/base{i}.png').astype(np.float32);cv2_a=a[y0:y0+800,x0:x0+1200]
    for j,n in enumerate(order):
        p=cv2.imread(f't/p{k}_{n}.png',-1).astype(np.float32);d=DIR[k]*step*(j+1);s=1+.012*(j+1);c=np.array(E[k][0]);A=np.float32([[s,0,c[0]*(1-s)+d[0]],[0,s,c[1]*(1-s)+d[1]]])
        p[...,:3]*=p[...,3:]/255;p=cv2.warpAffine(p,A,(1200,800),flags=cv2.INTER_AREA);cv2_a[:]=cv2_a*(1-p[...,3:]/255)+p[...,:3]
    return cv2_a[:,:900].astype(np.uint8)

FAR={'4944004':(1754,963,193,200),'4944006':(1757,1013,190,202),'4944312':(1653,991,190,200)}
def export():
    out='/home/user/ilyassatrari99-del.github.io/refda/images/';os.makedirs(out,exist_ok=True);geo={}
    W=lambda p,im,q:cv2.imwrite(out+p,im,[cv2.IMWRITE_WEBP_QUALITY,q])
    for n,(i,k) in enumerate((('4944004',2),('4944006',2),('4944312',3)),1):
        a=cv2.imread(f't/base{i}.png')
        for w,q in((1920,74),(1200,72)):W(f'lift{n}-{w}.webp',cv2.resize(a,(w,w*2//3),interpolation=cv2.INTER_AREA),q)
        fx,fy,rx,ry=FAR[i]
        if n<3:
            m=np.zeros(a.shape[:2],np.uint8);cv2.ellipse(m,((fx,fy),(rx*2,ry*2),0),255,-1,cv2.LINE_AA);bi=cv2.imread(f't/bi{i}.png',0);m=np.minimum(cv2.GaussianBlur(m,(0,0),1.5),bi)
            c=np.dstack([a,m])[fy-ry-10:fy+ry+10,fx-rx-10:fx+rx+10];W(f'far{n}.webp',cv2.resize(c,None,fx=.7,fy=.7,interpolation=cv2.INTER_AREA),76)
        else:
            bi=cv2.imread(f't/bi{i}.png',0);
            for w,q in((1920,76),(1200,74)):W(f'cut3-{w}.webp',cv2.resize(np.dstack([a,bi]),(w,w*2//3),interpolation=cv2.INTER_AREA),q)
    for k in (2,3):
        B=[]
        for c in COL:
            p=cv2.imread(f't/p{k}_{c}.png',-1);ys,xs=np.where(p[...,3]>6);B.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
        B=np.array(B);x0,y0=B[:,:2].min(0);x1,y1=B[:,2:].max(0);ox,oy=OFF[k][:2];geo[k]=dict(x=int(x0+ox),y=int(y0+oy),w=int(x1-x0),h=int(y1-y0),cx=round(E[k][0][0]+ox),cy=round(E[k][0][1]+oy),dx=round(float(DIR[k][0]),4),dy=round(float(DIR[k][1]),4))
        for c in COL:
            p=cv2.imread(f't/p{k}_{c}.png',-1)[y0:y1,x0:x1];W(f'plate{k}-{c}.webp',cv2.resize(p,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA),80)
    a=cv2.imread('t/base4944312.png');bi=cv2.imread('t/bi4944312.png',0).copy();bi[:,838:]=0;bi[1325:]=0;n_,l_,st_,_=cv2.connectedComponentsWithStats((bi>90).astype(np.uint8));bi[l_!=1+st_[1:,4].argmax()]=0
    z=cv2.morphologyEx((bi>128).astype(np.uint8),2,np.ones((25,25),np.uint8));bi[cv2.dilate(z,np.ones((5,5),np.uint8))==0]=0
    W('bar.webp',cv2.resize(np.dstack([a,bi])[540:1340,40:860],None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA),80)
    print(geo)
if __name__=='__main__':
    if 'x' not in __import__('sys').argv:main()
    export()
    cv2.imwrite('v.jpg',np.vstack([np.hstack([comp(3,[]),comp(3,['yellow','blue'])]),np.hstack([comp(2,['green','red']),comp(3,['green','yellow','blue','red'])])]))
