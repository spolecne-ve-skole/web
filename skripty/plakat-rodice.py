#!/usr/bin/env python3
"""Celostátní plakát A4 pro rodiče: web/materialy/plakat-pro-rodice.pdf

Potřebuje reportlab, qrcode, pillow, numpy a písmo Georgia (macOS).
Bez čísel a jmen škol, aby ho mohla vyvěsit kterákoli škola.
"""
from io import BytesIO
from pathlib import Path
import numpy as np, qrcode
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'web/materialy/plakat-pro-rodice.pdf'
URL = 'https://spolecneveskole.cz/'
F = '/System/Library/Fonts/Supplemental/'
for n, f in (('G', 'Georgia.ttf'), ('GB', 'Georgia Bold.ttf'), ('A', 'Arial.ttf'), ('AB', 'Arial Bold.ttf')):
    pdfmetrics.registerFont(TTFont(n, F + f))
INK, TEXT, MUTED, RED = map(HexColor, ('#1f2d7a', '#161a2c', '#535a72', '#b8102b'))

# Papír kresby je lehce namodralý, pro tisk ho vyrovnat na bílou.
im = np.asarray(Image.open(ROOT / 'grafika/pribehy/trida.png').convert('RGB')).astype(float)


def krida(pole, radky, x, y, velikost, radkovani):
    """Dopíše na prázdnou tabuli text křídou; stopa se láme o strukturu kresby."""
    vyska, sirka = pole.shape[:2]
    maska = Image.new('L', (sirka * 2, vyska * 2), 0)
    pero = ImageDraw.Draw(maska)
    pismo = ImageFont.truetype(F + 'Bradley Hand Bold.ttf', velikost * 2)
    for i, radek in enumerate(radky):
        pero.text((x * 2, (y + i * radkovani) * 2), radek, font=pismo, fill=255, stroke_width=2, stroke_fill=255)
    maska = maska.rotate(1.2, center=(x * 2, y * 2), resample=Image.BICUBIC).resize((sirka, vyska), Image.LANCZOS)
    zrno = Image.fromarray(np.random.default_rng(354).integers(0, 255, (vyska, sirka), 'uint8')).filter(ImageFilter.GaussianBlur(1))
    zrno = np.asarray(zrno).astype(float)
    zrno = np.clip(.8 + (zrno - zrno.mean()) / zrno.std() * .16, .35, 1)
    kryti = (np.asarray(maska).astype(float) / 255 * zrno * .9)[..., None]
    return pole * (1 - kryti) + np.array([240, 238, 230.]) * kryti


paper = np.median(np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3)]), axis=0)
im = krida(im, ['3 + 4 = 7', '2 \u2212 1 = ?'], 822, 132, 78, 94)
art = Image.fromarray(np.clip(im / (paper - 3) * 255, 0, 255).astype('uint8'))
jpg = BytesIO(); art.save(jpg, 'JPEG', quality=90); jpg.seek(0)

W, H = A4
M = 42
c = canvas.Canvas(str(OUT), pagesize=A4)
c.setTitle('Kdo ve třídě pomůže, když učitelka nemůže být u všech najednou?')
c.setAuthor('Společně ve škole')
c.setSubject('Plakát pro rodiče')
c.setFillColor(HexColor('#ffffff')); c.rect(0, 0, W, H, stroke=0, fill=1)

def text(x, y, s, font, size, color, lead=None, width=None):
    c.setFillColor(color); c.setFont(font, size)
    for line in (simpleSplit(s, font, size, width) if width else s.split('\n')):
        c.drawString(x, y, line); y -= lead or size * 1.2
    return y

y = text(M, H - M - 30, 'Kdo ve třídě pomůže,\nkdyž učitelka nemůže\nbýt u všech najednou?', 'GB', 41, INK, 47)
aw = W - 2 * M; ah = aw * art.height / art.width
top = y + 32
c.drawImage(ImageReader(jpg), M, top - ah, aw, ah)
y = top - ah - 24
y = text(M, y, 'Sněmovna projednává novelu, podle které by od září 2027 peníze školám na asistenty pedagoga určoval vzorec. Některým školám by mohly ubýt desítky hodin pomoci týdně.', 'A', 15.5, TEXT, 20.5, aw)
text(M, y - 8, 'Chceme, aby změnu odložila a neschválila ji\nbez pojistek pro děti a školy.', 'AB', 15.5, TEXT, 20.5)

q = 112
qy = 66
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
qr.add_data(URL); qr.make(fit=True)
m = qr.get_matrix(); s = q / len(m); x0 = W - M - q
c.setFillColor(HexColor('#000000'))
for r, row in enumerate(m):
    for k, on in enumerate(row):
        if on: c.rect(x0 + k * s, qy + q - (r + 1) * s, s + .25, s + .25, stroke=0, fill=1)
c.setStrokeColor(RED); c.setLineWidth(2); c.line(M, qy, M, qy + q)
y = text(M + 16, qy + q - 24, 'Zjistěte, co se chystá,\na podpořte petici.', 'GB', 25, INK, 31)
text(M + 16, qy + 14, 'spolecneveskole.cz', 'AB', 20, TEXT)
text(M, 42, 'Vydala rodičovská iniciativa Společně ve škole, ne škola ani ministerstvo.', 'A', 9.5, MUTED)
text(M, 29, 'Podpis je dobrovolný a na přijetí ani výuku vašeho dítěte nemá vliv.', 'A', 9.5, MUTED)
c.save()
print(OUT, 'QR', URL)
