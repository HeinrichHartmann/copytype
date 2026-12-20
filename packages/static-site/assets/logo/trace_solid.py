import numpy as np, potrace
from PIL import Image
m_all=np.load('solid.npy')
bands={'mark':(214,446),'horizontal':(665,831),'stacked':(1069,1376)}
def path_d(curves):
    d=[]
    for c in curves:
        s=c.start_point; d.append(f"M{s.x:.1f} {s.y:.1f}")
        for seg in c.segments:
            if seg.is_corner: d.append(f"L{seg.c.x:.1f} {seg.c.y:.1f}L{seg.end_point.x:.1f} {seg.end_point.y:.1f}")
            else: d.append(f"C{seg.c1.x:.1f} {seg.c1.y:.1f} {seg.c2.x:.1f} {seg.c2.y:.1f} {seg.end_point.x:.1f} {seg.end_point.y:.1f}")
        d.append("Z")
    return "".join(d)
for name,(y0,y1) in bands.items():
    m=m_all[y0-6:y1+6]
    cols=np.nonzero(m.any(axis=0))[0]; m=m[:,cols.min()-6:cols.max()+6]
    rows=np.nonzero(m.any(axis=1))[0]; m=m[max(rows.min()-6,0):rows.max()+6]
    h,w=m.shape
    path=potrace.Bitmap(~m).trace(turdsize=30,alphamax=1.0,opttolerance=0.4)
    open(f'solid-{name}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="currentColor"><path fill-rule="evenodd" d="{path_d(path)}"/></svg>\n')
    png=np.zeros((h,w,4),np.uint8); png[m]=[43,30,22,255]; Image.fromarray(png).save(f'solid-{name}.png')
    print(name,w,h)
