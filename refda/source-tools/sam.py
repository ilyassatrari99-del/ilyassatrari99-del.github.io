import cv2,numpy as np,onnxruntime as ort
O=ort.SessionOptions();O.intra_op_num_threads=2
_e=_d=None
class Sam:
    def __init__(s,img):
        global _e,_d
        if _e is None:_e=ort.InferenceSession('m/sam_vit_b_01ec64.encoder.onnx',O);_d=ort.InferenceSession('m/sam_vit_b_01ec64.decoder.onnx',O)
        h,w=img.shape[:2];s.h,s.w=h,w;s.k=1024/max(h,w)
        x=cv2.resize(img,(round(w*s.k),round(h*s.k)),interpolation=3)[...,::-1].astype(np.float32)
        i=_e.get_inputs()[0]
        if len(i.shape)==4:
            x=(x-[123.675,116.28,103.53])/[58.395,57.12,57.375];p=np.zeros((1024,1024,3),np.float32);p[:x.shape[0],:x.shape[1]]=x;x=p.transpose(2,0,1)[None]
        s.e=_e.run(None,{i.name:x.astype(np.float32)})[0]
    def __call__(s,pts=[],neg=[],box=None):
        P=[(*p,1) for p in pts]+[(*p,0) for p in neg]
        if box:P+=[(box[0],box[1],2),(box[2],box[3],3)]
        else:P+=[(0,0,-1)]
        P=np.array(P,np.float32);c=P[None,:,:2]*s.k
        r=_d.run(None,{'image_embeddings':s.e,'point_coords':c.astype(np.float32),'point_labels':P[None,:,2],'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32),'orig_im_size':np.array([s.h,s.w],np.float32)})
        m=r[0][0];q=r[1][0];return m[int(q.argmax())]
