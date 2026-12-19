"""Cuerpo humano base con esqueleto y pesos, a partir de fuentes/cuerpo (CC0).
Uso: .venv/bin/python tools/blender/cuerpo.py   ->  capturas/cuerpo_base.glb y capturas/cuerpo.png
Otros scripts pueden importar crear_cuerpo() y vestirlo."""
import bpy, json, math, os, sys
from mathutils import Vector
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
F = os.path.join(RAIZ, 'fuentes', 'cuerpo')
E = 0.1  # MakeHuman trabaja en decímetros

def leer_obj():
    v, caras, g = [], {}, ''
    for l in open(os.path.join(F, 'base.obj')):
        if l.startswith('v '): v.append(Vector(map(float, l.split()[1:4])))
        elif l.startswith('g '): g = l.split()[1]
        elif l.startswith('f '): caras.setdefault(g, []).append([int(p.split('/')[0]) - 1 for p in l.split()[1:]])
    return v, caras

def aplicar(v, archivo, k):
    for l in open(os.path.join(F, 'formas', archivo)):
        if l[0] != '#' and l.strip():
            i, x, y, z = l.split(); v[int(i)] += Vector((float(x), float(y), float(z))) * k

def crear_cuerpo(musculo=0.7, grupos=('body',)):
    """Devuelve (malla, esqueleto). Con grupos=('body','helper-skirt') o 'helper-tights' sale también la base para la ropa."""
    v, caras = leer_obj()
    aplicar(v, 'caucasian-male-young.target', 1)
    aplicar(v, 'universal-male-young-averagemuscle-averageweight.target', 1 - musculo)
    aplicar(v, 'universal-male-young-maxmuscle-averageweight.target', musculo)
    suelo = min(v[i].y for f in caras['body'] for i in f)
    p = [Vector((a.x, -a.z, a.y - suelo)) * E for a in v]
    fs = [f for g in grupos for f in caras[g]]
    usados = sorted({i for f in fs for i in f}); m = {a: b for b, a in enumerate(usados)}
    me = bpy.data.meshes.new('cuerpo'); me.from_pydata([p[i] for i in usados], [], [[m[i] for i in f] for f in fs]); me.shade_smooth()
    ob = bpy.data.objects.new('cuerpo', me); bpy.context.collection.objects.link(ob)
    s = json.load(open(os.path.join(F, 'default.mhskel')))
    j = {n: sum((p[i] for i in l), Vector()) / len(l) for n, l in s['joints'].items()}
    ar = bpy.data.objects.new('esqueleto', bpy.data.armatures.new('esqueleto')); bpy.context.collection.objects.link(ar)
    bpy.context.view_layer.objects.active = ar; bpy.ops.object.mode_set(mode='EDIT')
    for n, b in s['bones'].items():
        e = ar.data.edit_bones.new(n); e.head, e.tail = j[b['head']], j[b['tail']]
        if (e.tail - e.head).length < 1e-4: e.tail = e.head + Vector((0, 0, .01))
    for n, b in s['bones'].items():
        if b.get('parent'): ar.data.edit_bones[n].parent = ar.data.edit_bones[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    for n, l in json.load(open(os.path.join(F, 'default_weights.mhw')))['weights'].items():
        g = ob.vertex_groups.new(name=n)
        for i, w in l:
            if i in m: g.add([m[i]], w, 'REPLACE')
    ob.parent = ar; ob.modifiers.new('esqueleto', 'ARMATURE').object = ar
    return ob, ar

if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ob, ar = crear_cuerpo()
    mat = bpy.data.materials.new('piel'); mat.use_nodes = True
    b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.55, .33, .22, 1); b.inputs['Roughness'].default_value = .55
    ob.data.materials.append(mat)
    print('altura', round(max(x.co.z for x in ob.data.vertices), 2), 'm ·', len(ob.data.polygons), 'caras ·', len(ar.data.bones), 'huesos')
    os.makedirs(os.path.join(RAIZ, 'capturas'), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(RAIZ, 'capturas/cuerpo_base.glb'))
    for n in ('upperarm01.L', 'upperarm01.R'):  # prueba de deformación: baja los brazos
        pb = ar.pose.bones[n]; pb.rotation_mode = 'XYZ'; M = pb.bone.matrix_local.to_3x3(); s = 1 if n.endswith('L') else -1
        from mathutils import Matrix
        pb.rotation_quaternion = (M.inverted() @ Matrix.Rotation(math.radians(38 * s), 3, 'Y') @ M).to_quaternion(); pb.rotation_mode = 'QUATERNION'
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x, sc.render.resolution_y = 600, 800
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .5, 1)
    l = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); l.data.energy = 4; l.rotation_euler = (.9, .2, -.6); sc.collection.objects.link(l)
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); c.location = (2.2, -4.2, 1.2); c.data.lens = 55
    c.rotation_euler = (Vector((0, 0, .92)) - c.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(c); sc.camera = c
    sc.render.filepath = os.path.join(RAIZ, 'capturas/cuerpo.png'); bpy.ops.render.render(write_still=True)
