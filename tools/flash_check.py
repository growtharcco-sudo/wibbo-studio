import subprocess,numpy as np,sys
r=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=108:192','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=-1).stdout
a=(np.frombuffer(r,np.uint8).reshape(-1,192,108,3)/255.)**2.2@np.array([.2126,.7152,.0722]); d=a[2:]-a[:-2]; up=(d>.1).mean((1,2)); dn=(d<-.1).mean((1,2)); s=[(1 if u>.25 and u>=v else -1 if v>.25 else 0) for u,v in zip(up,dn)]; R=[]
for i in range(0,len(s)-30):
    k=[x for x in s[i:i+30] if x]; R.append(sum(p!=c for p,c in zip(k,k[1:]))/2)
print('large-area flashes in any second',max(R),'at',R.index(max(R))/30, [(i/30) for i,x in enumerate(R) if x>2.5][:3])
