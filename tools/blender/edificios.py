"""Los 9 edificios en dos estilos: Roma (piedra, enlucido y teja) y Galia (madera, barro y paja).
Salen en public/models/edificios.glb con mallas 'roma_<tipo>' y 'galo_<tipo>', y una lámina en capturas/edificios.png.
Uso: .venv/bin/python tools/blender/edificios.py"""
import bpy, math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from cuerpo import RAIZ
from obra import Obra, C

# Tamaños en planta: los mismos que src/data/edificios.ts (ancho, fondo).
TAM = {'foro': (14, 11), 'cuartel': (12, 8), 'establo': (11, 7), 'herreria': (8, 7), 'arena': (14, 14), 'templo': (8, 11), 'taberna': (9, 7), 'taller': (10, 8), 'casa': (6, 6)}

def zocalo(P, A, F, color=None):
    P.caja((0, 0, -.45), (A + .4, F + .4, 1.1), color or C['piedra2'])  # baja bajo el suelo: no flota en las cuestas

# ---------- Roma ----------
def r_foro(P, A, F):
    zocalo(P, A, F); P.caja((0, 0, .5), (A, F, 1), C['piedra'])
    for k in range(3): P.caja((0, -F / 2 - .3 - k * .35, .5 - k * .33), (A * .6, .4, .33), C['piedra'])  # escalones
    P.muro(0, .8, 1, A - 3, 5.5, F - 3.4, C['enlucido'])
    for i in range(6): P.columna(-A / 2 + 1 + i * (A - 2) / 5, -F / 2 + .8, 1, 5.8)
    P.caja((0, -.2, 6.95), (A, F - .2, .5), C['columna'])
    P.tejado(0, -.2, 7.2, F - .2, A, 2.4, C['teja'], C['teja2'], eje='y', vuelo=.2)
    P.puerta(0, -F / 2 + 2.1, 1, 2, 3.4)

def r_cuartel(P, A, F):
    zocalo(P, A, F); P.muro(0, 1, 0, A, 3.8, F - 2.6, C['enlucido'])
    P.caja((0, 1, 3.6), (A + .2, F - 2.4, .3), C['piedra'])
    P.tejado(0, 1, 3.8, A, F - 2.6, 2, C['teja'], C['teja2'])
    for i in range(7): P.columna(-A / 2 + .5 + i * (A - 1) / 6, -F / 2 + .5, 0, 3, .22)
    P.caja((0, -F / 2 + 1.2, 3.1), (A, 2.2, .2), C['teja'])  # pórtico
    for x in (-3.5, 0, 3.5): P.puerta(x, -F / 2 + 2.67, 0, 1.2, 2.2)
    for x in (-5, -2, 2, 5): P.ventana(x, -F / 2 + 2.67, 3, .5, .5)
    P.cilindro((A / 2 - .6, -F / 2 - .2, 0), (A / 2 - .6, -F / 2 - .2, 5.5), .06, .05, C['madera'], 6)  # estandarte
    P.caja((A / 2 - .95, -F / 2 - .2, 4.8), (.7, .05, 1.1), C['rojo'])

def r_establo(P, A, F):
    zocalo(P, A, F); P.muro(0, F / 2 - .3, 0, A, 3, .5, C['enlucido'])
    for e in (-1, 1): P.muro(e * (A / 2 - .25), 0, 0, F, 3, .5, C['enlucido'], eje='y')
    for i in range(5): P.caja((-A / 2 + 1 + i * (A - 2) / 4, -F / 2 + .4, 1.5), (.3, .3, 3), C['madera'])
    for i in range(4): P.caja((-A / 2 + 2.2 + i * (A - 4.4) / 3, 0, .6), (.12, F - 1.5, 1.2), C['madera'])  # cuadras
    P.tejado(0, 0, 3, A, F, 1.6, C['teja'], C['teja2'])
    for x in (-3, 2.5): P.esfera((x, -F / 2 - .8, .2), (.8, .6, .6), C['heno'], 8, 5, 0)
    P.caja((0, -F / 2 - .7, .3), (2.2, .5, .5), C['madera'])

def r_herreria(P, A, F):
    zocalo(P, A, F); P.muro(0, 0, 0, A, 3.2, F, C['piedra'])
    P.tejado(0, 0, 3.2, A, F, 1.8, C['teja'], C['teja2'])
    P.caja((A / 2 - 1.1, F / 4, 4), (1.3, 1.3, 8), C['piedra2']); P.caja((A / 2 - 1.1, F / 4, 8.1), (1.6, 1.6, .25), C['piedra'])
    P.puerta(-1, -F / 2, 0, 2, 2.4)
    P.caja((1.6, -F / 2 - 1.1, .4), (.9, .45, .8), C['hierro']); P.caja((1.6, -F / 2 - 1.1, .85), (1.1, .5, .15), C['hierro'])  # yunque
    P.cilindro((-2.8, -F / 2 - 1, 0), (-2.8, -F / 2 - 1, .8), .45, .45, C['madera'], 10)

def r_arena(P, A, F):
    n = 24
    for i in range(n):
        a = 2 * math.pi * i / n; x, y = math.cos(a) * A * .45, math.sin(a) * F * .45; g = a + math.pi / 2
        from mathutils import Matrix
        rot = Matrix.Rotation(g, 4, 'Z')
        P.caja((x, y, 2.3), (2.6, 1.6, 4.6), C['piedra'] if i % 2 else C['piedra2'], rot)
        P.caja((x * 1.02, y * 1.02, 1.2), (1.2, 1.7, 2.4), C['oscuro'], rot)  # arcos
    P.cilindro((0, 0, -.6), (0, 0, .08), A * .4, A * .4, C['arena'], 24)
    P.cilindro((0, 0, 4.6), (0, 0, 4.9), A * .47, A * .47, C['columna'], 24, tapas=False)

def r_templo(P, A, F):
    zocalo(P, A, F); P.caja((0, 0, .9), (A, F, 1.8), C['piedra'])
    for k in range(4): P.caja((0, -F / 2 - .25 - k * .35, 1.55 - k * .45), (A * .7, .5, .45), C['piedra'])
    P.muro(0, 1.4, 1.8, A - 2, 5, F - 4.4, C['enlucido'])
    for i in range(4):
        P.columna(-A / 2 + .8 + i * (A - 1.6) / 3, -F / 2 + .8, 1.8, 5.2)
        P.columna(-A / 2 + .8 + i * (A - 1.6) / 3, -F / 2 + 2.6, 1.8, 5.2)
    P.caja((0, 0, 7.2), (A, F, .45), C['columna'])
    P.tejado(0, 0, 7.4, F, A, 2, C['teja'], C['teja2'], eje='y', vuelo=.15)
    P.puerta(0, -F / 2 + 3.8, 1.8, 1.6, 3)

def r_taberna(P, A, F):
    zocalo(P, A, F); P.muro(0, 0, 0, A, 5.6, F, C['enlucido'])
    P.caja((0, -F / 2 - .7, 2.9), (A, 1.4, .2), C['madera']); P.caja((0, -F / 2 - 1.35, 3.4), (A, .08, .9), C['madera'])  # balcón
    for x in (-A / 2 + .3, A / 2 - .3): P.caja((x, -F / 2 - 1.3, 1.45), (.2, .2, 2.9), C['madera'])
    P.tejado(0, 0, 5.6, A, F, 2, C['teja'], C['teja2'])
    P.puerta(-1.5, -F / 2, 0, 1.4, 2.3); P.ventana(2, -F / 2, 1.5, 1.4, .9)
    for x in (-1.5, 1.5): P.puerta(x, -F / 2, 3, .9, 1.8, C['madera'])
    for i in range(4): P.cilindro((A / 2 - .5 - i * .55, -F / 2 - .6, 0), (A / 2 - .5 - i * .55, -F / 2 - .6, .9), .2, .12, C['teja2'], 8)  # ánforas
    P.caja((-A / 2 + .8, -F / 2 - .2, 2.4), (1, .06, .6), C['rojo'])

def r_taller(P, A, F):
    zocalo(P, A, F, C['piedra'])
    for x in (-1, 1):
        for y in (-1, 1): P.caja((x * (A / 2 - .3), y * (F / 2 - .3), 1.8), (.35, .35, 3.6), C['madera'])
    P.muro(0, F / 2 - .3, 0, A, 2.2, .3, C['madera'])
    P.tejado(0, 0, 3.6, A, F, 1.6, C['teja'], C['teja2'])
    # grúa de madera
    P.caja((A / 2 + 1.2, 0, 3.5), (.3, .3, 7), C['madera']); P.caja((A / 2 - .2, 0, 6.8), (3, .25, .25), C['madera'])
    P.cilindro((A / 2 - 1.4, 0, 6.7), (A / 2 - 1.4, 0, 4.2), .03, .03, C['oscuro'], 4)
    # ariete a medio hacer y troncos
    P.cilindro((-3, -.5, .6), (2, -.5, .6), .3, .3, C['madera'], 8); P.caja((2.2, -.5, .6), (.5, .5, .5), C['hierro'])
    for k, (x, y) in enumerate(((-3, 2), (-2.2, 2), (-2.6, 2.6))):
        P.cilindro((x, y - 1.5, .3 + (k == 2) * .5), (x, y + 1, .3 + (k == 2) * .5), .28, .28, C['madera'], 8)
    for x in (-1.5, 1.5): P.cilindro((x, -.9, .6), (x, -1.1, .6), .55, .55, C['viga'], 10)  # ruedas

def r_casa(P, A, F):
    zocalo(P, A, F); P.muro(0, 0, 0, A, 3.2, F, C['enlucido'])
    P.caja((0, 0, .3), (A + .05, F + .05, .6), C['piedra'])
    P.cuatro_aguas(0, 0, 3.2, A, F, 1.6, C['teja'])
    P.puerta(0, -F / 2, 0, 1.1, 2.1); P.ventana(-1.8, -F / 2, 2.2, .5, .6); P.ventana(1.8, -F / 2, 2.2, .5, .6)

# ---------- Galia ----------
def g_casa_larga(P, A, F, alto, tejado):
    zocalo(P, A, F, C['piedra2'])
    P.muro(0, 0, 0, A - 1, alto, F - 2, C['barro'], vigas=C['viga'])
    P.tejado(0, 0, alto, A - 1, F - 2, tejado, C['paja'], C['paja2'], vuelo=.9, filas=8)
    P.puerta(0, -F / 2 + 1, 0, 1.6, 2.4)

def g_foro(P, A, F):
    g_casa_larga(P, A, F, 3.4, 6.5)
    for x in (-2.5, 2.5): P.cilindro((x, -F / 2 + .4, 0), (x, -F / 2 + .4, 3.4), .25, .22, C['madera'], 8)
    P.caja((0, -F / 2 + .4, 3.3), (5.6, .3, .3), C['viga'])
    for x in (-A / 2 + .5, A / 2 - .5): P.cilindro((x, -F / 2 - .5, 0), (x, -F / 2 - .5, 6), .1, .08, C['madera'], 6)
    P.caja((A / 2 - .9, -F / 2 - .5, 5.3), (.8, .05, 1.2), C['rojo'])  # estandarte del caudillo

def g_cuartel(P, A, F):
    g_casa_larga(P, A, F, 2.8, 4.5)
    for i in range(3):
        x = -A / 2 + 1.5 + i * 1.2
        P.cilindro((x, -F / 2 - .4, 0), (x + .1, -F / 2 - .4, 2.2), .04, .04, C['madera'], 5)  # lanzas apoyadas
    P.caja((-A / 2 + 2.7, -F / 2 - .35, 1.4), (3, .1, .1), C['viga'])
    for x in (2.5, 3.6): P.cilindro((x, -F / 2 - .35, .9), (x, -F / 2 - .45, .9), .5, .5, C['madera'], 10)  # escudos

def g_establo(P, A, F):
    zocalo(P, A, F, C['piedra2'])
    for i in range(5):
        for y in (-1, 1): P.caja((-A / 2 + .5 + i * (A - 1) / 4, y * (F / 2 - .5), 1.3), (.3, .3, 2.6), C['madera'])
    P.muro(0, F / 2 - .5, 0, A - 1, 2.2, .3, C['barro'], vigas=C['viga'])
    P.tejado(0, 0, 2.6, A - 1, F - 1, 2.6, C['paja'], C['paja2'], vuelo=.6, filas=6)
    for x in (-3, 0, 3): P.esfera((x, 0, .1), (.9, .7, .7), C['heno'], 8, 5, 0)

def g_redonda(P, r, alto, tejado):
    P.cilindro((0, 0, -.8), (0, 0, .1), r + .3, r + .3, C['piedra2'], 14)
    P.cilindro((0, 0, 0), (0, 0, alto), r, r, C['barro'], 14)
    for i in range(10):
        a = 2 * math.pi * i / 10; P.caja((math.cos(a) * (r + .03), math.sin(a) * (r + .03), alto / 2), (.16, .16, alto), C['viga'])
    P.cono(0, 0, alto, r + .8, tejado, C['paja'], 14)
    P.puerta(0, -r + .05, 0, 1.2, 2)

def g_herreria(P, A, F):
    g_redonda(P, A / 2 - .6, 2.6, 4)
    P.caja((A / 2 - .8, F / 4, 1.2), (1.4, 1.4, 2.4), C['piedra2'])  # fragua
    P.cilindro((A / 2 - .8, F / 4, 2.4), (A / 2 - .8, F / 4, 5.4), .4, .3, C['piedra'], 8)
    P.caja((-1.2, -F / 2 - .3, .4), (.8, .4, .8), C['hierro']); P.caja((-1.2, -F / 2 - .3, .85), (1, .45, .14), C['hierro'])

def g_arena(P, A, F):
    P.anillo(0, 0, 0, A * .45, 1.8, 28, C['madera'], .45)
    for i in range(28):
        a = 2 * math.pi * (i + .5) / 28; P.caja((math.cos(a) * A * .45, math.sin(a) * A * .45, 1.2), (1.6, .12, .14), C['viga'])
    P.cilindro((0, 0, -.6), (0, 0, .06), A * .42, A * .42, C['arena'], 20)
    for a in (0, 2.1, 4.2): P.cilindro((math.cos(a) * 2.5, math.sin(a) * 2.5, 0), (math.cos(a) * 2.5, math.sin(a) * 2.5, 1.7), .15, .15, C['madera'], 6)

def g_templo(P, A, F):
    g_redonda(P, A / 2 - .5, 3, 6)
    P.anillo(0, 0, 0, F / 2 + 1.5, 2.6, 9, C['piedra2'], .8)  # piedras en corro
    P.cilindro((0, -F / 2 - 2, 0), (0, -F / 2 - 2, 4.5), .3, .22, C['madera'], 8)  # tótem
    P.esfera((0, -F / 2 - 2, 4.6), (.5, .4, .4), C['madera'], 8, 5)

def g_taberna(P, A, F):
    g_redonda(P, A / 2 - .7, 2.6, 4.2)
    for i in range(3): P.cilindro((A / 2 - .6 - i * .8, -F / 2 - .2, 0), (A / 2 - .6 - i * .8, -F / 2 - .2, 1), .36, .36, C['madera'], 10)  # toneles
    P.caja((-A / 2 + 1, -F / 2, .4), (1.8, .6, .8), C['madera'])

def g_taller(P, A, F):
    zocalo(P, A, F, C['piedra2'])
    for x in (-1, 1):
        for y in (-1, 1): P.caja((x * (A / 2 - .4), y * (F / 2 - .4), 1.6), (.35, .35, 3.2), C['madera'])
    P.tejado(0, 0, 3.2, A - .8, F - .8, 2.2, C['paja'], C['paja2'], vuelo=.6)
    P.muro(0, F / 2 - .4, 0, A - .8, 2, .3, C['barro'], vigas=C['viga'])
    for k, y in enumerate((-1.5, -.9, -1.2)): P.cilindro((-3, y, .3 + (k == 2) * .5), (2.5, y, .3 + (k == 2) * .5), .28, .28, C['madera'], 8)
    P.caja((2.8, 1.5, .4), (1.6, 1, .8), C['madera'])

def g_casa(P, A, F):
    g_redonda(P, A / 2 - .4, 2.2, 3.6)

RECETAS = {'roma': {'foro': r_foro, 'cuartel': r_cuartel, 'establo': r_establo, 'herreria': r_herreria, 'arena': r_arena, 'templo': r_templo, 'taberna': r_taberna, 'taller': r_taller, 'casa': r_casa},
           'galo': {'foro': g_foro, 'cuartel': g_cuartel, 'establo': g_establo, 'herreria': g_herreria, 'arena': g_arena, 'templo': g_templo, 'taberna': g_taberna, 'taller': g_taller, 'casa': g_casa}}

def hornear_oclusion(ob, suelo, fuerza=.7):
    """Oclusión de Cycles en los colores de vértice, con un suelo debajo para oscurecer los pies."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.render.bake.target = 'VERTEX_COLORS'
    for o in sc.objects: o.hide_render = o not in (ob, suelo)
    me = ob.data; base = me.color_attributes['Color']; ao = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT')
    me.materials.append(bpy.data.materials.get('hornear') or bpy.data.materials.new('hornear'))
    me.color_attributes.active_color = ao; sc.world = sc.world or bpy.data.worlds.new('w')
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='AO')
    for a, b in zip(base.data, ao.data):
        k = 1 - fuerza + fuerza * min(1, b.color[0] * 1.1); c = a.color; a.color = (c[0] * k, c[1] * k, c[2] * k, c[3])
    me.color_attributes.remove(me.color_attributes['ao']); me.color_attributes.active_color = me.color_attributes['Color']
    me.color_attributes.render_color_index = me.color_attributes.active_color_index; me.materials.clear()

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_plane_add(size=60); suelo = bpy.context.object
    obs = []
    for estilo, recetas in RECETAS.items():
        for tipo, receta in recetas.items():
            P = Obra(f'{estilo}_{tipo}', semilla=len(obs) + 1); A, F = TAM[tipo]
            receta(P, A, F)
            ob = P.objeto(liso=False)
            bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
            m = ob.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='tri')
            hornear_oclusion(ob, suelo); obs.append(ob)
            print(ob.name, len(ob.data.polygons), 'triángulos')
    bpy.data.objects.remove(suelo)
    crudo = os.path.join(RAIZ, 'capturas', 'edificios_crudo.glb'); final = os.path.join(RAIZ, 'public/models', 'edificios.glb')
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=crudo, use_selection=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='NONE')
    subprocess.run(['npx', '--yes', '@gltf-transform/cli@4', 'meshopt', crudo, final], check=True, cwd=RAIZ)
    print('exportado', final, os.path.getsize(final) // 1024, 'KB')
    lamina(obs)

def lamina(obs):
    """Las 18 piezas en dos filas (Roma arriba, Galia abajo), vistas desde delante y arriba."""
    sc = bpy.context.scene; mat = bpy.data.materials.new('vista'); mat.use_nodes = True; nt = mat.node_tree
    at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Color'; nt.links.new(at.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    for i, o in enumerate(obs):
        o.data.materials.append(mat); o.hide_render = False; o.location = ((i % 9 - 4) * 17, (i // 9) * 24, 0)
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, -.02)); sc.render.engine = 'CYCLES'; sc.cycles.samples = 24
    sc.render.resolution_x, sc.render.resolution_y = 1800, 640
    sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .6, 1)
    l = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); l.data.energy = 3.5; l.rotation_euler = (.8, .2, -.6); sc.collection.objects.link(l)
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = 158
    c.location = (0, -78, 52); c.rotation_euler = (math.radians(55), 0, 0); sc.collection.objects.link(c); sc.camera = c
    sc.render.filepath = os.path.join(RAIZ, 'capturas', 'edificios.png'); bpy.ops.render.render(write_still=True)

main()
