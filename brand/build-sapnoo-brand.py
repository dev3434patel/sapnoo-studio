import math, os, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
OUT="/home/claude/brand/out"; F="/home/claude/brand/fonts"
INK="#1E1A2B"; BODY="#8FA6C9"; BODY_D="#7A90B6"; BODY_L="#AFC1DD"; EAR="#F4A6B8"; SCARF="#D94B3A"; SCARF_D="#B23628"
CREAM="#FFF6E5"; STAR="#FFE9A8"; GLOW="#FFD15C"; MANGO="#FFB347"; NIGHT="#1D2147"; DUSK1="#7C6BC4"; DUSK2="#FFB38A"
MARI="#F2B33D"; TEAL="#1FA39A"; RED="#E4513A"; GREEN="#2F8F5B"

def font(name):
    return TTFont(f"{F}/{name}")
B800=font("fontsource-baloo-2-5.3.1/files/baloo-2-latin-800-normal.woff2")
B700=font("fontsource-baloo-2-5.3.1/files/baloo-2-latin-700-normal.woff2")

def text_path(fnt, text, size, x, y, track=0.0):
    """Return (d, width, glyph boxes) for text with baseline at y, starting at x."""
    gs=fnt.getGlyphSet(); cmap=fnt.getBestCmap(); upm=fnt["head"].unitsPerEm; s=size/upm
    hmtx=fnt["hmtx"]; d=[]; cx=x; boxes=[]
    for ch in text:
        g=cmap.get(ord(ch))
        if g is None: cx+=size*0.3; continue
        pen=SVGPathPen(gs); tp=TransformPen(pen,(s,0,0,-s,cx,y)); gs[g].draw(tp)
        adv=hmtx[g][0]*s; boxes.append((ch,cx,adv)); d.append(pen.getCommands()); cx+=adv+track*size
    return " ".join(d), cx-x-track*size, boxes

def bez(p0,p1,p2,p3,t):
    u=1-t; return (u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0], u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1])
def bezd(p0,p1,p2,p3,t):
    u=1-t; return (3*u*u*(p1[0]-p0[0])+6*u*t*(p2[0]-p1[0])+3*t*t*(p3[0]-p2[0]), 3*u*u*(p1[1]-p0[1])+6*u*t*(p2[1]-p1[1])+3*t*t*(p3[1]-p2[1]))
def fmt(v): return f"{v:.1f}"

def sapnoo_bust(sw=14):
    """Sapnoo head + scarf in a 1000x1000 box; returns SVG group markup."""
    o=[]
    # ears (behind)
    for sx in (-1,1):
        cx=500+sx*278; rot=sx*12
        o.append(f'<g transform="rotate({rot} {cx} 470)"><ellipse cx="{cx}" cy="470" rx="188" ry="212" fill="{BODY}" stroke="{INK}" stroke-width="{sw}"/>'
                 f'<ellipse cx="{cx+sx*22}" cy="482" rx="122" ry="150" fill="{EAR}"/></g>')
    # scarf tails (behind head bottom)
    o.append(f'<path d="M394 770 C360 820 348 866 360 914 L300 902 C292 850 310 806 350 768 Z" fill="{SCARF}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"/>')
    o.append(f'<path d="M360 766 C300 790 256 826 236 876 L188 846 C214 792 270 760 336 748 Z" fill="{SCARF_D}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"/>')
    # head with shading
    o.append(f'<clipPath id="hc"><ellipse cx="500" cy="472" rx="270" ry="248"/></clipPath>')
    o.append(f'<ellipse cx="500" cy="472" rx="270" ry="248" fill="{BODY}"/>')
    o.append(f'<g clip-path="url(#hc)"><ellipse cx="500" cy="700" rx="330" ry="150" fill="{BODY_D}"/><ellipse cx="410" cy="330" rx="130" ry="70" fill="{BODY_L}" opacity="0.7"/></g>')
    o.append(f'<ellipse cx="500" cy="472" rx="270" ry="248" fill="none" stroke="{INK}" stroke-width="{sw}"/>')
    # tuft
    o.append(f'<path d="M486 230 C470 196 452 186 432 188 M500 226 C500 190 508 170 522 160 M514 232 C532 204 552 196 572 200" fill="none" stroke="{INK}" stroke-width="{sw*0.75}" stroke-linecap="round"/>')
    # scarf band
    o.append(f'<path d="M318 682 C400 742 600 742 682 682 L700 744 C610 812 390 812 300 744 Z" fill="{SCARF}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"/>')
    o.append(f'<path d="M322 724 C410 784 590 784 678 724" fill="none" stroke="{STAR}" stroke-width="{sw*0.7}" stroke-linecap="round" opacity="0.9"/>')
    o.append(f'<path d="M408 748 C400 724 360 714 338 732 C316 752 324 788 350 796 C378 806 410 782 408 748 Z" fill="{SCARF}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"/>')
    # cheeks
    for cx in (338,662): o.append(f'<ellipse cx="{cx}" cy="548" rx="52" ry="30" fill="{EAR}" opacity="0.95"/>')
    # mouth (left of trunk)
    o.append(f'<path d="M402 618 C408 672 458 694 482 664 C462 660 430 646 402 618 Z" fill="{INK}"/>')
    o.append(f'<path d="M426 660 C440 676 462 680 474 670 C458 664 442 658 426 660 Z" fill="#E87C8E"/>')
    # trunk: tapered tube from between eyes, curling up to the right
    P=[(500,468),(492,612),(556,706),(636,618)]
    n=60; L=[];R=[]
    for i in range(n+1):
        t=i/n; c=bez(*P,t); dx,dy=bezd(*P,t); ln=math.hypot(dx,dy); nx,ny=-dy/ln,dx/ln; w=72-28*t
        L.append((c[0]+nx*w,c[1]+ny*w)); R.append((c[0]-nx*w,c[1]-ny*w))
    tip=bez(*P,1); tdx,tdy=bezd(*P,1); tl=math.hypot(tdx,tdy); wt=44
    fill="M"+" L".join(f"{fmt(a)} {fmt(b)}" for a,b in L)
    fill+=f" A{wt} {wt} 0 0 1 {fmt(R[-1][0])} {fmt(R[-1][1])} L"+" L".join(f"{fmt(a)} {fmt(b)}" for a,b in reversed(R))+" Z"
    o.append(f'<path d="{fill}" fill="{BODY}"/>')
    side="M"+" L".join(f"{fmt(a)} {fmt(b)}" for a,b in L[8:])+f" A{wt} {wt} 0 0 1 {fmt(R[-1][0])} {fmt(R[-1][1])} L"+" L".join(f"{fmt(a)} {fmt(b)}" for a,b in reversed(R[8:]))
    o.append(f'<path d="{side}" fill="none" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"/>')
    # wrinkles
    for t in (0.34,0.46,0.58):
        c=bez(*P,t); dx,dy=bezd(*P,t); ln=math.hypot(dx,dy); nx,ny=-dy/ln,dx/ln; w=72-28*t
        a=(c[0]+nx*w*0.72,c[1]+ny*w*0.72); b=(c[0]-nx*w*0.05,c[1]-ny*w*0.05); m=(c[0]+nx*w*0.33+dx/ln*7,c[1]+ny*w*0.33+dy/ln*7)
        o.append(f'<path d="M{fmt(a[0])} {fmt(a[1])} Q{fmt(m[0])} {fmt(m[1])} {fmt(b[0])} {fmt(b[1])}" fill="none" stroke="{INK}" stroke-width="{sw*0.55}" stroke-linecap="round"/>')
    ang=math.degrees(math.atan2(tdy,tdx))
    o.append(f'<ellipse cx="{fmt(tip[0])}" cy="{fmt(tip[1])}" rx="17" ry="24" transform="rotate({fmt(ang)} {fmt(tip[0])} {fmt(tip[1])})" fill="#5B6B8F"/>')
    # eyes
    for cx in (404,596):
        o.append(f'<ellipse cx="{cx}" cy="452" rx="42" ry="54" fill="{INK}"/><circle cx="{cx+15}" cy="433" r="16" fill="#FFFFFF"/><circle cx="{cx-13}" cy="472" r="7" fill="#FFFFFF"/>')
    # brows
    o.append(f'<path d="M368 372 Q404 352 438 366 M562 366 Q596 352 632 372" fill="none" stroke="{INK}" stroke-width="{sw*0.7}" stroke-linecap="round"/>')
    return "\n".join(o)

def sparkle(x,y,r,col=STAR,op=1.0):
    k=r*0.28
    return f'<path d="M{fmt(x)} {fmt(y-r)} Q{fmt(x+k)} {fmt(y-k)} {fmt(x+r)} {fmt(y)} Q{fmt(x+k)} {fmt(y+k)} {fmt(x)} {fmt(y+r)} Q{fmt(x-k)} {fmt(y+k)} {fmt(x-r)} {fmt(y)} Q{fmt(x-k)} {fmt(y-k)} {fmt(x)} {fmt(y-r)} Z" fill="{col}" opacity="{op}"/>'

def wordmark(x, base, size, letter=CREAM, glow=GLOW, ink=INK, shadow=True, bounce=True):
    gs=B800.getGlyphSet(); cmap=B800.getBestCmap(); upm=B800["head"].unitsPerEm; s=size/upm; hm=B800["hmtx"]
    rot=[-5,2,-2,3,-2,4] if bounce else [0]*6; dy=[-0.03,0.0,0.015,-0.015,0.008,-0.012] if bounce else [0]*6
    glyphs=[]; cx=x
    for i,ch in enumerate("Sapnoo"):
        g=cmap[ord(ch)]; pen=SVGPathPen(gs); gs[g].draw(TransformPen(pen,(s,0,0,-s,0,0)))
        adv=hm[g][0]*s; ox=cx; oy=base+dy[i]*size
        tr=f"translate({ox:.1f} {oy:.1f}) rotate({rot[i]} {adv/2:.1f} {-size*0.3:.1f})"
        glyphs.append((ch,pen.getCommands(),tr,adv,ox,oy)); cx+=adv-size*0.012
    sw=size*0.085; ext=size*0.065; o=[]
    if shadow:
        for ch,d,tr,adv,ox,oy in glyphs: o.append(f'<g transform="translate(0 {ext:.1f})"><path d="{d}" transform="{tr}" fill="{ink}" stroke="{ink}" stroke-width="{sw*2:.1f}" stroke-linejoin="round"/></g>')
    for ch,d,tr,adv,ox,oy in glyphs: o.append(f'<path d="{d}" transform="{tr}" fill="{ink}" stroke="{ink}" stroke-width="{sw*2:.1f}" stroke-linejoin="round"/>')
    for ch,d,tr,adv,ox,oy in glyphs:
        if ch=="o": o.append(f'<g transform="{tr}"><ellipse cx="{adv*0.5:.1f}" cy="{-size*0.235:.1f}" rx="{adv*0.2:.1f}" ry="{size*0.145:.1f}" fill="{glow}"/><ellipse cx="{adv*0.44:.1f}" cy="{-size*0.28:.1f}" rx="{adv*0.07:.1f}" ry="{size*0.05:.1f}" fill="#FFF3C4"/></g>')
    for ch,d,tr,adv,ox,oy in glyphs: o.append(f'<path d="{d}" transform="{tr}" fill="{letter}"/>')
    last=glyphs[-1]; o.append(sparkle(last[4]+last[3]+size*0.07, base-size*0.66, size*0.12, STAR))
    return "\n".join(o), cx-x
def svg(w,h,body,defs=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{body}</svg>'

def save(name, content):
    open(f"{OUT}/{name}","w").write(content)

# 1. mascot alone
save("sapnoo_bust.svg", svg(1000,1000,sapnoo_bust()))
# 2. avatar 800x800
rng=random.Random(7)
av=[f'<rect width="800" height="800" fill="{MANGO}"/>', f'<circle cx="400" cy="400" r="360" fill="#FFC062"/>']
for (x,y,r) in [(150,190,22),(640,150,16),(690,300,11),(118,360,12),(660,560,14),(170,600,10)]: av.append(sparkle(x,y,r,CREAM,0.95))
av.append(f'<path d="M598 118 A70 70 0 1 0 668 210 A56 56 0 1 1 598 118 Z" fill="{CREAM}"/>')
av.append(f'<g transform="translate(400 432) scale(0.74) translate(-500 -520)">{sapnoo_bust()}</g>')
save("avatar.svg", svg(800,800,"\n".join(av)))
print("ok")

wm,ww=wordmark(0,300,300)
save("wordmark_dark.svg", svg(int(ww+120),420,f'<g transform="translate(40 0)">{wm}</g>'))
lock=[f'<rect width="1600" height="900" fill="{NIGHT}"/>']
for (x,y,r) in [(120,120,14),(300,80,9),(1460,140,18),(1320,90,8),(1500,330,10),(90,420,8),(1480,700,12),(160,780,10),(760,90,7),(1040,120,10)]: lock.append(sparkle(x,y,r,STAR,0.9))
lock.append(f'<g transform="translate(330 470) scale(0.46) translate(-500 -520)">{sapnoo_bust()}</g>')
wm2,ww2=wordmark(0,0,250)
lock.append(f'<g transform="translate(600 520)">{wm2}</g>')
tg,tw,_=text_path(B700,"Stories from the Sky Train",68,0,0)
lock.append(f'<path d="{tg}" transform="translate({600+ (ww2-tw)/2:.1f} 640)" fill="{STAR}"/>')
save("logo_lockup.svg", svg(1600,900,"\n".join(lock)))

def cloud_bank(y, x0, x1, rmin, rmax, color, seed, step=0.75):
    r=random.Random(seed); parts=[]; x=x0
    while x<x1+rmax:
        rad=r.uniform(rmin,rmax); parts.append(f'<circle cx="{x:.0f}" cy="{y+r.uniform(-rad*0.18,rad*0.18):.0f}" r="{rad:.0f}"/>'); x+=rad*step
    return f'<g fill="{color}">'+"".join(parts)+f'<rect x="{x0-rmax}" y="{y}" width="{x1-x0+2*rmax}" height="2000"/></g>'

def puff(x,y,r,color=CREAM,op=1.0):
    return f'<g fill="{color}" opacity="{op}"><circle cx="{x}" cy="{y}" r="{r}"/><circle cx="{x+r*0.9:.0f}" cy="{y+r*0.25:.0f}" r="{r*0.75:.0f}"/><circle cx="{x-r*0.85:.0f}" cy="{y+r*0.3:.0f}" r="{r*0.65:.0f}"/><rect x="{x-r*1.4:.0f}" y="{y+r*0.2:.0f}" width="{r*3.1:.0f}" height="{r*0.75:.0f}" rx="{r*0.37:.0f}"/></g>'

def carriage(x,y,w,h,body,trim,sw=7):
    o=[f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h*0.22:.0f}" fill="{body}" stroke="{INK}" stroke-width="{sw}"/>',
       f'<rect x="{x-6}" y="{y-14}" width="{w+12}" height="22" rx="11" fill="{trim}" stroke="{INK}" stroke-width="{sw}"/>']
    nwin=max(1,int(w//62)); gap=(w-nwin*40)/(nwin+1)
    for i in range(nwin):
        wx=x+gap+i*(40+gap); o.append(f'<rect x="{wx:.0f}" y="{y+22}" width="40" height="44" rx="12" fill="{STAR}" stroke="{INK}" stroke-width="{sw*0.8:.0f}"/>')
    o.append(f'<rect x="{x+8}" y="{y+h-26}" width="{w-16}" height="10" rx="5" fill="{trim}" opacity="0.9"/>')
    for wx in (x+w*0.22, x+w*0.78): o.append(f'<circle cx="{wx:.0f}" cy="{y+h+8}" r="19" fill="{INK}"/><circle cx="{wx:.0f}" cy="{y+h+8}" r="7" fill="{BODY_L}"/>')
    return "".join(o)

def engine(x,y,sw=7):
    o=[f'<path d="M{x+40} {y+22} L{x+40} {y-10} Q{x+40} {y-26} {x+56} {y-26} L{x+92} {y-26} Q{x+108} {y-26} {x+108} {y-10} L{x+108} {y+22} Z" fill="{RED}" stroke="{INK}" stroke-width="{sw}"/>',
       f'<rect x="{x+52}" y="{y-14}" width="44" height="34" rx="10" fill="{STAR}" stroke="{INK}" stroke-width="{sw*0.8:.0f}"/>',
       f'<rect x="{x}" y="{y+18}" width="200" height="100" rx="30" fill="{TEAL}" stroke="{INK}" stroke-width="{sw}"/>',
       f'<rect x="{x+150}" y="{y-22}" width="30" height="46" rx="8" fill="{MARI}" stroke="{INK}" stroke-width="{sw}"/>',
       f'<rect x="{x+142}" y="{y-34}" width="46" height="18" rx="9" fill="{MARI}" stroke="{INK}" stroke-width="{sw}"/>',
       f'<circle cx="{x+204}" cy="{y+64}" r="20" fill="{STAR}" stroke="{INK}" stroke-width="{sw}"/>',
       f'<rect x="{x+10}" y="{y+82}" width="180" height="10" rx="5" fill="{MARI}"/>']
    for wx in (x+44, x+102, x+160): o.append(f'<circle cx="{wx}" cy="{y+126}" r="20" fill="{INK}"/><circle cx="{wx}" cy="{y+126}" r="7" fill="{BODY_L}"/>')
    return "".join(o)

# ---- banner 2560x1440 ----
W,H=2560,1440; SAFE=(507,508,1546,423)
b=[f'<rect width="{W}" height="{H}" fill="url(#sky)"/>']
rng=random.Random(11)
for i in range(90):
    x=rng.uniform(20,W-20); y=rng.uniform(20,1080)
    if 540<x<2020 and 500<y<940: continue
    if rng.random()<0.25: b.append(sparkle(x,y,rng.uniform(8,20),STAR,rng.uniform(0.6,1)))
    else: b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(2,4.5):.1f}" fill="{STAR}" opacity="{rng.uniform(0.35,0.85):.2f}"/>')
# moon (right, inside the desktop band)
b.append('<circle cx="2300" cy="660" r="260" fill="url(#moonglow)"/>')
b.append(f'<path d="M2262 548 A124 124 0 1 0 2392 742 A100 100 0 1 1 2262 548 Z" fill="{CREAM}"/>')
b.append(puff(2190,820,46,"#B9AEE8",0.95)); b.append(puff(2420,560,30,"#B9AEE8",0.8))
# dotted sky-rail across the band
b.append(f'<path d="M470 914 C900 952 1240 900 1600 926 S2200 902 2600 918" fill="none" stroke="{STAR}" stroke-width="5" stroke-dasharray="2 22" stroke-linecap="round" opacity="0.55"/>')
# cloud floor (TV view), tops peek into the desktop band
b.append(cloud_bank(1035, -60, W+60, 70, 130, "#6F5FB8", 3))
b.append(cloud_bank(1160, -60, W+60, 80, 150, "#A79BE3", 5))
b.append(cloud_bank(1310, -60, W+60, 90, 160, CREAM, 9, 0.7))
# Sky Train on the left of the band (desktop + TV)
b.append(puff(372,708,24,CREAM,0.9)); b.append(puff(318,668,16,CREAM,0.7))
b.append(carriage(-322,792,170,104,GREEN,MARI)); b.append(carriage(-128,792,170,104,MARI,RED)); b.append(carriage(66,792,170,104,RED,MARI))
b.append(engine(258,778))
# hero: Sapnoo + wordmark + tagline inside the 1546x423 safe area
b.append(f'<g transform="translate(820 704) scale(0.53) translate(-500 -520)">{sapnoo_bust()}</g>')
wmb,wwb=wordmark(0,0,240)
b.append(f'<g transform="translate(1090 742)">{wmb}</g>')
tg,tw,_=text_path(B700,"Stories from the Sky Train",62,0,0)
b.append(f'<path d="{tg}" transform="translate({1090+(wwb-tw)/2:.1f} 862)" fill="{STAR}"/>')
defs=f'<radialGradient id="moonglow"><stop offset="0" stop-color="{STAR}" stop-opacity="0.22"/><stop offset="1" stop-color="{STAR}" stop-opacity="0"/></radialGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141838"/><stop offset="0.4" stop-color="{NIGHT}"/><stop offset="0.66" stop-color="#3A3380"/><stop offset="0.84" stop-color="{DUSK1}"/><stop offset="1" stop-color="{DUSK2}"/></linearGradient>'
save("banner.svg", svg(W,H,"\n".join(b),defs))
guide=f'<rect x="{SAFE[0]}" y="{SAFE[1]}" width="{SAFE[2]}" height="{SAFE[3]}" fill="none" stroke="#FF4FD8" stroke-width="4" stroke-dasharray="18 12"/><rect x="0" y="{SAFE[1]}" width="{W}" height="{SAFE[3]}" fill="none" stroke="#4FD8FF" stroke-width="4" stroke-dasharray="6 10"/>'
save("banner_guides.svg", svg(W,H,"\n".join(b)+guide,defs))
