from PIL import Image
import glob, os
O='/root/art/out/'; D='/root/bhakri/public/images/'
for f in glob.glob(D+'*.webp'): os.remove(f)
for f in glob.glob(O+'*.png'):
    n=os.path.basename(f)[:-4]; i=Image.open(f)
    if n=='table': i=i.convert('RGB')
    if n.startswith('bread-'): i=i.crop(tuple(int(v) for v in (i.width*.04,i.height*.04,i.width*.96,i.height*.96)))
    i.save(D+n+'.webp',quality=84,method=5)
