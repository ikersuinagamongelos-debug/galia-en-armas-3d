"""Piezas de construcción para los edificios: tejados, muros con vigas, columnas, puertas y ventanas.
Ejes: X = ancho, Y = fondo con la fachada hacia -Y, Z arriba. Origen en el centro del suelo. Todo en metros."""
import math
from mathutils import Vector
from piezas import Pieza, rgb

C = {  # colores sRGB
    'enlucido': rgb('#ddd0b2'), 'piedra': rgb('#a39784'), 'piedra2': rgb('#8a8070'), 'teja': rgb('#a44e2e'), 'teja2': rgb('#7f3a22'),
    'columna': rgb('#ece3cd'), 'madera': rgb('#6a4b2e'), 'viga': rgb('#4a3320'), 'oscuro': rgb('#261b13'), 'paja': rgb('#b39758'),
    'paja2': rgb('#8c7340'), 'barro': rgb('#a28a68'), 'arena': rgb('#c4a878'), 'hierro': rgb('#4b4a48'), 'rojo': rgb('#8f2a1c'),
    'heno': rgb('#c8ad5c'), 'hoja': rgb('#4c6a2c'),
}

class Obra(Pieza):
    def tejado(s, cx, cy, z, largo, ancho, alto, color, color2=None, eje='x', vuelo=.35, filas=6):
        """Tejado a dos aguas con la cumbrera a lo largo de 'eje'. Filas de teja o paja con dos tonos."""
        c2 = color2 or color
        L, W = largo + 2 * vuelo, ancho / 2 + vuelo
        for lado in (-1, 1):
            def f(u, v, lado=lado):
                a = -L / 2 + u * L; b = lado * W * (1 - v); h = z + alto * v - (vuelo * alto / (ancho / 2)) * (1 - v)
                return (cx + a, cy + b, h) if eje == 'x' else (cx + b, cy + a, h)
            s.placa(f, 2, filas, .12, lambda u, v, cara: (c2 if round(v * filas) % 2 else color) if cara == 0 else C['viga'])
        # hastiales (triángulos de pared en los extremos)
        for e in (-1, 1):
            p = [(-ancho / 2, 0), (ancho / 2, 0), (0, alto)]
            vs = []
            for b, h in p:
                co = (cx + e * largo / 2, cy + b, z + h) if eje == 'x' else (cx + b, cy + e * largo / 2, z + h)
                v = s.bm.verts.new(co); vs.append(v)
            s._pinta(vs, C['enlucido'] if color == C['teja'] else C['barro'])
            s.bm.faces.new(vs if e > 0 else list(reversed(vs)))

    def cuatro_aguas(s, cx, cy, z, largo, ancho, alto, color, vuelo=.35):
        L, W = largo / 2 + vuelo, ancho / 2 + vuelo
        base = [s.bm.verts.new((cx + x * L, cy + y * W, z - .1)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        d = max(0, L - W)
        cima = [s.bm.verts.new((cx - d, cy, z + alto)), s.bm.verts.new((cx + d, cy, z + alto))]
        s._pinta(base + cima, color, .1)
        b, c = base, cima
        for q in ((b[0], b[1], c[1], c[0]), (b[2], b[3], c[0], c[1]), (b[1], b[2], c[1]), (b[3], b[0], c[0])):
            s.bm.faces.new(q)
        s.bm.faces.new(list(reversed(b)))

    def cono(s, cx, cy, z, r, alto, color, seg=12):
        """Tejado cónico de paja, con un borde más oscuro."""
        s.cilindro((cx, cy, z - .2), (cx, cy, z + alto), r, .05, color, seg)
        s.cilindro((cx, cy, z - .35), (cx, cy, z - .05), r + .05, r - .1, C['paja2'], seg)

    def muro(s, cx, cy, z, largo, alto, grosor, color, eje='x', vigas=None):
        """Pared; con 'vigas' (color) lleva entramado de madera por fuera: postes, viga alta y una diagonal."""
        tam = (largo, grosor, alto) if eje == 'x' else (grosor, largo, alto)
        s.caja((cx, cy, z + alto / 2), tam, color)
        if not vigas: return
        n = max(2, round(largo / 2.2))
        for i in range(n + 1):
            a = -largo / 2 + i * largo / n
            for lado in (-1, 1):
                p = (cx + a, cy + lado * (grosor / 2 + .04), z + alto / 2) if eje == 'x' else (cx + lado * (grosor / 2 + .04), cy + a, z + alto / 2)
                s.caja(p, (.18, .08, alto) if eje == 'x' else (.08, .18, alto), vigas)
        for lado in (-1, 1):
            p = (cx, cy + lado * (grosor / 2 + .05), z + alto - .1) if eje == 'x' else (cx + lado * (grosor / 2 + .05), cy, z + alto - .1)
            s.caja(p, (largo, .1, .18) if eje == 'x' else (.1, largo, .18), vigas)

    def puerta(s, x, y, z, ancho=1.3, alto=2.2, color=None):
        """Hueco oscuro con marco en la fachada (y es la cara de la pared)."""
        s.caja((x, y - .05, z + alto / 2), (ancho, .12, alto), C['oscuro'])
        s.caja((x, y - .1, z + alto + .08), (ancho + .3, .14, .16), color or C['viga'])

    def ventana(s, x, y, z, ancho=.6, alto=.8):
        s.caja((x, y - .05, z), (ancho, .1, alto), C['oscuro'])

    def columna(s, x, y, z, alto, r=.3):
        s.caja((x, y, z + .12), (r * 2.6, r * 2.6, .24), C['columna'])
        s.cilindro((x, y, z + .24), (x, y, z + alto - .3), r, r * .85, C['columna'], 10)
        s.caja((x, y, z + alto - .15), (r * 2.6, r * 2.6, .3), C['columna'])

    def anillo(s, cx, cy, z, r, alto, n, color, ancho=.5):
        """Corro de postes o piedras alrededor de un centro."""
        for i in range(n):
            a = 2 * math.pi * i / n
            s.caja((cx + math.cos(a) * r, cy + math.sin(a) * r, z + alto / 2), (ancho, ancho * .7, alto), color)
