# Traces the alpha channel of the logo PNGs (issue #23) into single-path SVGs.
import sys, numpy as np, potrace
from PIL import Image
S=4
def d_of(curves):
    out=[]
    for c in curves:
        s=c.start_point; out.append(f"M{s.x/S:.2f} {s.y/S:.2f}")
        for g in c.segments:
            if g.is_corner: out.append(f"L{g.c.x/S:.2f} {g.c.y/S:.2f}L{g.end_point.x/S:.2f} {g.end_point.y/S:.2f}")
            else: out.append(f"C{g.c1.x/S:.2f} {g.c1.y/S:.2f} {g.c2.x/S:.2f} {g.c2.y/S:.2f} {g.end_point.x/S:.2f} {g.end_point.y/S:.2f}")
        out.append("Z")
    return "".join(out)
for name in sys.argv[1:]:
    im=Image.open(f"{name}.png").convert("RGBA")
    x0,y0,x1,y1=im.getbbox(); pad=4
    a=im.getchannel("A").crop((x0-pad,y0-pad,x1+pad,y1+pad))
    w,h=a.size
    big=np.asarray(a.resize((w*S,h*S),Image.LANCZOS))>127
    path=potrace.Bitmap(~big).trace(turdsize=8,alphamax=1.0,opttolerance=0.2)
    open(f"{name}.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="currentColor"><path fill-rule="evenodd" d="{d_of(path)}"/></svg>\n')
    print(name,w,h)
