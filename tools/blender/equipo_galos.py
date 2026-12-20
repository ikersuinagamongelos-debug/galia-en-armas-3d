"""Tropas galas (hacia el 52 a. C.): túnica, calzas de cuadros, torques, escudo largo y plano, espada larga y lanza.
Cascos con carrilleras y botón; nada de cuernos ni alas. Uso: .venv/bin/python tools/blender/equipo_galos.py -> public/models/galos.glb"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from mathutils import Vector
from comun import construir, figura, falda, capa, juntar, caja_hueso, pinta_cabeza, ruido, ATAQUE
from piezas import Pieza, rgb, PLANO, EQUIPO, METAL
import armas

PIEL, RUBIO, CASTANO = rgb('#c4957a'), rgb('#9a7442'), rgb('#5a3b22')
TELA, BLANCO, CUERO = rgb('#d3ccc2', EQUIPO), rgb('#e6e1d6'), rgb('#4e331f')
MALLA, BRONCE, ORO, HIERRO = rgb('#65686c', METAL), rgb('#a8803f', METAL), rgb('#c9a03c', METAL), rgb('#7c7f83', METAL)

def cuadros(p, a='#2f4a2a', b='#9a4a26', c='#d6c38e'):
    """Tela de cuadros: dos franjas cruzadas y una raya fina clara (cuadros de unos 20 cm, que se ven con la densidad de vértices)."""
    fx, fz = math.sin((p.x * 1.3 + p.y) * 30), math.sin(p.z * 30)
    if abs(fx) < .22 or abs(fz) < .22: return rgb(c)
    return rgb(b) if fx * fz > 0 else rgb(a)

def malla(p): k = 1 + ruido(p, 70) * .22; return (MALLA[0] * k, MALLA[1] * k, MALLA[2] * k, METAL)

def cuerpo(cab, torso=lambda p: TELA, pelo=RUBIO, bigote=True, barba=None, calzas=True, sin_mangas=False):
    pc = pinta_cabeza(cab, PIEL, pelo, pelo if bigote else None, barba)
    def f(p, h):
        b = h.split('.')[0]
        if b in ('cabeza', 'cuello'): return pc(p)
        if b in ('pelvis', 'vientre', 'pecho', 'clavicula'): return torso(p)
        if b == 'brazo': return torso(p) if not sin_mangas or p.z > 1.33 else PIEL
        if b == 'antebrazo': return torso(p) if not sin_mangas and p.z > 1.12 else PIEL
        if b in ('muslo', 'pierna'): return (cuadros(p) if calzas else TELA) if p.z > .09 else CUERO
        if b == 'pie': return CUERO
        return PIEL
    return f

def torques(cab):
    a, b = cab; c = (a + b) / 2; p = Pieza('torques', 21); z = a.z - .055; r = (b.x - a.x) * .42
    pts = [Vector((c.x + math.cos(t) * r, c.y + .01 + math.sin(t) * r * 1.05, z)) for t in [-math.pi / 2 + .45 + i * (2 * math.pi - .9) / 9 for i in range(10)]]
    for u, w in zip(pts, pts[1:]): p.cilindro(u, w, .009, .009, ORO, 5)
    for e in (pts[0], pts[-1]): p.esfera(e, (.016, .016, .016), ORO, 6, 4)
    return p.objeto(hueso='cuello')

def casco(cab, penacho=False, color=BRONCE):
    a, b = cab; c = (a + b) / 2; s = (b - a) / 2; zb = a.z + (b.z - a.z) * .64
    p = Pieza('casco', 22)
    p.esfera(Vector((c.x, c.y + .005, zb)), (s.x + .02, s.y + .022, b.z - zb + .025), color, 12, 8, zmin=0)
    def guarda(u, v):
        ang = math.radians(150 - 120 * u); r = 1 + .22 * v
        return (c.x + math.cos(ang) * (s.x + .02) * r, c.y + .005 + math.sin(ang) * (s.y + .022) * r, zb - .022 * v)
    p.placa(guarda, 6, 1, .006, lambda u, v, k: color)
    for lx in (-1, 1): p.caja(Vector((c.x + lx * (s.x + .02), c.y - .02, zb - .05)), (.008, .065, .095), color)
    p.cilindro(Vector((c.x, c.y, b.z + .02)), Vector((c.x, c.y, b.z + .055)), .012, .006, color, 6)
    if penacho: p.esfera(Vector((c.x, c.y + .03, b.z + .1)), (.03, .08, .06), rgb('#cfc8be', EQUIPO), 8, 5)
    return p.objeto(hueso='cabeza')

def dibujo_galo(u, v):
    """Escudo del color del bando con un anillo claro alrededor del umbo y dos lunas arriba y abajo."""
    x, y = (u - .5) * 1.1, (v - .5) * 2
    r = math.hypot(x, y * .55)
    if .2 < r < .27: return rgb('#e2d6b4')
    if .45 < abs(y) < .7 and abs(x) < .25 - (abs(y) - .45) * .5 and abs(x) > .05: return rgb('#e2d6b4')
    return None

def falda_tunica(f, z1=.66, color=lambda u, v, k: TELA):
    return falda(f, .985, z1, .06, color)

def cinturon(f, oro=False):
    return falda(f, .985, .95, 0, lambda u, v, k: (ORO if oro else BRONCE) if (u * 8) % 2 < .25 else CUERO, 'cinturon', 16, 1)

def guerrero(arma='espada', yelmo=False, cota=False, pelo=RUBIO, escudo=True):
    def receta(pl, ar):
        cab = caja_hueso(pl, ('cabeza', 'cuello'))
        f = figura(pl, ar, 'guerrero', cuerpo(cab, malla if cota else (lambda p: TELA), pelo, sin_mangas=cota))
        piezas = [falda_tunica(f, .68, (lambda u, v, k: CUERO if k else malla(Vector((u * 3, v, 0)))) if cota else (lambda u, v, k: TELA)),
                  cinturon(f), torques(cab)]
        if escudo: piezas.append(armas.escudo(ar, 'galo', dibujo_galo))
        piezas.append({'espada': lambda: armas.espada(ar, larga=True), 'lanza': lambda: armas.lanza(ar, 2.4), 'hacha': lambda: armas.hacha(ar, 10)}[arma]())
        if yelmo: piezas.append(casco(cab, color=HIERRO if cota else BRONCE))
        return juntar(f, piezas)
    return receta

def arquero(pl, ar):
    cab = caja_hueso(pl, ('cabeza', 'cuello'))
    f = figura(pl, ar, 'arquero', cuerpo(cab, pelo=CASTANO))
    return juntar(f, [falda_tunica(f), cinturon(f), armas.arco(ar), armas.carcaj(ar)])

def druida(pl, ar):
    cab = caja_hueso(pl, ('cabeza', 'cuello')); canas = rgb('#d8d4cc')
    f = figura(pl, ar, 'druida', cuerpo(cab, lambda p: BLANCO, canas, True, canas, calzas=False))
    borde = lambda u, v, k: rgb('#cfc8be', EQUIPO) if v > .9 else BLANCO
    return juntar(f, [falda(f, .985, .1, .17, borde, filas=7), cinturon(f, True), armas.baculo(ar, 1.8)])

def heroe(pl, ar):
    cab = caja_hueso(pl, ('cabeza', 'cuello'))
    f = figura(pl, ar, 'heroe', cuerpo(cab, malla, RUBIO))
    capa_cuadros = lambda u, v, k: rgb('#d0b878') if v > .9 else rgb('#6e2a1c')
    return juntar(f, [falda_tunica(f, .66, lambda u, v, k: CUERO if k else malla(Vector((u * 3, v, 0)))), cinturon(f, True), torques(cab),
                      casco(cab, True), armas.espada(ar, larga=True), armas.escudo(ar, 'galo', dibujo_galo), capa(f, 1.48, .45, .56, capa_cuadros)])

def campesino(saco=False):
    def receta(pl, ar):
        cab = caja_hueso(pl, ('cabeza', 'cuello'))
        f = figura(pl, ar, 'campesino', cuerpo(cab, lambda p: TELA, CASTANO))
        piezas = [falda_tunica(f, .64), armas.hacha(ar, 60)]
        if saco:
            p = Pieza('saco', 23); pardo = rgb('#8a7558')
            p.esfera(Vector((0, .25, 1.1)), (.17, .13, .3), pardo, 10, 6); p.esfera(Vector((0, .25, 1.42)), (.05, .05, .06), pardo, 6, 4); piezas.append(p.objeto(hueso='pecho'))
        return juntar(f, piezas)
    return receta

RECETAS = {'infanteria': guerrero(), 'lancero': guerrero('lanza', True), 'elite': guerrero('hacha', True, True, CASTANO, escudo=False),
           'arquero': arquero, 'sanador': druida, 'heroe': heroe, 'campesino': campesino(), 'mula': campesino(True)}

if __name__ == '__main__':
    construir('galos', RECETAS, (.1, .2, .5), ATAQUE | {'elite': 'hacha'})
