"""Piezas modulares de muralla gala: muro de piedra seca con cabezas de vigas (como el murus gallicus),
talud de tierra por dentro y empalizada de estacas arriba. Torre y puerta de madera sobre base de piedra.
Mismo encaje que las romanas: tramo de 6 m, torre de 7 × 7, puerta de 10. Lado de fuera hacia -Y."""
from kit import Kit
from murallas import L, T, LP

H, G = 5.0, 3.8          # altura del muro de piedra y grosor
TALUD = 4.5              # fondo del talud de tierra por dentro
DP, AP, AL = 5.0, 4.4, 3.8   # puerta: fondo, ancho y alto del paso
VIGAS_Z = (1.0, 2.2, 3.4, 4.4)

def muro(k, cx, ancho, fondo, cy=0.0, filas=VIGAS_Z, caras=(-1,)):
    """Bloque de piedra seca hundido en el suelo, con cabezas de vigas cada 1,5 m (el patrón sigue en la pieza de al lado)."""
    k.caja((cx, cy, (H - .2 - .6) / 2), (ancho, fondo, H - .2 + .6), 'mortero')
    n = round(ancho / 1.5)
    for cara in caras:
        for j, z in enumerate(filas):
            for i in range(n):
                u = -ancho / 2 + 1.5 * (i + .5) + (.4 if j % 2 else -.1)
                if abs(cara) == 1: p0, p1 = (cx + u, cy + cara * fondo / 2 * .98, z), (cx + u, cy + cara * (fondo / 2 + .07), z)
                else: p0, p1 = (cx + cara / 4 * ancho * .98, cy + u, z), (cx + cara / 4 * (ancho + .14), cy + u, z)
                k.cilindro(p0, p1, .13, 'tronco', 7)

def estacas(k, x0, x1, y, z, alto=2.2, eje='x'):
    """Empalizada de troncos de punta, con dos travesaños por dentro."""
    largo = x1 - x0; n = round(largo / .3)
    pos = (lambda u, v, w: (u, v, w)) if eje == 'x' else (lambda u, v, w: (v, u, w))
    for i in range(n):
        u = x0 + largo * (i + .5) / n; a = alto + ((i * 37) % 5) * .07
        k.cilindro(pos(u, y, z - .3), pos(u, y, z + a), .14, 'tronco', 7)
        k.cilindro(pos(u, y, z + a), pos(u, y, z + a + .4), .14, 'tronco', 7, 0)
    for zz in (z + .6, z + 1.6): k.cilindro(pos(x0, y + .22, zz), pos(x1, y + .22, zz), .08, 'madera', 6)

def talud(k, ancho, y0):
    """Rampa de tierra por dentro del muro, del adarve al suelo."""
    k.prisma([(y0, -.4), (y0 + TALUD, -.4), (y0 + TALUD, 0), (y0, H - .2)], -ancho / 2, ancho / 2, 'barro', eje='x')

def galia_tramo(col, x=0):
    k = Kit('galia_tramo')
    muro(k, 0, L, G)
    talud(k, L, G / 2)
    k.caja((0, 0, H - .1), (L, G, .2), 'barro')
    k.caja((0, .3, H + .04), (L, G - 1.2, .08), 'tablas')     # pasarela
    estacas(k, -L / 2, L / 2, -G / 2 + .35, H)
    return k.objeto(col, x)

def galia_torre(col, x=0):
    """Base de piedra a la altura del muro y encima una plataforma de madera con parapeto y tejado de paja."""
    k = Kit('galia_torre'); m, top = T / 2 - .4, H + .1
    muro(k, 0, T, T, caras=(-1, 1, -2, 2), filas=VIGAS_Z[:3])
    k.caja((0, 0, top), (T, T, .2), 'tablas')
    esquinas = [(a * m, b * m) for a in (-1, 1) for b in (-1, 1)]
    medios = [(0, -m), (0, m), (-m, 0), (m, 0)]
    for px, py in esquinas: k.cilindro((px, py, top), (px, py, top + 3.6), .22, 'tronco', 8)
    for px, py in medios: k.cilindro((px, py, top), (px, py, top + 3.6), .16, 'tronco', 8)
    for cara in (-1, 1):  # parapeto de tablas con riostras en cruz por fuera
        k.caja((0, cara * m, top + .75), (2 * m, .12, 1.3), 'tablas')
        k.caja((cara * m, 0, top + .75), (.12, 2 * m, 1.3), 'tablas')
        for s in (-1, 1):
            k.cilindro((s * m, cara * (m + .1), top + .15), (0, cara * (m + .1), top + 1.35), .06, 'madera', 5)
            k.cilindro((cara * (m + .1), s * m, top + .15), (cara * (m + .1), 0, top + 1.35), .06, 'madera', 5)
        k.cilindro((-m - .2, cara * m, top + 3.5), (m + .2, cara * m, top + 3.5), .15, 'tronco', 7)   # vigas del alero
        k.cilindro((cara * m, -m - .2, top + 3.5), (cara * m, m + .2, top + 3.5), .15, 'tronco', 7)
    k.piramide((0, 0, top + 3.6), 2 * m, 2 * m, 3.0, 'paja', .9)
    k.cilindro((0, 0, top + 6.3), (0, 0, top + 7.0), .1, 'madera', 6)   # remate
    return k.objeto(col, x)

def galia_puerta(col, x=0):
    """Paso con marco de vigas, techo de troncos y una galería de madera encima con tejado a dos aguas."""
    k = Kit('galia_puerta'); fl = (LP - AP) / 2
    for s in (-1, 1): muro(k, s * (AP + fl) / 2, fl, DP)
    k.caja((0, 0, .02), (AP, DP, .04), 'barro')
    for cara in (-1, 1):
        yc = cara * (DP / 2 - .2)   # un poco fuera de la piedra: sin caras pegadas
        for s in (-1, 1): k.caja((s * (AP / 2 + .2), yc, AL / 2), (.45, .45, AL), 'madera', .03)   # postes
        k.caja((0, yc, AL + .25), (AP + 1.4, .5, .5), 'madera', .03)                             # dintel
    for i in range(10): k.cilindro((-AP / 2 - .3, -DP / 2 + .25 + i * (DP - .5) / 9, AL + .75), (AP / 2 + .3, -DP / 2 + .25 + i * (DP - .5) / 9, AL + .75), .25, 'tronco', 8)
    k.caja((0, 0, H - .1), (LP, DP, .2), 'barro')
    k.caja((0, 0, H + .04), (LP - .4, DP - .4, .08), 'tablas')
    # galería: parapeto en las dos caras, postes y tejado de paja
    m, top = DP / 2 - .2, H + .1
    for cara in (-1, 1):
        k.caja((0, cara * m, top + .7), (LP, .12, 1.2), 'tablas')
        k.caja((cara * (LP / 2 - .1), 0, top + .7), (.12, 2 * m, 1.2), 'tablas')
        for px in (-LP / 2 + .2, -AP / 2, 0, AP / 2, LP / 2 - .2): k.cilindro((px, cara * m, top), (px, cara * m, top + 3.2), .18, 'tronco', 8)
        k.cilindro((-LP / 2 - .3, cara * m, top + 3.1), (LP / 2 + .3, cara * m, top + 3.1), .16, 'tronco', 7)
    k.prisma([(-m - .9, top + 3.1), (m + .9, top + 3.1), (0, top + 5.4)], -LP / 2 - .4, LP / 2 + .4, 'tablas', 'paja', eje='x')
    return k.objeto(col, x)

def galia_hoja(col, x=0):
    """Hoja de tablones con travesaños y riostra en Z por dentro y bisagras de hierro por fuera. Gozne en el origen."""
    k = Kit('galia_hoja'); r = AP / 2 - .03; alto = AL - .05
    k.caja((r / 2, 0, alto / 2), (r, .14, alto), 'tablas')
    for z in (.5, alto - .5): k.caja((r / 2, .12, z), (r - .1, .1, .22), 'madera', .02)
    k.cilindro((.15, .12, .6), (r - .15, .12, alto - .6), .08, 'madera', 6)
    for z in (.7, alto - .7):
        k.caja((r * .3, -.09, z), (r * .6, .04, .12), 'hierro')
        k.cilindro((.02, -.02, z - .15), (.02, -.02, z + .15), .07, 'hierro', 8)
    k.caja((r - .25, -.1, alto / 2), (.08, .06, .5), 'hierro')   # tirador
    return k.objeto(col, x)
