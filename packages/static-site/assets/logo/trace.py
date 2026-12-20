import sys
from PIL import Image, ImageFilter; import numpy as np, potrace
src=Image.open('src.png').convert('L')
L=np.asarray(src).astype(float)
B=np.asarray(src.filter(ImageFilter.GaussianBlur(4))).astype(float)
lines=((L-B)>4)&(L>40)
bands={'mark':(214,446),'horizontal':(665,831),'stacked':(1069,1376)}
def close(m,grow):
    im=Image.fromarray((m*255).astype(np.uint8))
    im=im.filter(ImageFilter.MaxFilter(grow)).filter(ImageFilter.MinFilter(3))
    return np.asarray(im)>127
def path_d(curves):
    d=[]
    for c in curves:
        s=c.start_point; d.append(f"M{s.x:.1f} {s.y:.1f}")
        for seg in c.segments:
            if seg.is_corner:
                d.append(f"L{seg.c.x:.1f} {seg.c.y:.1f}L{seg.end_point.x:.1f} {seg.end_point.y:.1f}")
            else:
                d.append(f"C{seg.c1.x:.1f} {seg.c1.y:.1f} {seg.c2.x:.1f} {seg.c2.y:.1f} {seg.end_point.x:.1f} {seg.end_point.y:.1f}")
        d.append("Z")
    return "".join(d)
for weight,grow in (('regular',5),('bold',9)):
  for name,(y0,y1) in bands.items():
    m=lines[y0-8:y1+8]
    cols=np.nonzero(m.any(axis=0))[0]; x0,x1=cols.min()-8,cols.max()+8
    m=close(m[:,x0:x1],grow)
    h,w=m.shape
    bm=potrace.Bitmap(~m)
    path=bm.trace(turdsize=20,alphamax=1.0,opttolerance=0.4)
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="currentColor"><path fill-rule="evenodd" d="{path_d(path)}"/></svg>\n'
    open(f'copytype-{name}-{weight}.svg','w').write(svg)
    png=np.zeros((h,w,4),np.uint8); png[m]=[43,30,22,255]
    Image.fromarray(png).save(f'copytype-{name}-{weight}.png')
    print(weight,name,w,h,len(svg)//1024,'KB')
