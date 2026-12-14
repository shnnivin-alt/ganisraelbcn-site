"""Genera los 14 QR (uno por día y grupo, con la dirección secreta del día).
Uso: python3 make_qr.py ganisraelbcn.com carpeta_salida"""
import sys, os, qrcode, qrcode.image.svg
KEYS = {'jovenes': ['4ebt4w', '83ypjf', 'cw49cj', 'btyuzu', 'sg8wsy', 'vyhqah', 'phyuwa'],
        'mayores': ['7hhmst', 'aqz7gk', 'w7qrcu', '63mepu', 'pxfpmr', 'd8f8sv', 'n47jva']}
dom, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
for g, keys in KEYS.items():
    for d, k in enumerate(keys, 1):
        url = f'https://{dom}/{k}/'
        q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=2, box_size=20)
        q.add_data(url); q.make(fit=True)
        name = f'{g}-dia{d}'
        q.make_image(fill_color='black', back_color='white').save(f'{out}/{name}.png')
        q.make_image(image_factory=qrcode.image.svg.SvgPathImage).save(f'{out}/{name}.svg')
        print(name, url)
