"""Armas y escudos de los dos bandos, ya atados a su hueso.
Las que van en mano.R giran con el antebrazo (espadas, hachas). Las de arma.L / arma.R giran con el pecho (lanzas, arcos, escudos)."""
import math
from mathutils import Matrix, Vector
from piezas import Pieza, pegar, marco, ejes, rgb, PLANO, EQUIPO, METAL

HIERRO, BRONCE, MADERA, CUERO = rgb('#8d8f92', METAL), rgb('#a8803f', METAL), rgb('#6e4c2c'), rgb('#4e331f')

def palma(ar, lado):
    return ar.data.bones['arma.' + lado].head_local.copy()

def espada(ar, larga=False, nombre='espada'):
    """Gladio (corta) o espada gala (larga), en la derecha, inclinada hacia delante y abajo."""
    p = Pieza(nombre, 3); p.M = marco(ar, 'mano.R', 'quieto', 8) @ Matrix.Rotation(math.radians(30 if larga else 22), 4, 'Y')
    hoja = .72 if larga else .5; ancho = .022 if larga else .028
    p.cilindro((0, 0, -.06), (0, 0, .055), .016, .016, CUERO, 6)
    p.esfera((0, 0, -.075), (.022, .022, .02), BRONCE if not larga else HIERRO, 6, 4)
    p.caja((0, 0, .062), (.09 if not larga else .07, .03, .016), BRONCE if not larga else HIERRO)
    p.cilindro((0, 0, .07), (0, 0, .07 + hoja), ancho, ancho * (.35 if not larga else .6), rgb('#b9bcbf', METAL), 4)
    return pegar(p.objeto(liso=False), ar, 'mano.R', 'quieto', 8)

def hacha(ar, giro=15):
    p = Pieza('hacha', 4); p.M = marco(ar, 'mano.R', 'quieto', 8) @ Matrix.Rotation(math.radians(giro), 4, 'Y')
    p.cilindro((0, 0, -.12), (0, 0, .62), .018, .016, MADERA, 6)
    p.caja((0, -.07, .56), (.025, .13, .11), HIERRO)
    p.caja((0, -.14, .56), (.012, .03, .19), rgb('#b9bcbf', METAL))
    return pegar(p.objeto(liso=False), ar, 'mano.R', 'quieto', 8)

def lanza(ar, largo=2.3, nombre='lanza'):
    """Lanza horizontal a la altura de la mano, punta hacia delante: en la estocada avanza con el brazo."""
    p = Pieza(nombre, 5); o = palma(ar, 'R'); p.M = ejes((0, -1, -.08), (1, 0, 0), o)
    p.cilindro((0, 0, -largo * .45), (0, 0, largo * .55), .016, .014, MADERA, 6)
    p.cilindro((0, 0, largo * .55), (0, 0, largo * .55 + .24), .022, .002, rgb('#b9bcbf', METAL), 4)
    p.cilindro((0, 0, -largo * .45 - .06), (0, 0, -largo * .45), .012, .017, HIERRO, 4)
    return pegar(p.objeto(liso=False), ar, 'arma.R')

def arco(ar):
    """Arco vertical en la izquierda, con cuerda."""
    p = Pieza('arco', 6); o = palma(ar, 'L')
    pts = [Vector((0, -.06 * math.cos(t * math.pi / 2) ** 2 + .02, t * .62)) + o for t in [i / 6 - 1 for i in range(13)]]
    for a, b in zip(pts, pts[1:]): p.cilindro(a, b, .012, .012, MADERA, 5)
    p.cilindro(pts[0] + Vector((0, .004, 0)), pts[-1] + Vector((0, .004, 0)), .002, .002, rgb('#d8d0b8'), 3, tapas=False)
    return pegar(p.objeto(liso=False), ar, 'arma.L')

def carcaj(ar, cuerpo_y=.12):
    """Aljaba a la espalda, cruzada, con plumas a la vista."""
    p = Pieza('carcaj', 7); p.M = ejes((.35, .1, 1), (1, 0, 0), (-.05, cuerpo_y + .05, 1.18))
    p.cilindro((0, 0, -.28), (0, 0, .2), .05, .055, CUERO, 7)
    for i in range(5):
        a = i * 1.3; p.caja((math.cos(a) * .025, math.sin(a) * .025, .26), (.012, .03, .1), rgb('#e0d6c0') if i % 2 else rgb('#8a2a1a'))
    ob = p.objeto(); return pegar(ob, ar, 'pecho')

def baculo(ar, alto=1.75, gancho=False):
    """Bastón de sacerdote (con gancho, lituus) o de druida, vertical en la derecha."""
    p = Pieza('baculo', 8); o = palma(ar, 'R')
    p.cilindro(o + Vector((0, -.02, -.8)), o + Vector((0, -.02, alto - .8)), .016, .013, MADERA, 6)
    top = o + Vector((0, -.02, alto - .8))
    if gancho:
        for i in range(6):
            a0, a1 = i * .5, (i + 1) * .5
            p.cilindro(top + Vector((0, -.06 + .06 * math.cos(a0), .06 * math.sin(a0))), top + Vector((0, -.06 + .06 * math.cos(a1), .06 * math.sin(a1))), .012, .012, MADERA, 5)
    else:
        p.esfera(top + Vector((0, 0, .03)), (.04, .04, .05), rgb('#3d5a2a'), 6, 4)
    return pegar(p.objeto(liso=False), ar, 'arma.R')

def escudo(ar, forma, dibujo, nombre='escudo'):
    """forma 'scutum' (curvo, ovalado) o 'galo' (largo y plano). dibujo(u, v) -> color de la cara delantera o None para el color del bando."""
    alto, ancho, R = (1.12, .66, .42) if forma == 'scutum' else (1.08, .56, 3.0)
    p = Pieza(nombre, 9); o = palma(ar, 'L'); n = Vector((1, -.3, 0)).normalized()
    p.M = ejes(n, (0, 0, -1), o + n * .085)
    def f(u, v):
        e = abs(2 * v - 1); w = (1 - e ** (3.2 if forma == 'scutum' else 2.4)) ** .5 * .5 + .02
        th = (u - .5) * 2 * w * ancho / R
        return ((.5 - v) * alto, R * math.sin(th), R * (math.cos(th) - 1))
    def color(u, v, cara):
        if cara: return CUERO
        e = max(abs(2 * u - 1), abs(2 * v - 1))
        if e > .93: return BRONCE if forma == 'scutum' else CUERO
        return dibujo(u, v) or rgb('#d9d4cc', EQUIPO)
    p.placa(f, 8, 10, .022, color)
    p.esfera((0, 0, .015), (.085, .085, .05) if forma == 'scutum' else (.06, .08, .045), BRONCE if forma == 'scutum' else HIERRO, 8, 4, zmin=0)
    p.caja((0, 0, .005), (alto * .78, .05 if forma == 'galo' else .035, .02), MADERA if forma == 'galo' else rgb('#c9a646'))
    return pegar(p.objeto(liso=False), ar, 'arma.L')
