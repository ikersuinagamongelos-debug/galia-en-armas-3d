"""Lo común a equipo_roma.py y equipo_galos.py: cuerpo, pintura, ropa holgada, oclusión, niveles de detalle, exportar y lámina.
Una receta es una función (figura, esqueleto) que pinta el cuerpo y le junta piezas."""
import bpy, math, os, subprocess, sys
import addon_utils
from mathutils import Vector, kdtree
sys.path.insert(0, os.path.dirname(__file__))
from cuerpo import crear_cuerpo, RAIZ
from animar import reducir
from clips import hacer_clips
from piezas import Pieza, PLANO, EQUIPO, METAL, rgb

BRAZOS = ('brazo', 'antebrazo', 'mano')
NIVELES = (900, 250)  # triángulos de los niveles 1 y 2; el 0 sale de la receta (unos 3.000)

def nuevo():
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('io_anim_bvh'); bpy.context.scene.render.fps = 30
    ob, ar = crear_cuerpo(); ar = reducir(ob, ar, 2300); ob.name = 'plantilla'; ob.hide_render = True
    hacer_clips(ar); return ob, ar

def dominante(ob):
    nom = {g.index: g.name for g in ob.vertex_groups}
    return [nom[max(v.groups, key=lambda g: g.weight).group] if v.groups else 'pelvis' for v in ob.data.vertices]

def ruido(p, f=9.0):
    """Ruido suave y repetible según la posición, entre -1 y 1."""
    return (math.sin(p.x * f * 1.7 + p.z * f * .9) * math.sin(p.y * f * 2.3 - p.z * f * 1.3) + math.sin((p.x + p.y + p.z) * f * 3.1) * .4) / 1.4

def figura(plantilla, ar, nombre, pinta):
    """Copia del cuerpo pintada con pinta(posición, hueso dominante) -> RGBA."""
    ob = plantilla.copy(); ob.data = plantilla.data.copy(); ob.name = nombre; ob.hide_render = False
    bpy.context.collection.objects.link(ob); ob.modifiers[0].object = ar
    me = ob.data; col = me.color_attributes.get('Color') or me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for v, h in zip(me.vertices, dominante(ob)):
        c = pinta(v.co, h); k = 1 + ruido(v.co) * .07
        col.data[v.index].color = (c[0] * k, c[1] * k, c[2] * k, c[3])
    me.color_attributes.active_color = col
    return ob

def caja_hueso(cuerpo, huesos):
    """Esquinas (mínima, máxima) de los vértices cuyo hueso dominante está en 'huesos'."""
    ps = [v.co for v, h in zip(cuerpo.data.vertices, dominante(cuerpo)) if h in huesos]
    return Vector([min(p[i] for p in ps) for i in range(3)]), Vector([max(p[i] for p in ps) for i in range(3)])

def pinta_cabeza(cab, piel, pelo, bigote=None, barba=None):
    """Función (p) -> color para cabeza y cuello: pelo arriba y detrás, cara delante; bigote o barba si se dan."""
    a, b = cab; c = (a + b) / 2; h = b.z - a.z
    def f(p):
        t = (p.z - a.z) / h; fr = (c.y - p.y) / ((b.y - a.y) / 2)  # fr > 0 delante
        if t > .78 or (fr < -.1 and t > .38) or (abs(p.x - c.x) > (b.x - a.x) * .42 and t > .6 and fr < .3): return pelo
        if barba and fr > .1 and t < .4 and t > .08: return barba
        if bigote and fr > .45 and .27 < t < .37: return bigote
        return piel
    return f

def pesos_cercanos(ob, cuerpo, permitidos, k=4):
    """Pesos de cada vértice de ob copiados de los vértices del cuerpo más cercanos (solo de los huesos permitidos)."""
    dom = dominante(cuerpo); nom = {g.index: g.name for g in cuerpo.vertex_groups}
    src = [v for v, h in zip(cuerpo.data.vertices, dom) if h.split('.')[0] in permitidos]
    kd = kdtree.KDTree(len(src))
    for i, v in enumerate(src): kd.insert(v.co, i)
    kd.balance(); ob.vertex_groups.clear(); gs = {}
    for v in ob.data.vertices:
        d = {}
        for co, i, dist in kd.find_n(v.co, k):
            w = 1 / (dist + .01)
            for g in src[i].groups: d[nom[g.group]] = d.get(nom[g.group], 0) + g.weight * w
        top = sorted(d.items(), key=lambda a: -a[1])[:4]; t = sum(w for _, w in top)
        for n, w in top:
            if n not in gs: gs[n] = ob.vertex_groups.new(name=n)
            gs[n].add([v.index], w / t, 'REPLACE')
    return ob

def perfil(cuerpo, z, sectores=16):
    """Distancia del eje del tronco a la piel, por sectores de ángulo, a la altura z (sin brazos)."""
    dom = dominante(cuerpo); r = [0.0] * sectores
    for v, h in zip(cuerpo.data.vertices, dom):
        if abs(v.co.z - z) < .04 and h.split('.')[0] not in BRAZOS + ('clavicula',):
            a = math.atan2(v.co.y - .02, v.co.x) % (2 * math.pi); i = int(a / (2 * math.pi) * sectores) % sectores
            r[i] = max(r[i], math.hypot(v.co.x, v.co.y - .02))
    m = max(r) or .15
    return [x or m for x in r]

def falda(cuerpo, z0, z1, vuelo, color, nombre='falda', seg=16, filas=5):
    """Faldón que cuelga de z0 a z1 y se abre 'vuelo' metros. color(u, v, cara) con u alrededor y v hacia abajo."""
    p = perfil(cuerpo, z0 - .02, seg)
    def f(u, v):
        u = 1 - u; a = u * 2 * math.pi; i = int(u * seg) % seg; j = (i + 1) % seg; t = u * seg - int(u * seg)
        r = p[i] * (1 - t) + p[j] * t + .018 + vuelo * v ** 1.3
        return (math.cos(a) * r, .02 + math.sin(a) * r * .95, z0 + (z1 - z0) * v)
    pz = Pieza(nombre); pz.placa(f, seg, filas, .012, color, cerrar_u=True)
    return pesos_cercanos(pz.objeto(), cuerpo, ('pelvis', 'vientre', 'muslo', 'pierna'))

def capa(cuerpo, z0, z1, ancho, color, nombre='capa'):
    """Capa por la espalda, de los hombros (z0) a z1, rígida con el tronco."""
    def f(u, v):
        x = (u - .5) * (ancho * .75 + ancho * .35 * v); z = z0 + (z1 - z0) * v
        return (x, .13 + .1 * v + .05 * (1 - math.cos((u - .5) * math.pi)) - .06 * (1 - v) ** 3, z)
    pz = Pieza(nombre); pz.placa(f, 6, 6, .012, color); ob = pz.objeto()
    ob.vertex_groups.clear(); g1, g2, g3 = (ob.vertex_groups.new(name=n) for n in ('pecho', 'vientre', 'pelvis'))
    for v in ob.data.vertices:
        t = max(0, min(1, (z0 - v.co.z) / (z0 - z1)))
        g1.add([v.index], max(0, 1 - t * 1.6), 'REPLACE'); g2.add([v.index], max(0, 1 - abs(t - .6) * 2.5), 'REPLACE'); g3.add([v.index], max(0, t * 1.4 - .6), 'REPLACE')
    return ob

def juntar(ob, piezas):
    bpy.ops.object.select_all(action='DESELECT')
    for p in piezas: p.select_set(True)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.join(); return ob

def oclusion(ob, fuerza=.75):
    """Hornea oclusión ambiental en los colores de vértice para que no queden planos."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.render.bake.target = 'VERTEX_COLORS'
    otros = [o for o in sc.objects if o.type == 'MESH' and o != ob and not o.hide_render]
    for o in otros: o.hide_render = True
    me = ob.data; base = me.color_attributes['Color']; ao = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT')
    if not me.materials: me.materials.append(bpy.data.materials.get('hornear') or bpy.data.materials.new('hornear'))
    me.color_attributes.active_color = ao; sc.world = sc.world or bpy.data.worlds.new('w')
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    arm = ob.modifiers[0]; arm.show_render = arm.show_viewport = False  # en reposo, con los brazos separados del cuerpo
    bpy.ops.object.bake(type='AO'); arm.show_render = arm.show_viewport = True
    for a, b in zip(base.data, ao.data):
        k = 1 - fuerza + fuerza * min(1, b.color[0] * 1.15); c = a.color; a.color = (c[0] * k, c[1] * k, c[2] * k, c[3])
    me.color_attributes.remove(me.color_attributes['ao']); me.color_attributes.active_color = me.color_attributes['Color']
    for o in otros: o.hide_render = False

def niveles(ob):
    """Copias con menos triángulos: nombre_1 y nombre_2."""
    sal = []
    for n, tri in enumerate(NIVELES, 1):
        c = ob.copy(); c.data = ob.data.copy(); c.name = f'{ob.name[:-2]}_{n}'; bpy.context.collection.objects.link(c)
        bpy.ops.object.select_all(action='DESELECT'); c.select_set(True); bpy.context.view_layer.objects.active = c
        m = c.modifiers.new('dec', 'DECIMATE'); m.ratio = tri / len(c.data.polygons); bpy.ops.object.modifier_move_to_index(modifier='dec', index=0)
        bpy.ops.object.modifier_apply(modifier='dec'); sal.append(c)
    return sal

def triangular(ob):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_move_to_index(modifier='tri', index=0); bpy.ops.object.modifier_apply(modifier='tri')

def exportar(ar, objetos, nombre):
    """GLB con todos los niveles y las animaciones; luego cuantiza y comprime con gltf-transform (meshopt)."""
    crudo = os.path.join(RAIZ, 'capturas', nombre + '_crudo.glb'); final = os.path.join(RAIZ, 'public/models', nombre + '.glb')
    os.makedirs(os.path.dirname(crudo), exist_ok=True); bpy.ops.object.select_all(action='DESELECT')
    for o in objetos + [ar]: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=crudo, use_selection=True, export_animation_mode='NLA_TRACKS', export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False, export_materials='NONE')
    subprocess.run(['npx', '--yes', '@gltf-transform/cli@4', 'meshopt', crudo, final, '--quantization-volume', 'scene'], check=True, cwd=RAIZ)
    print('exportado', final, os.path.getsize(final) // 1024, 'KB')

def material_vista(equipo):
    """Material de Blender que lee los colores igual que el juego: A=0.5 se tiñe del bando, A=1 es metal."""
    m = bpy.data.materials.new('vista'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Color'
    eq = nt.nodes.new('ShaderNodeMath'); eq.operation = 'COMPARE'; eq.inputs[1].default_value = .5; eq.inputs[2].default_value = .2
    me = nt.nodes.new('ShaderNodeMath'); me.operation = 'GREATER_THAN'; me.inputs[1].default_value = .75
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[7].default_value = (*equipo, 1)
    rg = nt.nodes.new('ShaderNodeMapRange'); rg.inputs[3].default_value = .8; rg.inputs[4].default_value = .38
    nt.links.new(at.outputs['Alpha'], eq.inputs[0]); nt.links.new(at.outputs['Alpha'], me.inputs[0]); nt.links.new(eq.outputs[0], mx.inputs[0])
    nt.links.new(at.outputs['Color'], mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); nt.links.new(me.outputs[0], b.inputs['Metallic'])
    nt.links.new(me.outputs[0], rg.inputs[0]); nt.links.new(rg.outputs[0], b.inputs['Roughness'])
    return m

ATAQUE = {'infanteria': 'espada', 'lancero': 'lanza', 'elite': 'espada', 'arquero': 'arco', 'sanador': 'espada', 'heroe': 'espada', 'campesino': 'espada', 'mula': 'andar'}

def posar(a, accion, fotograma):
    """Deja el esqueleto 'a' quieto en un fotograma de una acción (sin NLA)."""
    sc = bpy.context.scene; a.animation_data.use_nla = True; a.animation_data.action = bpy.data.actions[accion]; sc.frame_set(fotograma)
    v = {b.name: (b.rotation_quaternion.copy(), b.location.copy()) for b in a.pose.bones}
    a.animation_data.action = None; a.animation_data.use_nla = False
    for b in a.pose.bones: b.rotation_quaternion, b.location = v[b.name]

def lamina(ar, figuras, nombre, equipo, ataque=ATAQUE):
    """Render de Cycles: fila de frente, de lado y atacando, en pose de quieto. Sale en capturas/<nombre>.png"""
    sc = bpy.context.scene; mat = material_vista(equipo); tmp = []; n = len(figuras)
    for i, f in enumerate(figuras):
        tipo = f.name[:-2]; acc = ataque.get(tipo, 'espada')
        for fila, (giro, accion, fr) in enumerate(((0, 'quieto', 8), (math.pi / 2, 'quieto', 8), (-.5, acc, int(bpy.data.actions[acc].frame_range[1] * .45)))):
            a = ar.copy(); a.data = ar.data; sc.collection.objects.link(a); a.location = ((i - (n - 1) / 2) * 1.6, 0, (2 - fila) * 2.25)
            a.rotation_euler.z = giro; posar(a, accion, fr)
            o = f.copy(); o.data = f.data.copy(); o.data.materials.clear(); o.data.materials.append(mat); o.parent = a
            o.modifiers[0].object = a; sc.collection.objects.link(o); tmp += [a, o]
    for o in sc.objects:
        if o.type == 'MESH' and o not in tmp: o.hide_render = True
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x, sc.render.resolution_y = 1600, 1250
    sc.world = bpy.data.worlds.new('cielo'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.42, .45, .5, 1)
    l = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); l.data.energy = 3.5; l.rotation_euler = (.85, .15, -.5); sc.collection.objects.link(l)
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = n * 1.6 + .4
    c.location = (0, -12, 3.35); c.rotation_euler = (math.radians(90), 0, 0); sc.collection.objects.link(c); sc.camera = c
    sc.render.filepath = os.path.join(RAIZ, 'capturas', nombre + '.png'); bpy.ops.render.render(write_still=True)
    for o in tmp + [l, c]: bpy.data.objects.remove(o)

def construir(nombre, recetas, equipo, ataque=ATAQUE):
    """recetas: {tipo: receta}. Exporta public/models/<nombre>.glb con tipo_0, tipo_1, tipo_2 y saca capturas/<nombre>.png"""
    plantilla, ar = nuevo(); figuras, todas = [], []
    for tipo, receta in recetas.items():
        f = receta(plantilla, ar); f.name = tipo + '_0'; triangular(f); oclusion(f)
        print(tipo, len(f.data.polygons), 'triángulos'); figuras.append(f); todas += [f] + niveles(f)
    bpy.data.objects.remove(plantilla); exportar(ar, todas, nombre); lamina(ar, figuras, nombre, equipo, ataque)
