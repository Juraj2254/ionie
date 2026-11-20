"""Rounds the corners of each screenshot (transparent outside an iPhone 18 Pro screen radius)
so nothing pokes out of the frames-cli bezel. Usage: python round-corners.py raw/*.png"""
import sys
from PIL import Image, ImageDraw

for path in sys.argv[1:]:
    im = Image.open(path).convert('RGBA')
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width - 1, im.height - 1), radius=round(im.width * 0.155), fill=255)
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    out.save(path)
