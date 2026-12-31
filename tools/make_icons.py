from PIL import Image, ImageDraw, ImageFilter
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'icons')
os.makedirs(OUT, exist_ok=True)

S = 2048          # supersampled canvas
SS = 2            # final 1024 = S // SS
TOP = (0x47, 0x41, 0xA8)
BOT = (0x2A, 0x25, 0x66)
CREAM = (0xFF, 0xF3, 0xDF)
AMBER = (0xF8, 0xBA, 0x57)

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

# gradient background
bg = Image.new('RGB', (S, S))
px = bg.load()
for y in range(S):
    c = lerp(TOP, BOT, y / (S - 1))
    for x in range(S):
        px[x, y] = c

# tiny soft glow behind moon
glow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse((180, 180, 900, 900), fill=(255, 243, 223, 26))
glow = glow.filter(ImageFilter.GaussianBlur(140))
bg = Image.alpha_composite(bg.convert('RGBA'), glow)

# crescent mask
mask = Image.new('L', (S, S), 0)
md = ImageDraw.Draw(mask)
md.ellipse((440, 440, 940, 940), fill=255)      # outer circle: c=(690,690) r=250
md.ellipse((640, 360, 1070, 790), fill=0)       # bite: c=(855,575) r=215

moon = Image.new('RGBA', (S, S), CREAM + (255,))
layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
layer.paste(moon, (0, 0), mask)
bg = Image.alpha_composite(bg, layer)

def sparkle(draw, cx, cy, R, r, fill):
    pts = []
    for i in range(8):
        ang = math.pi / 4 * i - math.pi / 2
        rad = R if i % 2 == 0 else r
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    draw.polygon(pts, fill=fill)

star_layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
sd = ImageDraw.Draw(star_layer)
sparkle(sd, 1210, 1140, 120, 34, AMBER + (255,))
sparkle(sd, 1120, 560, 56, 16, CREAM + (255,))
sd.ellipse((1370, 980, 1410, 1020), fill=AMBER + (255,))
bg = Image.alpha_composite(bg, star_layer)

final = bg.convert('RGB').resize((1024, 1024), Image.LANCZOS)
final.save(os.path.join(OUT, 'icon-1024.png'))
for sz in (512, 192, 180):
    final.resize((sz, sz), Image.LANCZOS).save(os.path.join(OUT, f'icon-{sz}.png'))
print('icons written to', os.path.abspath(OUT))
