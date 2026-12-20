"""Para abrir en TU Blender (pestaña Scripting → Abrir → este archivo → Ejecutar).
Crea las piezas del kit en la escena abierta: 'Roma · piezas' (sueltas, marcadas como asset) y 'Roma · montaje'.
Necesita kit.py y murallas.py en la misma carpeta. Se puede ejecutar otra vez: borra y rehace sus colecciones."""
import bpy, os, sys, importlib

def _carpeta():
    try:
        ruta = bpy.context.space_data.text.filepath
        if ruta: return os.path.dirname(bpy.path.abspath(ruta))
    except AttributeError:
        pass
    return os.path.dirname(os.path.abspath(__file__))

CARPETA = _carpeta()
if CARPETA not in sys.path: sys.path.insert(0, CARPETA)
import kit, murallas
importlib.reload(kit); importlib.reload(murallas)
M = murallas

def limpiar(*nombres):
    for nombre in nombres:
        vieja = bpy.data.collections.get(nombre)
        if not vieja: continue
        for o in list(vieja.objects): bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(vieja)
    for m in [m for m in bpy.data.meshes if m.users == 0 and m.name.startswith('roma_')]: bpy.data.meshes.remove(m)

def coleccion(nombre):
    c = bpy.data.collections.new(nombre); bpy.context.scene.collection.children.link(c); return c

limpiar('Roma · piezas', 'Roma · montaje')

piezas = coleccion('Roma · piezas')
obs = [M.roma_tramo(piezas, 0), M.roma_torre(piezas, 10), M.roma_torre(piezas, 20, True),
       M.roma_puerta(piezas, 33), M.roma_rastrillo(piezas, 45), M.roma_hoja(piezas, 52)]
for o in obs:
    o.asset_mark()
    for etiqueta in ('roma', 'muralla'): o.asset_data.tags.new(etiqueta, skip_if_exists=True)

# Montaje de prueba: copias enlazadas (comparten malla), para ver que encajan
mon = coleccion('Roma · montaje')
def copia(ob, x, y=0, sx=1, rz=0, z=0):
    c = ob.copy(); c.location = (x, y, z); c.scale.x = sx; c.rotation_euler.z = rz; mon.objects.link(c); return c
tramo, torre, torreT, puerta, rast, hoja = obs
Y = 30; x = 0
copia(torre, x, Y); x += 6.5; copia(tramo, x, Y); x += 6; copia(tramo, x, Y); x += 6.5; copia(torreT, x, Y)
x += 8.5; copia(puerta, x, Y); copia(rast, x, Y - M.DP / 2 + .9, z=2.2)
copia(hoja, x - 2.5, Y + .9, rz=-1.2); copia(hoja, x + 2.5, Y + .9, sx=-1, rz=1.2)
x += 8.5; copia(torreT, x, Y); x += 6.5; copia(tramo, x, Y); x += 6.5; copia(torre, x, Y)

for o in obs:
    print(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons), 'triángulos')
