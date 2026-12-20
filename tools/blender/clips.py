"""Animaciones de todas las tropas a partir de la captura de movimiento de CMU (fuentes/animacion).
Los tramos están elegidos mirando la velocidad de las manos fotograma a fotograma (ver DECISIONES.md).
Uso: from clips import hacer_clips; hacer_clips(esqueleto)"""
from animar import leer_bvh, poses, ciclo, crear_accion

# nombre: (toma, tipo, tramos en fotogramas a 30 por segundo)
CLIPS = {
    'quieto': ('79_86', 'vaiven', [(0, 27)]),  # de pie antes de tirar: ida y vuelta para que no salte
    'andar': ('02_01', 'ciclo', None),
    'correr': ('02_03', 'ciclo', None),
    'espada': ('02_05', 'tramo', [(21, 67)]),  # golpe con la derecha de arriba abajo, vuelve a la misma pose
    'hacha': ('02_07', 'tramo', [(24, 85)]),  # golpe a dos manos por encima de la cabeza
    'lanza': ('02_05', 'tramo', [(237, 283)]),  # golpe recto hacia delante a la altura del pecho, sin girar mucho el tronco
    'arco': ('79_86', 'tramo', [(27, 101), (126, 151)]),  # coge flecha, tensa, suelta; se acorta la espera
    'caer': ('90_16', 'caida', None),
}

def hacer_clips(ar, solo=None):
    cache = {}
    for nombre, (toma, tipo, tramos) in CLIPS.items():
        if solo and nombre not in solo: continue
        fs = cache.get(toma) or cache.setdefault(toma, leer_bvh(toma))
        if tipo == 'ciclo':
            ps = poses(fs, ar); i, n = ciclo(ps, 14, 42); ps = poses(fs[i:i + n + 1], ar)
        elif tipo == 'caida':
            z = [f['Hips'].z for f in fs]; c = min(range(len(z)), key=lambda i: z[i]); ps = poses(fs[max(0, c - 40):c + 10], ar)
        else:
            sel = [f for a, b in tramos for f in fs[a:b]]
            ps = poses(sel, ar)
            if tipo == 'vaiven': ps = ps + ps[-2:0:-1]
        crear_accion(ar, nombre, ps)
        print('clip', nombre, toma, len(ps), 'fotogramas')
