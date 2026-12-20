"""Tropas romanas (hacia el 52 a. C.): legionario con cota de malla, casco de bronce con penacho, escudo curvo y gladio.
Uso: .venv/bin/python tools/blender/equipo_roma.py  ->  public/models/roma.glb y capturas/roma.png"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from mathutils import Vector
from comun import construir, figura, falda, capa, juntar, caja_hueso, pinta_cabeza, ruido
from piezas import Pieza, rgb, PLANO, EQUIPO, METAL
import armas

PIEL, PELO = rgb('#b4805e'), rgb('#2a1d14')
TELA, BLANCO = rgb('#d6cfc6', EQUIPO), rgb('#e4ded2')
MALLA, BRONCE, CUERO = rgb('#6a6d71', METAL), rgb('#a8803f', METAL), rgb('#4e331f')

def malla(p): k = 1 + ruido(p, 70) * .22; return (MALLA[0] * k, MALLA[1] * k, MALLA[2] * k, METAL)
def caligas(p): return CUERO if math.sin(p.z * 95) > -.2 or p.z < .05 else PIEL

def cuerpo(cab, torso, brazo=1.31, pierna_alta=.62, robe=False):
    """Pintura del cuerpo: torso(p) da el color del tronco."""
    pc = pinta_cabeza(cab, PIEL, PELO)
    def f(p, h):
        b = h.split('.')[0]
        if b in ('cabeza', 'cuello'): return pc(p)
        if b in ('pelvis', 'vientre', 'pecho', 'clavicula'): return torso(p)
        if b == 'brazo': return torso(p) if p.z > brazo else TELA if p.z > brazo - .05 else PIEL
        if b == 'muslo': return TELA if p.z > pierna_alta or robe else PIEL
        if b in ('pierna', 'pie'): return caligas(p) if p.z < .32 else PIEL
        return PIEL
    return f

def casco(cab, cresta='alta', color=BRONCE, conico=False):
    a, b = cab; c = (a + b) / 2; s = (b - a) / 2; zb = a.z + (b.z - a.z) * .64
    p = Pieza('casco', 11)
    alto = (b.z - zb + .02) * (1.5 if conico else 1)
    p.esfera(Vector((c.x, c.y + .005, zb)), (s.x + .02, s.y + .022, alto), color, 12, 8 if not conico else 6, zmin=0)
    def guarda(u, v):
        ang = math.radians(155 - 130 * u); r = 1 + .3 * v
        return (c.x + math.cos(ang) * (s.x + .02) * r, c.y + .005 + math.sin(ang) * (s.y + .022) * r, zb - .03 * v)
    p.placa(guarda, 6, 1, .006, lambda u, v, k: color)
    if not conico:
        for lx in (-1, 1): p.caja(Vector((c.x + lx * (s.x + .02), c.y - .015, zb - .045)), (.008, .055, .085), color)
        p.esfera(Vector((c.x, c.y, b.z + .022)), (.012, .012, .014), color, 6, 4)
    if cresta == 'alta': p.esfera(Vector((c.x, c.y + .01, b.z + .065)), (.02, .065, .05), rgb('#c9c3ba', EQUIPO), 8, 5)
    if cresta == 'blanca': p.esfera(Vector((c.x, c.y + .01, b.z + .075)), (.022, .07, .06), rgb('#eae6df'), 8, 5)
    if cresta == 'transversal': p.esfera(Vector((c.x, c.y, b.z + .07)), (.12, .022, .055), rgb('#c9c3ba', EQUIPO), 8, 5)
    return p.objeto(hueso='cabeza')

def cinturon(cu):
    return falda(cu, .985, .95, 0, lambda u, v, k: BRONCE if (u * 16) % 2 < .5 else CUERO, 'cinturon', 16, 1)

def dibujo_scutum(u, v):
    """Escudo rojo del bando con alas doradas pintadas arriba y abajo."""
    x, y = abs(2 * u - 1), abs(2 * v - 1)
    if .45 < y < .75 and x < .25 + (y - .45) * 1.3 and x > .08: return rgb('#d0a640')
    return None

def legionario(arma='gladio', cresta='alta', extra=()):
    def receta(pl, ar):
        cab = caja_hueso(pl, ('cabeza', 'cuello'))
        f = figura(pl, ar, 'legionario', cuerpo(cab, malla))
        cola = lambda u, v, k: CUERO if k else (malla(Vector((u * 3, v, 0))) if v < .3 else TELA)
        piezas = [falda(f, .985, .6, .05, cola), cinturon(f), casco(cab, cresta), armas.escudo(ar, 'scutum', dibujo_scutum)]
        piezas.append(armas.espada(ar) if arma == 'gladio' else armas.lanza(ar))
        if 'capa' in extra: piezas.append(capa(f, 1.47, .5, .5, lambda u, v, k: rgb('#6a1812')))
        return juntar(f, piezas)
    return receta

def arquero(pl, ar):
    cab = caja_hueso(pl, ('cabeza', 'cuello'))
    f = figura(pl, ar, 'arquero', cuerpo(cab, lambda p: TELA if p.z > .97 or p.z < .95 else CUERO, brazo=1.3))
    return juntar(f, [falda(f, .985, .62, .07, lambda u, v, k: TELA), casco(cab, None, rgb('#7c7f83', METAL), conico=True),
                      armas.arco(ar), armas.carcaj(ar)])

def sacerdote(pl, ar):
    cab = caja_hueso(pl, ('cabeza', 'cuello'))
    velo = pinta_cabeza(cab, PIEL, BLANCO)
    def f_(p, h):
        b = h.split('.')[0]
        if b in ('cabeza', 'cuello'): return velo(p)
        if b in ('brazo', 'antebrazo') or b in ('pelvis', 'vientre', 'pecho', 'clavicula', 'muslo', 'pierna'): return BLANCO if b != 'antebrazo' or p.z > 1.12 else PIEL
        return PIEL if b == 'mano' else CUERO
    f = figura(pl, ar, 'sacerdote', f_)
    borde = lambda u, v, k: rgb('#c9c3ba', EQUIPO) if v > .88 else BLANCO
    return juntar(f, [falda(f, .985, .1, .16, borde, filas=7), armas.baculo(ar, gancho=True)])

def heroe(pl, ar):
    cab = caja_hueso(pl, ('cabeza', 'cuello'))
    def coraza(p): k = 1 + ruido(p, 14) * .12; return (BRONCE[0] * k, BRONCE[1] * k, BRONCE[2] * k, METAL)
    f = figura(pl, ar, 'heroe', cuerpo(cab, coraza))
    tiras = lambda u, v, k: CUERO if k or (u * 20) % 2 < 1 else rgb('#b9a27a')
    return juntar(f, [falda(f, .985, .64, .06, tiras), cinturon(f), casco(cab, 'transversal'), armas.espada(ar),
                      capa(f, 1.48, .42, .56, lambda u, v, k: rgb('#c9c3ba', EQUIPO))])

def campesino(saco=False):
    def receta(pl, ar):
        cab = caja_hueso(pl, ('cabeza', 'cuello')); pardo = rgb('#8a7558')
        f = figura(pl, ar, 'campesino', cuerpo(cab, lambda p: rgb('#bdb3a6', EQUIPO), brazo=1.28))
        piezas = [falda(f, .985, .58, .07, lambda u, v, k: rgb('#bdb3a6', EQUIPO)), armas.hacha(ar, 60)]
        if saco:
            p = Pieza('saco', 12); p.esfera(Vector((0, .25, 1.1)), (.17, .13, .3), pardo, 10, 6); p.esfera(Vector((0, .25, 1.42)), (.05, .05, .06), pardo, 6, 4); piezas.append(p.objeto(hueso='pecho'))
        return juntar(f, piezas)
    return receta

RECETAS = {'infanteria': legionario(), 'lancero': legionario('lanza', 'alta'), 'elite': legionario('gladio', 'blanca', ('capa',)),
           'arquero': arquero, 'sanador': sacerdote, 'heroe': heroe, 'campesino': campesino(), 'mula': campesino(True)}

if __name__ == '__main__':
    construir('roma', RECETAS, (.5, .08, .06))
