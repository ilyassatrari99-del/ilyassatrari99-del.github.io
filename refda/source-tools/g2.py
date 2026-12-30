import cv2,numpy as np
from sam import Sam
a=cv2.imread('o/4944312.jpg')[540:1340,0:1200];s=Sam(a)
o=lambda *p:[(x+20,y) for x,y in p]
sl=s(pts=o((200,385),(100,380),(400,385)),neg=o((400,200),(600,500)))
h1=s(pts=o((440,560),(430,620)),neg=o((400,250),(480,630),(300,560)));h2=s(pts=o((520,520),(530,560)),neg=o((400,250),(560,300),(480,630)))
co=s(pts=o((497,385),(515,370)),box=(470,330,552,456))
M=np.zeros(a.shape[:2],np.uint8)
v=a.copy().astype(float)
for m,c in((sl,(0,0,255)),(h1,(0,255,0)),(h2,(0,255,255)),(co,(255,0,0))):v[m>0]=v[m>0]*.4+np.array(c)*.6;M|=(m>0).astype(np.uint8)
cv2.imwrite('t/metal.png',M*255)
# ellipse trial, 2400 coords
E3=((544,943),(445,738),6)
w=cv2.imread('o/4944312.jpg');cv2.ellipse(w,E3,(0,0,255),2)
cv2.imwrite('v.jpg',np.hstack([v.astype(np.uint8)[:,:900],w[540:1340,:900]]))
