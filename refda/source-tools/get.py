import sys,subprocess,cv2,numpy as np,os
from concurrent.futures import ThreadPoolExecutor as T
def g(i):
    f=f'c/{i}.jpg'
    if not os.path.exists(f):subprocess.run(['curl','-sf','-o',f,f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&w=700'])
    return i,cv2.imread(f) if os.path.exists(f) else None
os.makedirs('c',exist_ok=True)
out=sys.argv[1];ids=[]
for a in sys.argv[2:]:
    if '-' in a:x,y=map(int,a.split('-'));ids+=range(x,y+1)
    else:ids.append(int(a))
r=[(i,m) for i,m in T(12).map(g,ids) if m is not None];print(len(r),len(ids))
c=[]
for i,m in r:
    h=270;m=cv2.resize(m,(int(m.shape[1]*h/m.shape[0]),h));m=m[:,:405];p=np.zeros((h+24,408,3),np.uint8);p[24:,:m.shape[1]]=m;cv2.putText(p,str(i),(4,18),0,.6,(255,255,255),1);c.append(p)
while len(c)%5:c.append(np.zeros_like(c[0]))
cv2.imwrite(out,np.vstack([np.hstack(c[k:k+5]) for k in range(0,len(c),5)]))
