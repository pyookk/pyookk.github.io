"""Gabungkan style.css, sounds.js, dan game.js ke satu file HTML untuk versi Claude (artifact).
Pakai: python3 tools/build_claude.py keluaran.html"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
read = lambda n: (root / n).read_text(encoding='utf-8')
h = read('index.html')
h = re.sub(r'<script src="vendor/[^"]+" async></script>\n', '', h)
h = re.sub(r'<meta (property="og:|name="twitter:|name="apple-|name="mobile-)[^>]*>\n', '', h)
h = re.sub(r'<link rel="(icon|apple-touch-icon|manifest)"[^>]*>\n', '', h)
h = re.sub(r'<link rel="stylesheet" href="style\.css[^"]*">', lambda m: '<style>\n' + read('style.css') + '</style>', h)
h = re.sub(r'<script src="(sounds|game)\.js[^"]*"></script>', lambda m: '<script>\n' + read(m[1] + '.js') + '</script>', h)
h = h.replace('<title>Pyookk</title>', '<title>Pyookk</title>\n<meta name="claude:search" content="Game masak bareng bertema toko kue dengan koki hewan lucu. Pemain mengambil adonan, mencetak, memanggang, mengoles krim, menabur hiasan, lalu mengantar pesanan sebelum waktunya habis. Bisa main sendiri atau 2 sampai 4 pemain. Co-op cooking game.">', 1)
pathlib.Path(sys.argv[1]).write_text(h, encoding='utf-8')
