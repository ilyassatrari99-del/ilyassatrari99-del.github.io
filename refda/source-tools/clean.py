import cv2,numpy as np
R=np.random.default_rng(3)
def clean(img,m,rad=9,src=None,no=None):
    # low-frequency fill plus the rubber's own grain
    b=cv2.inpaint(img,m if no is None else m|(cv2.dilate(no,np.ones((9,9),np.uint8))&cv2.dilate(m,np.ones((31,31),np.uint8))),rad,cv2.INPAINT_TELEA).astype(np.float32)
    lo=cv2.GaussianBlur(b,(0,0),5);k=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1.6)[...,None]
    if no is not None:k=k*(1-cv2.GaussianBlur(cv2.dilate(no,np.ones((3,3),np.uint8)).astype(np.float32)/255,(0,0),1))[...,None]
    if src is not None:
        x0,y0,x1,y1=src;p=img[y0:y1,x0:x1].astype(np.float32);p=p-cv2.GaussianBlur(p,(0,0),5)
        # same spectrum, random phase: grain without a visible repeat
        F=np.fft.fft2(p[...,1],s=(512,512));sd=p[...,1].std();q=np.real(np.fft.ifft2(np.abs(F)*np.exp(1j*R.uniform(0,6.283,F.shape))));q*=sd/q.std();p=np.repeat(q[...,None],3,2).astype(np.float32)
        g=np.tile(p,(img.shape[0]//p.shape[0]+1,img.shape[1]//p.shape[1]+1,1))[:img.shape[0],:img.shape[1]]
        lo=lo+g*.9
    return (img*(1-k)+lo*k).clip(0,255).astype(np.uint8)
def green(img,box,t=7,d=9,bi=None):
    x0,y0,x1,y1=box;f=img.astype(int);g=(f[...,1]-np.maximum(f[...,0],f[...,2])>t).astype(np.uint8)*255
    z=np.zeros_like(g);z[y0:y1,x0:x1]=g[y0:y1,x0:x1]
    if bi is not None:z&=((bi>200)*255).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(z,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)))
    o=np.zeros_like(z)
    for i in range(1,n):
        if st[i,4]>25:o[l==i]=255
    return cv2.dilate(o,cv2.getStructuringElement(2,(d,d)))
if __name__=='__main__':
    far={'4944312':(1450,780,1860,1210),'4944006':(1550,790,1960,1220),'4944004':(1550,750,1960,1180)}
    near={'4944312':((310,560,790,1330),(470,790,590,880)),'4944006':((445,770,905,1500),(590,980,720,1050)),'4944004':((440,710,905,1440),(590,920,720,990))}
    for i in near:
        a=cv2.imread(f'o/{i}.jpg');bi=cv2.imread(f't/bi{i}.png',0)
        nb,src=near[i]
        no=np.zeros(bi.shape,np.uint8)
        if i=='4944312':no[540:1340,:1200]=cv2.imread('t/metal.png',0)
        else:
            q=cv2.imread('t/metal2.png',0)
            if i=='4944004':q=cv2.warpAffine(q,np.float32([[1,0,-6],[0,1,0]]),q.shape[::-1])
            o=0 if i=='4944006' else -47
            no[740+o:1540+o,100:1300]=q
        no|=cv2.dilate(((bi<200)*255).astype(np.uint8),np.ones((5,5),np.uint8))
        f=cv2.GaussianBlur(a,(0,0),2).astype(int);no[((f[...,2]-f[...,0]>22)&(f[...,2]>70))]=255
        b=clean(a,green(a,nb,t=6,d=13,bi=bi),9,src,no)
        fx=far[i];b=clean(b,green(b,fx,t=4,d=15,bi=bi),9,None,no)
        if i!='4944312':
            # stencil on the wooden platform
            x0,y0,x1,y1=(1930,1310,2360,1530) if i=='4944004' else (1930,1360,2380,1590)
            g=cv2.cvtColor(b,6).astype(np.float32);lo=cv2.GaussianBlur(cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((41,41))),(0,0),12)
            m=np.zeros(g.shape,np.uint8);m[y0:y1,x0:x1]=(((lo-g)>14)&(cv2.blur(g,(45,45))>140))[y0:y1,x0:x1]*255
            m=cv2.dilate(m,np.ones((9,9),np.uint8));b=clean(b,m,7)
        cv2.imwrite(f't/clean{i}.png',b)
    cv2.imwrite('v.jpg',np.vstack([np.hstack([cv2.imread(f't/clean{i}.png')[y:y+800,x:x+900] for x,y in ((100,680 if i=='4944004' else 740 if i=='4944006' else 540),(1500,740))]) for i in ('4944004','4944006','4944312')]))
