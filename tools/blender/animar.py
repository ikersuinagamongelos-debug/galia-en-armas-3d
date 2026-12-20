"""Prueba técnica: pasa captura de movimiento (BVH de CMU) al cuerpo humano reducido a 21 huesos.
Uso: .venv/bin/python tools/blender/animar.py  ->  public/models/soldado_prueba.glb
Funciones reutilizables: reducir(), leer_bvh(), poses(), crear_accion()."""
import bpy, os, sys
from mathutils import Matrix, Vector, Quaternion
sys.path.insert(0, os.path.dirname(__file__))
from cuerpo import crear_cuerpo, RAIZ

# hueso reducido: (hueso de MakeHuman del que sale, padre, articulaciones de CMU que dan su dirección)
H = {'pelvis': ('root', None, None), 'vientre': ('spine04', 'pelvis', None), 'pecho': ('spine02', 'vientre', None),
     'cuello': ('neck01', 'pecho', ('Neck', 'Head')), 'cabeza': ('head', 'cuello', None)}
for s, L in (('L', 'Left'), ('R', 'Right')):
    H |= {f'clavicula.{s}': (f'clavicle.{s}', 'pecho', None), f'brazo.{s}': (f'upperarm01.{s}', f'clavicula.{s}', (L + 'Arm', L + 'ForeArm')),
          f'antebrazo.{s}': (f'lowerarm01.{s}', f'brazo.{s}', (L + 'ForeArm', L + 'Hand')), f'mano.{s}': (f'wrist.{s}', f'antebrazo.{s}', None),
          f'muslo.{s}': (f'upperleg01.{s}', 'pelvis', (L + 'UpLeg', L + 'Leg')), f'pierna.{s}': (f'lowerleg01.{s}', f'muslo.{s}', (L + 'Leg', L + 'Foot')),
          f'pie.{s}': (f'foot.{s}', f'pierna.{s}', (L + 'Foot', L + 'ToeBase')), }

# huesos sin piel que siguen la posición de la mano pero giran con el pecho: lanzas, arcos y escudos no dan vueltas con la muñeca
ARMAS = {'arma.L': 'mano.L', 'arma.R': 'mano.R'}

def reducir(ob, ar, triangulos=3000):
    """Cambia el esqueleto de 163 huesos por el de H, suma los pesos y baja los triángulos."""
    ancla = {v[0]: k for k, v in H.items()}
    def destino(n):
        b = ar.data.bones[n]
        while b:
            if b.name in ancla: return ancla[b.name]
            b = b.parent
        return 'pelvis'
    cab = {k: ar.data.bones[v[0]].head_local.copy() for k, v in H.items()}
    hijo = {'pelvis': 'vientre', 'vientre': 'pecho', 'pecho': 'cuello', 'cuello': 'cabeza'}
    for s in 'LR': hijo |= {f'clavicula.{s}': f'brazo.{s}', f'brazo.{s}': f'antebrazo.{s}', f'antebrazo.{s}': f'mano.{s}', f'muslo.{s}': f'pierna.{s}', f'pierna.{s}': f'pie.{s}'}
    nuevo = bpy.data.objects.new('esq', bpy.data.armatures.new('esq')); bpy.context.collection.objects.link(nuevo)
    bpy.context.view_layer.objects.active = nuevo; bpy.ops.object.mode_set(mode='EDIT')
    for k in H:
        e = nuevo.data.edit_bones.new(k); e.head = cab[k]
        e.tail = cab[hijo[k]] if k in hijo else cab[k] + (Vector((0, -.14, -.05)) if 'pie' in k else Vector((0, 0, .2)) if k == 'cabeza' else (cab[k] - cab[H[k][1]]).normalized() * .12)
        e.roll = 0
    for k, v in H.items():
        if v[1]: nuevo.data.edit_bones[k].parent = nuevo.data.edit_bones[v[1]]
    for k, m in ARMAS.items():
        pm = nuevo.data.edit_bones[m]; e = nuevo.data.edit_bones.new(k); e.head = pm.head.lerp(pm.tail, .6); e.tail = e.head + Vector((0, 0, .1)); e.roll = 0; e.parent = pm
    bpy.ops.object.mode_set(mode='OBJECT')
    nom = {g.index: destino(g.name) for g in ob.vertex_groups}
    pesos = []
    for v in ob.data.vertices:
        d = {}
        for g in v.groups: d[nom[g.group]] = d.get(nom[g.group], 0) + g.weight
        pesos.append(d)
    ob.vertex_groups.clear(); gs = {k: ob.vertex_groups.new(name=k) for k in H}
    for i, d in enumerate(pesos):
        top = sorted(d.items(), key=lambda a: -a[1])[:4]; t = sum(w for _, w in top) or 1
        for k, w in top or [('pelvis', 1)]: gs[k].add([i], w / t, 'REPLACE')
    for m in list(ob.modifiers): ob.modifiers.remove(m)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    m = ob.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='tri')
    m = ob.modifiers.new('dec', 'DECIMATE'); m.ratio = triangulos / len(ob.data.polygons); bpy.ops.object.modifier_apply(modifier='dec')
    ob.parent = nuevo; ob.modifiers.new('esq', 'ARMATURE').object = nuevo
    bpy.data.objects.remove(ar); return nuevo

def leer_bvh(nombre, paso=4):
    """Lista de fotogramas {articulación: posición} a 120/paso por segundo, con Z hacia arriba."""
    bpy.ops.import_anim.bvh(filepath=os.path.join(RAIZ, 'fuentes/animacion', nombre + '.bvh'), global_scale=1)
    a = bpy.context.object; ini, fin = a.animation_data.action.frame_range; r = []
    for f in range(int(ini) + 1, int(fin) + 1, paso):
        bpy.context.scene.frame_set(f); r.append({b.name: (a.matrix_world @ b.head).copy() for b in a.pose.bones})
    bpy.data.objects.remove(a); return r

def base(x, arriba):
    x = x.normalized(); y = arriba.cross(x).normalized(); return Matrix((x, y, x.cross(y))).transposed()

def poses(fs, ar):
    """Giros locales de cada hueso y posición de la pelvis, sin desplazamiento horizontal."""
    B = {b.name: b.matrix_local.to_3x3() for b in ar.data.bones}; h = {b.name: b.head_local for b in ar.data.bones}; t = {b.name: b.tail_local for b in ar.data.bones}
    rp = base(h['muslo.L'] - h['muslo.R'], h['vientre'] - h['pelvis']).inverted(); rc = base(h['brazo.L'] - h['brazo.R'], h['cuello'] - h['pecho']).inverted()
    largo = (h['muslo.L'] - h['pie.L']).length / ((fs[0]['LeftUpLeg'] - fs[0]['LeftLeg']).length + (fs[0]['LeftLeg'] - fs[0]['LeftFoot']).length)
    # gira toda la toma para que el avance (o el frente) sea -Y, como el cuerpo
    d = fs[-1]['Hips'] - fs[0]['Hips']; d.z = 0; alt = sum(f['LeftUpLeg'].z for f in fs) / len(fs)
    if d.length < alt * .8: x = fs[0]['LeftUpLeg'] - fs[0]['RightUpLeg']; d = Vector((x.y, -x.x, 0))
    giro = Vector((d.x, d.y)).angle_signed(Vector((0, -1))); Z = Matrix.Rotation(-giro, 3, 'Z'); sal = []
    n = len(fs) - 1 or 1; suelo = min(min(f['LeftToeBase'].z, f['RightToeBase'].z) for f in fs)
    for i, f in enumerate(fs):
        p = {k: Z @ v for k, v in f.items()}; R = {}
        R['pelvis'] = base(p['LeftUpLeg'] - p['RightUpLeg'], p['Spine'] - p['Hips']) @ rp
        R['pecho'] = base(p['LeftArm'] - p['RightArm'], p['Neck'] - p['Spine']) @ rc
        R['vientre'] = R['pelvis'].to_quaternion().slerp(R['pecho'].to_quaternion(), .5).to_matrix(); loc = {}
        for k, (_, pa, dr) in H.items():
            if k not in R:
                q = R[pa]
                R[k] = (q @ (t[k] - h[k])).rotation_difference(p[dr[1]] - p[dr[0]]).to_matrix() @ q if dr else q.copy()
                if k == 'cuello': R[k] = Matrix.Rotation(.38, 3, R['pecho'] @ Vector((1, 0, 0))) @ R[k]  # el cuello de CMU apunta 22° más atrás que el del cuerpo
            P = R[pa] if pa else Matrix.Identity(3)
            loc[k] = (B[k].inverted() @ P.inverted() @ R[k] @ B[k]).to_quaternion()
        for k, m in ARMAS.items():
            if k in B: loc[k] = (B[k].inverted() @ R[m].inverted() @ R['pecho'] @ B[k]).to_quaternion()
        tr = Z @ (fs[0]['Hips'].lerp(fs[-1]['Hips'], i / n)); z = (p['Hips'].z - suelo) * largo
        sal.append((loc, Vector(((p['Hips'].x - tr.x) * largo, (p['Hips'].y - tr.y) * largo, z - h['pelvis'].z + .06))))
    return sal

def ciclo(ps, lo, hi):
    """Tramo que mejor se repite."""
    dif = lambda a, b: sum(1 - abs(a[0][k].dot(b[0][k])) for k in H)
    return min(((dif(ps[i], ps[i + n]) + dif(ps[i + 1], ps[i + n + 1]), i, n) for n in range(lo, hi) for i in range(2, len(ps) - n - 2, 2)), default=(0, 0, len(ps) - 1))[1:]

def crear_accion(ar, nombre, ps, fps=30):
    ar.animation_data_create(); ac = bpy.data.actions.new(nombre); ar.animation_data.action = ac
    ant = {}
    for i, (loc, pel) in enumerate(ps):
        for k, q in loc.items():
            if k in ant and ant[k].dot(q) < 0: q = -q
            ant[k] = q; b = ar.pose.bones[k]; b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = q; b.keyframe_insert('rotation_quaternion', frame=i)
        b = ar.pose.bones['pelvis']; b.location = b.bone.matrix_local.to_3x3().inverted() @ pel; b.keyframe_insert('location', frame=i)
    tk = ar.animation_data.nla_tracks.new(); tk.name = nombre; tk.strips.new(nombre, 0, ac); ar.animation_data.action = None; return ac

if __name__ == '__main__':
    import addon_utils
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('io_anim_bvh'); bpy.context.scene.render.fps = 30
    ob, ar = crear_cuerpo(); ar = reducir(ob, ar); m = bpy.data.materials.new('piel'); ob.data.materials.append(m)
    col = ob.data.color_attributes.new('Color', 'BYTE_COLOR', 'POINT'); tela = {'pelvis', 'vientre', 'pecho', 'clavicula.L', 'clavicula.R', 'brazo.L', 'brazo.R', 'muslo.L', 'muslo.R'}
    for v in ob.data.vertices:  # túnica provisional: el bloque 4 la cambia por equipo de verdad
        g = max(v.groups, key=lambda g: g.weight); n = ob.vertex_groups[g.group].name
        col.data[v.index].color = (.45, .04, .03, 1) if n in tela else (.16, .09, .05, 1) if 'pie.' in n else (.58, .33, .21, 1)
    for nombre, toma, tipo in (('andar', '02_01', 'ciclo'), ('correr', '02_03', 'ciclo'), ('espada', '02_07', 'golpe'), ('arco', '79_86', 'golpe'), ('caer', '90_16', 'caida')):
        fs = leer_bvh(toma)
        if tipo == 'ciclo':
            ps = poses(fs, ar); i, n = ciclo(ps, 14, 42); ps = poses(fs[i:i + n + 1], ar)
        elif tipo == 'golpe':  # 1,2 s alrededor del momento en que la mano va más rápida
            v = [(fs[i + 1]['RightHand'] - fs[i]['RightHand']).length for i in range(len(fs) - 1)]; c = max(range(20, len(v) - 20), key=lambda i: sum(v[i - 2:i + 3])); ps = poses(fs[max(0, c - 18):c + 18], ar)
        else:
            z = [f['Hips'].z for f in fs]; c = min(range(len(z)), key=lambda i: z[i]); ps = poses(fs[max(0, c - 40):c + 10], ar)
        crear_accion(ar, nombre, ps); print(nombre, toma, len(ps), 'fotogramas')
    os.makedirs(os.path.join(RAIZ, 'public/models'), exist_ok=True); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); ar.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(RAIZ, 'public/models/soldado_prueba.glb'), use_selection=True, export_animation_mode='NLA_TRACKS', export_vertex_color='ACTIVE', export_all_vertex_colors=True)
    print(len(ob.data.polygons), 'triángulos', len(ar.data.bones), 'huesos')
