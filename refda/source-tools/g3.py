import cv2,numpy as np
from sam import Sam
a=cv2.imread('o/4944006.jpg')[740:1540,100:1300];s=Sam(a)  # crop coords
o=lambda *p:[(x-100,y-740) for x,y in p]
sl=s(pts=o((300,1170),(400,1150),(550,1140)),neg=o((600,900),(750,1100)))
h1=s(pts=o((590,1300),(575,1340)),neg=o((600,900),(720,1250),(520,1200)));h2=s(pts=o((670,1290),(680,1250)),neg=o((600,900),(750,1200),(590,1300)))
co=s(pts=o((648,1140),(640,1110)),box=(515,328,582,480))
M=np.zeros(a.shape[:2],np.uint8);v=a.copy().astype(float)
for m,c in((sl,(0,0,255)),(h1,(0,255,0)),(h2,(0,255,255)),(co,(255,0,0))):v[m>0]=v[m>0]*.4+np.array(c)*.6;M|=(m>0).astype(np.uint8)
cv2.imwrite('t/metal2.png',M*255)
def fit(bi,x0,y0,right,ylim,xmax):
    m=cv2.imread(bi,0)[y0:y0+800,x0:x0+1200]>128;P=[]
    ys=range(*ylim,4)
    for y in ys:
        r=np.where(m[y,:xmax])[0]
        if len(r) and not(sly[0]-12<y<sly[1]+12):P.append((r[0],y))
    P=np.array(P+right*4,np.float32);return cv2.fitEllipse(P),P
sly=(335,440);E3,P3=fit('t/bi4944312.png',0,540,[(650,63),(700,112),(735,200),(755,300),(758,400),(748,480),(715,580),(660,680),(600,745)],(45,765),700)
sly=(355,490);E2,P2=fit('t/bi4944006.png',100,740,[(690,70),(730,130),(762,230),(778,340),(778,440),(765,520),(735,610),(690,690),(640,735)],(50,740),700)
print(E3,E2)
w3=cv2.imread('o/4944312.jpg')[540:1340,:1200].copy();w2=a.copy()
for w,E,P in((w3,E3,P3),(w2,E2,P2)):
    cv2.ellipse(w,E,(0,0,255),2)
    for p in P:cv2.circle(w,tuple(int(q) for q in p),2,(0,255,255),-1)
cv2.imwrite('v.jpg',np.hstack([v.astype(np.uint8)[:,:900],w2[:,:900],w3[:,:900]]))
