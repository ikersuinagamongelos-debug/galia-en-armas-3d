"""Para TU Blender: crea las piezas del kit en la escena que tengas abierta.
Uso: pega en Scripting el archivo único que hace `juntar.py` y pulsa Ejecutar; o abre este archivo
(con kit.py, murallas.py y murallas_galia.py al lado). Se puede repetir: borra y rehace solo sus colecciones."""
import bpy, os, sys, importlib

if not globals().get('KIT_JUNTO'):   # en el archivo único los módulos ya vienen cargados
    try:
        CARPETA = os.path.dirname(bpy.path.abspath(bpy.context.space_data.text.filepath))
    except AttributeError:
        CARPETA = os.path.dirname(os.path.abspath(__file__))
    if CARPETA not in sys.path: sys.path.insert(0, CARPETA)
    import kit, murallas, murallas_galia
    for mod in (kit, murallas, murallas_galia): importlib.reload(mod)
import murallas as R, murallas_galia as G

def limpiar(nombres, prefijos=('roma_', 'galia_')):
    for nombre in nombres:
        vieja = bpy.data.collections.get(nombre)
        if not vieja: continue
        for o in list(vieja.objects): bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(vieja)
    for m in [m for m in bpy.data.meshes if m.users == 0 and m.name.startswith(prefijos)]: bpy.data.meshes.remove(m)

def coleccion(nombre, padre=None):
    c = bpy.data.collections.new(nombre); (padre or bpy.context.scene.collection).children.link(c); return c

def cultura(nombre, hacer, montaje, y0):
    """hacer: funciones de pieza. montaje: (índice de pieza, x, y, escala x, giro z, z) de cada copia."""
    raiz = coleccion(f'Kit · {nombre}')
    piezas, mon = coleccion(f'{nombre} · piezas', raiz), coleccion(f'{nombre} · montaje', raiz)
    obs = []
    for i, f in enumerate(hacer):
        o = f(piezas, i * 12.0); o.location.y = y0; obs.append(o)
        o.asset_mark()
        for etiqueta in (nombre.lower(), 'muralla'): o.asset_data.tags.new(etiqueta, skip_if_exists=True)
    for i, x, y, sx, rz, z in montaje:   # copias enlazadas: comparten malla; sirven para ver que encajan
        c = obs[i].copy(); c.location = (x, y0 + 30 + y, z); c.scale.x = sx; c.rotation_euler.z = rz; mon.objects.link(c)
    for o in obs: print(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons), 'triángulos')
    return obs, piezas, mon

def fila(torre, tramo, puerta, extra, ancho_puerta):
    """torre, tramo, tramo, torre, puerta, torre, tramo, torre. extra(x) da lo que va con la puerta."""
    m, x = [(torre, 0, 0, 1, 0, 0)], 0
    for paso, pieza in ((6.5, tramo), (6, tramo), (6.5, torre), (3.5 + ancho_puerta / 2, puerta),
                        (ancho_puerta / 2 + 3.5, torre), (6.5, tramo), (6.5, torre)):
        x += paso; m.append((pieza, x, 0, 1, 0, 0))
        if pieza == puerta: m += extra(x)
    return m

limpiar(['Kit · Roma', 'Roma · piezas', 'Roma · montaje', 'Kit · Galia', 'Galia · piezas', 'Galia · montaje'])
ROMA = cultura('Roma', [R.roma_tramo, R.roma_torre, lambda c, x: R.roma_torre(c, x, True), R.roma_puerta, R.roma_rastrillo, R.roma_hoja],
               fila(1, 0, 3, lambda x: [(4, x, -R.DP / 2 + .9, 1, 0, 2.2), (5, x - 2.5, .9, 1, -1.2, 0), (5, x + 2.5, .9, -1, 1.2, 0)], R.LP), 0)
GALIA = cultura('Galia', [G.galia_tramo, G.galia_torre, G.galia_puerta, G.galia_hoja],
                fila(1, 0, 2, lambda x: [(3, x - G.AP / 2, .2, 1, -1.3, 0), (3, x + G.AP / 2, .2, -1, 1.3, 0)], G.LP), 80)
