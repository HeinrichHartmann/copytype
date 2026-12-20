from PIL import Image, ImageFilter; import numpy as np
from scipy import ndimage as nd
src=Image.open('src.png').convert('L')
L=np.asarray(src).astype(float)
B=np.asarray(src.filter(ImageFilter.GaussianBlur(4))).astype(float)
thin=((L-B)>4)&(L>40)
thin=nd.binary_closing(thin,iterations=1)
K=3
fat=nd.binary_dilation(thin,iterations=K)
lab,n=nd.label(~fat)
Ls=nd.gaussian_filter(L,1.5)
idx=np.arange(1,n+1)
med=nd.median(Ls,lab,index=idx)
border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
ink_ids=[i for i,m in zip(idx,med) if i not in border and m>=47.5]
ink=np.isin(lab,ink_ids)
bg=(lab>0)&~ink
grown=ink.copy()
for _ in range(K+2):
    grown=nd.binary_dilation(grown)&~bg
# keep thin lines only where they border the background (outer edge); interior lines are knocked out
outer=thin&nd.binary_dilation(bg,iterations=K+2)
final=(grown&~thin)|(outer&nd.binary_dilation(grown,iterations=2))
final=nd.binary_opening(final,iterations=1)
np.save('solid.npy',final)
Image.fromarray(np.where(final,40,245).astype(np.uint8)).crop((160,200,880,1390)).save('solid-preview.png')
print(n,len(ink_ids))
