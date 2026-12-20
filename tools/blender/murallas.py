"""Piezas modulares de muralla. Cada pieza es una sola malla; lo que se mueve (rastrillo, hojas) va aparte.
Medidas que encajan (metros): tramo de 6 de largo y 3,8 de grueso; torre de 7 × 7; puerta de 10 de largo.
El tramo se pega a la cara de la torre o de la puerta. Lado de fuera hacia -Y."""
import math
from kit import Kit

H, G, L = 7.0, 3.8, 6.0        # altura del adarve, grosor y largo del tramo
T, HT = 7.0, 10.0              # lado y altura de la torre
LP, DP, HP = 10.0, 5.0, 10.0   # puerta: largo, fondo y altura
AP, AR = 5.0, 3.2              # ancho del paso y altura donde arranca el arco
MEDIDAS = {'tramo': (L, G, H), 'torre': (T, T, HT), 'puerta': (LP, DP, HP), 'paso': (AP, AR + AP / 2)}

def zocalo(k, cx, ancho, fondo, cy=0.0):
    """Base en talud: dos escalones que bajan bajo el suelo, para que no flote en las cuestas."""
    k.caja((cx, cy, -.3), (ancho + .7, fondo + .7, 1.6), 'sillar', .12)
    k.caja((cx, cy, .9), (ancho + .3, fondo + .3, .5), 'piedra_lisa', .06)

def almenas(k, x0, x1, y, grosor, z, n, ancho=1.2, alto=1.5, eje='x'):
    """Antepecho con n merlones repartidos para que el patrón siga en la pieza de al lado."""
    largo = x1 - x0; paso = largo / n
    def caja(cx, cy, cz, tx, ty, tz, mat, b):
        if eje == 'x': k.caja((cx, cy, cz), (tx, ty, tz), mat, b)
        else: k.caja((cy, cx, cz), (ty, tx, tz), mat, b)
    caja((x0 + x1) / 2, y, z + .5, largo, grosor, 1.0, 'sillar', 0)
    caja((x0 + x1) / 2, y, z + 1.05, largo, grosor + .14, .12, 'piedra_lisa', .03)
    for i in range(n):
        cx = x0 + paso * (i + .5)
        caja(cx, y, z + 1.1 + alto / 2, ancho, grosor, alto, 'sillar', .03)
        caja(cx, y, z + 1.1 + alto + .07, ancho + .1, grosor + .1, .14, 'piedra_lisa', .03)

def saetera(k, x, y, z, alto=1.4, cara=-1, eje='x'):
    """Ventana estrecha: hueco oscuro con dintel y alféizar de piedra clara."""
    def caja(cx, cz, tx, ty, tz, mat, salida):
        p = (cx, y + cara * salida, cz) if eje == 'x' else (y + cara * salida, cx, cz)
        k.caja(p, (tx, ty, tz) if eje == 'x' else (ty, tx, tz), mat, .02)
    caja(x, z, .28, .06, alto, 'hierro', .0)
    caja(x, z + alto / 2 + .12, .8, .2, .24, 'piedra_lisa', .06)
    caja(x, z - alto / 2 - .08, .7, .24, .16, 'piedra_lisa', .07)

def roma_tramo(col, x=0):
    k = Kit('roma_tramo')
    zocalo(k, 0, L, G)
    k.caja((0, 0, 1.15 + (H - .3 - 1.15) / 2), (L, G, H - .3 - 1.15), 'sillar')
    k.caja((0, 0, H - .15), (L, G + .3, .3), 'piedra_lisa', .05)   # cornisa
    k.caja((0, 0, H + .05), (L, G - .2, .1), 'enlosado')            # suelo del adarve
    almenas(k, -L / 2, L / 2, -G / 2 + .3, .6, H, 3)               # parapeto de fuera con merlones
    k.caja((0, G / 2 - .2, H + .5), (L, .4, 1.0), 'sillar')         # pretil de dentro
    k.caja((0, G / 2 - .2, H + 1.05), (L, .5, .1), 'piedra_lisa', .03)
    for cx in (-1.5, 1.5): k.caja((cx, -G / 2 - .02, 2.2), (.25, .1, .25), 'hierro')  # mechinales
    return k.objeto(col, x)

def roma_torre(col, x=0, tejado=False):
    k = Kit('roma_torre_tejado' if tejado else 'roma_torre')
    zocalo(k, 0, T, T)
    k.caja((0, 0, 1.15 + (HT - .3 - 1.15) / 2), (T, T, HT - .3 - 1.15), 'sillar')
    for z in (H - .15, HT - .15): k.caja((0, 0, z), (T + .3, T + .3, .3), 'piedra_lisa', .05)
    k.caja((0, 0, HT + .05), (T - .2, T - .2, .1), 'enlosado')
    for cara, eje in ((-1, 'x'), (1, 'x'), (-1, 'y'), (1, 'y')):
        for z in (3.6, 8.3):
            for dx in ((-1.8, 1.8) if z < 5 else (0,)):
                saetera(k, dx, cara * (T / 2 + .03), z, 1.6, cara, eje)
    if tejado:  # cámara cerrada con ventanas y tejado a cuatro aguas
        k.caja((0, 0, HT + 1.4), (T - .4, T - .4, 2.6), 'sillar')
        for cara, eje in ((-1, 'x'), (1, 'x'), (-1, 'y'), (1, 'y')):
            for dx in (-1.6, 0, 1.6): saetera(k, dx, cara * (T / 2 - .17), HT + 1.5, 1.1, cara, eje)
        k.caja((0, 0, HT + 2.8), (T, T, .3), 'piedra_lisa', .05)
        k.piramide((0, 0, HT + 2.9), T, T, 2.6, 'teja', .5)
    else:
        for cara in (-1, 1):
            almenas(k, -T / 2, T / 2, cara * (T / 2 - .3), .6, HT, 3, 1.1)
            almenas(k, -T / 2 + .6, T / 2 - .6, cara * (T / 2 - .3), .6, HT, 2, 1.1, eje='y')
    return k.objeto(col, x)

def arco(r, cz, n=16, x0=0.0):
    """Puntos de medio punto de izquierda a derecha."""
    return [(x0 - r * math.cos(math.pi * i / n), cz + r * math.sin(math.pi * i / n)) for i in range(n + 1)]

def roma_puerta(col, x=0):
    k = Kit('roma_puerta'); r = AP / 2
    for cx in (-(LP + AP) / 4, (LP + AP) / 4): zocalo(k, cx, (LP - AP) / 2, DP)
    perfil = [(-LP / 2, 1.15), (-r, 1.15), (-r, AR)] + arco(r, AR)[1:-1] + [(r, AR), (r, 1.15), (LP / 2, 1.15), (LP / 2, HP - .3), (-LP / 2, HP - .3)]
    k.prisma(perfil, -DP / 2, DP / 2, 'sillar')
    for cx in (-r - .05, r + .05): k.caja((cx, 0, .6), (.1, DP, 1.1), 'sillar')  # jambas hasta el suelo
    k.caja((0, 0, .02), (AP, DP, .04), 'enlosado')
    # dovelas: anillo de piedra clara en las dos caras, con clave mayor
    n = 11
    for cara in (-1, 1):
        y0, y1 = cara * DP / 2, cara * (DP / 2 + .14)
        for i in range(n):
            a0, a1 = math.pi * i / n, math.pi * (i + 1) / n
            ext = 1.05 if i == n // 2 else .8
            p = lambda a, rr: (-rr * math.cos(a), AR + rr * math.sin(a))
            k.cuña(p(a0, r), p(a1, r), p(a1, r + ext), p(a0, r + ext), min(y0, y1), max(y0, y1), 'piedra_lisa')
        for cx in (-r - .45, r + .45): k.caja((cx, cara * (DP / 2 + .07), AR - .2), (.9, .14, .4), 'piedra_lisa', .03)  # impostas
    for cx in (-r + .06, r - .06): k.caja((cx, -DP / 2 + .9, (AR + r) / 2), (.16, .2, AR + r), 'hierro')  # ranuras del rastrillo
    for z in (H - .15, HP - .15): k.caja((0, 0, z), (LP + .3, DP + .3, .3), 'piedra_lisa', .05)  # da la vuelta al lateral
    k.caja((0, 0, HP + .05), (LP, DP - .2, .1), 'enlosado')
    for cara in (-1, 1):  # galería alta: dos ventanas de arco por cara
        for cx in (-2.2, 2.2):
            yc = cara * (DP / 2 + .02)
            k.caja((cx, yc, H + 1.0), (1.0, .06, 1.4), 'hierro')
            k.prisma([(cx - .5, H + 1.7)] + arco(.5, H + 1.7, 8, cx)[1:-1] + [(cx + .5, H + 1.7)], yc - .02, yc + .02, 'hierro')
            k.prisma([(cx - .62, H + 1.7)] + arco(.62, H + 1.7, 8, cx)[1:] + list(reversed(arco(.5, H + 1.7, 8, cx)))[:-1] + [(cx - .5, H + 1.7)], min(yc, yc + cara * .14), max(yc, yc + cara * .14), 'piedra_lisa')
        almenas(k, -LP / 2, LP / 2, cara * (DP / 2 - .3), .6, HP, 5)
    return k.objeto(col, x)

def roma_rastrillo(col, x=0):
    """Rastrillo de roble con flejes de hierro y puntas abajo. Origen abajo en el centro: sube por Z."""
    k = Kit('roma_rastrillo'); ancho, alto = AP - .1, AR + AP / 2 + .4
    for i in range(12):
        cx = -ancho / 2 + .1 + i * (ancho - .2) / 11
        k.caja((cx, 0, alto / 2 + .25), (.13, .13, alto - .5), 'madera', .015)
        k.cilindro((cx, 0, .3), (cx, 0, -.05), .07, 'hierro', 6)
    for j in range(8):
        z = .55 + j * (alto - .8) / 7
        k.caja((0, .1, z), (ancho, .1, .12), 'madera', .015)
        k.caja((0, .16, z), (ancho, .03, .06), 'hierro')
    return k.objeto(col, x)

def roma_hoja(col, x=0):
    """Hoja de puerta con el gozne en el origen; se abre girando en Z. La otra hoja es esta en espejo."""
    k = Kit('roma_hoja'); r = AP / 2 - .03
    perfil = [(0, 0), (r, 0), (r, AR + r - .03)] + [(r - r * math.cos(a), AR + r * math.sin(a)) for a in [math.pi / 2 * (1 - i / 8) for i in range(1, 8)]] + [(0, AR)]
    k.prisma(perfil, -.1, .1, 'tablas', 'madera')
    for z in (.8, 2.4, 3.9):
        k.caja((r / 2, -.13, z), (r - .1, .05, .16), 'hierro')
        for i in range(6): k.cilindro((.25 + i * (r - .5) / 5, -.15, z), (.25 + i * (r - .5) / 5, -.2, z), .05, 'hierro', 6)
    k.cilindro((.05, -.02, 0), (.05, -.02, AR + .6), .09, 'hierro', 8)
    return k.objeto(col, x)
