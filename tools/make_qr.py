"""Genera los QR de las 14 páginas. Uso: python3 make_qr.py campbcn.com carpeta_salida"""
import sys, os, qrcode, qrcode.image.svg
dom, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
for p in ('', 'b'):
    for d in range(1, 8):
        url = f'https://{dom}/{p}{d}'
        q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=2, box_size=20)
        q.add_data(url); q.make(fit=True)
        name = f"{'mayores' if p else 'jovenes'}-dia{d}"
        q.make_image(fill_color='black', back_color='white').save(f'{out}/{name}.png')
        q.make_image(image_factory=qrcode.image.svg.SvgPathImage).save(f'{out}/{name}.svg')
        print(name, url)
