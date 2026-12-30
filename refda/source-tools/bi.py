import cv2,numpy as np,onnxruntime as ort
O=ort.SessionOptions();O.intra_op_num_threads=4;O.enable_cpu_mem_arena=False;O.enable_mem_pattern=False
S=ort.InferenceSession('m/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx',O);N=S.get_inputs()[0].name
def bi(c):
    x=cv2.resize(c,(1024,1024),interpolation=cv2.INTER_AREA)[...,::-1]/255.;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    m=S.run(None,{N:x})[-1].squeeze()
    if m.min()<0 or m.max()>1:m=1/(1+np.exp(-m))
    return cv2.resize(m,c.shape[1::-1],interpolation=3).clip(0,1)
import sys
for i in sys.argv[1:]:
    a=cv2.imread(f'o/{i}.jpg');cv2.imwrite(f't/bi{i}.png',(bi(a)*255).astype(np.uint8))
