import numpy as np, cv2
def treemask(path, minarea=14000):
    im=cv2.imread(path); g=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)
    mu=cv2.blur(g,(7,7)); sd=np.sqrt(np.maximum(cv2.blur(g*g,(7,7))-mu*mu,0))
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int)
    dirt=(hsv[...,0]>=8)&(hsv[...,0]<=26)&(hsv[...,1]<170)&(hsv[...,2]>150)
    m=((sd>10)&~dirt).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    keep=np.zeros_like(m)
    for i in range(1,n):
        if st[i,4]>minarea: keep[lab==i]=255
    # malé díry vyplnit, velké (tráva) ne
    inv=255-keep; n2,l2,s2,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n2):
        if s2[i,4]<1500: keep[l2==i]=255
    keep=cv2.erode(keep,np.ones((3,3),np.uint8))
    return cv2.GaussianBlur(keep,(0,0),1.0).astype(np.float32)/255
