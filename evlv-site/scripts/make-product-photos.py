import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
SRC='public/images/certified/evlv-glp3r.png'
BOLD='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
SEMI='/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
GREEN=(11,47,44)
ITEMS={
 'evlv-2-10mg':('GLP2-T','10MG'),'evlv-2-15mg':('GLP2-T','15MG'),'evlv-2-20mg':('GLP2-T','20MG'),
 'evlv-2-30mg':('GLP2-T','30MG'),'evlv-2-40mg':('GLP2-T','40MG'),'evlv-2-60mg':('GLP2-T','60MG'),
 'bpc-157-5mg':('BPC-157','5MG'),'bpc-157-10mg':('BPC-157','10MG'),
 'tb-500-5mg':('TB-500','5MG'),'tb-500-10mg':('TB-500','10MG'),
 'tesamorelin-10mg':('TESAMORELIN','10MG'),'tesamorelin-20mg':('TESAMORELIN','20MG'),
 'tesamorelin-ipamorelin-15mg':('TESA / IPA','15MG'),
 'mots-c-10mg':('MOTS-C','10MG'),'glow-70mg':('GLOW','70MG'),'klow-80mg':('KLOW','80MG'),
 'selank-10mg':('SELANK','10MG'),'semax-10mg':('SEMAX','10MG'),
 'cjc-ipa-blend-10mg':('CJC / IPA','10MG'),'cjc-ipa-blend-20mg':('CJC / IPA','20MG'),
 'igf-1-lr3-1mg':('IGF-1 LR3','1MG'),'kpv-10mg':('KPV','10MG'),
 'melanotan-ii-10mg':('MELANOTAN II','10MG'),'pt-141-10mg':('PT-141','10MG'),
 'cjc-1295-no-dac-5mg':('CJC NO DAC','5MG'),'foxo4-dri-10mg':('FOXO4-DRI','10MG'),
 'hgh-frag-176-191-5mg':('HGH 176-191','5MG'),
 'mots-c-40mg':('MOTS-C','40MG'),'5-amino-1mq-50mg':('5-AMINO-1MQ','50MG'),
 'glutathione-1200mg':('GLUTATHIONE','1200MG'),'pinealon-10mg':('PINEALON','10MG'),
 'pinealon-20mg':('PINEALON','20MG'),'snap-8-10mg':('SNAP-8','10MG'),
}
base=np.asarray(Image.open(SRC).convert('RGB')).astype(float)
def erase(a,x0,y0,x1,y1):
    for y in range(y0,y1):
        l=a[y,x0-8:x0-3].mean(0); r=a[y,x1+3:x1+8].mean(0)
        t=np.linspace(0,1,x1-x0)[:,None]
        a[y,x0:x1]=l*(1-t)+r*t
def verase(a,x0,y0,x1,y1):
    top=a[y0-6:y0-2,x0:x1].mean(0); bot=a[y1+2:y1+6,x0:x1].mean(0)
    for i,y in enumerate(range(y0,y1)):
        t=i/(y1-y0-1); a[y,x0:x1]=top*(1-t)+bot*t
def fit(font,text,size,maxw):
    while size>20:
        f=ImageFont.truetype(font,size)
        if f.getbbox(text)[2]-f.getbbox(text)[0]<=maxw: return f
        size-=1
    return ImageFont.truetype(font,size)
def draw_name(img,text,x,ybottom,size,maxw,color):
    f=fit(BOLD,text,size,maxw); d=ImageDraw.Draw(img)
    b=f.getbbox(text)  # baseline-aligned: draw with anchor 'ls'
    d.text((x-b[0],ybottom),text,font=f,fill=color,anchor='ls')
def pill(img,x,y,h,text,size,filled,pad):
    S=4
    f=ImageFont.truetype(SEMI,size*S)
    tb=f.getbbox(text,anchor='lm'); tw=tb[2]-tb[0]
    w=tw//S+2*pad
    layer=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); d=ImageDraw.Draw(layer)
    if filled: d.rounded_rectangle((0,0,w*S-1,h*S-1),radius=h*S//2,fill=GREEN+(255,))
    else: d.rounded_rectangle((0,0,w*S-1,h*S-1),radius=h*S//2,outline=GREEN+(255,),width=3*S)
    d.text((pad*S-tb[0],h*S//2+S),text,font=f,fill=(255,255,255,255) if filled else GREEN+(255,),anchor='lm')
    layer=layer.resize((w,h),Image.LANCZOS); img.paste(layer,(x,y),layer)
def make(name,mg,out):
    a=base.copy()
    erase(a,248,398,545,457); erase(a,244,476,414,549)
    verase(a,680,786,955,908)
    img=Image.fromarray(a.clip(0,255).astype('uint8'))
    draw_name(img,name,254,449,62,285,GREEN)
    pill(img,250,481,62,mg,37,False,33)
    draw_name(img,name,687,836,56,255,(20,20,20))
    pill(img,686,854,47,mg,31,True,22)
    img.save(out,optimize=True)
if __name__=='__main__':
    import os
    outdir=sys.argv[1]
    only=sys.argv[2:] or list(ITEMS)
    for s in only:
        n,m=ITEMS[s]; make(n,m,os.path.join(outdir,f'{s}-v2.png'))
    print('done',len(only))

# ---- strength swap on an existing white/green product photo (same layout) ----
def swap_strength(src,mg,out):
    a=np.asarray(Image.open(src).convert('RGB')).astype(float)
    g=a.mean(2)
    def right(x0,y0,y1,th,w):
        s=g[y0:y1,x0:x0+w]<th; xs=np.where(s.any(0))[0]; return x0+xs.max()
    bx=right(240,459,525,90,225); vx=right(675,850,906,70,200)
    erase(a,244,459,bx+7,526); verase(a,681,849,vx+7,907)
    img=Image.fromarray(a.clip(0,255).astype('uint8'))
    pill(img,248,463,59,mg,35,False,30)
    pill(img,685,854,49,mg,31,True,22)
    img.save(out,optimize=True)

def make_bw(out):
    a=base.copy()
    erase(a,248,398,545,457); erase(a,244,476,414,549)
    verase(a,680,786,955,908); verase(a,680,942,862,1024)
    img=Image.fromarray(a.clip(0,255).astype('uint8'))
    draw_name(img,'BAC WATER',254,449,62,285,GREEN)
    pill(img,250,481,62,'10ML',37,False,33)
    draw_name(img,'BAC WATER',687,836,56,255,(20,20,20))
    pill(img,686,854,47,'10ML',31,True,22)
    d=ImageDraw.Draw(img); d.text((688,970),'Bacteriostatic',font=ImageFont.truetype(SEMI,26),fill=GREEN,anchor='ls')
    pill(img,687,978,40,'STERILE',23,False,16)
    img.save(out,optimize=True)
