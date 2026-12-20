"""Constructor de piezas modulares de construcción: una pieza = una malla, con materiales por cara y UV en metros.
Ejes: X = a lo largo de la pieza, Y = grosor con el lado de fuera hacia -Y, Z arriba. Origen en el centro del suelo."""
import bpy, bmesh, math
from mathutils import Matrix, Vector

MATS = ['sillar', 'piedra_lisa', 'enlosado', 'madera', 'hierro', 'teja', 'mortero', 'tablas', 'barro', 'paja', 'tronco']

class Kit:
    def __init__(s, nombre):
        s.nombre, s.bm = nombre, bmesh.new()

    def _mat(s, caras, mat):
        i = MATS.index(mat)
        for f in caras: f.material_index = i
        return caras

    def caja(s, c, tam, mat, bisel=0.0, giro=0.0):
        """Caja centrada en c. Con bisel, cantos redondeados de un segmento (dan brillo en las aristas)."""
        r = bmesh.ops.create_cube(s.bm, size=1)
        vs = r['verts']
        bmesh.ops.transform(s.bm, verts=vs, matrix=Matrix.Translation(c) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Diagonal((*tam, 1)))
        caras = s._mat(list({f for v in vs for f in v.link_faces}), mat)   # antes del bisel: las caras nuevas lo heredan
        if bisel:
            aristas = list({e for f in caras for e in f.edges})
            res = bmesh.ops.bevel(s.bm, geom=aristas + vs, offset=bisel, segments=1, affect='EDGES', profile=.5)
            caras = list({f for f in res['faces']} | {f for v in vs if v.is_valid for f in v.link_faces})
            caras = [f for f in caras if f.is_valid]
        return s._mat(caras, mat)

    def prisma(s, perfil, y0, y1, mat, mat_canto=None, eje='y'):
        """Extruye un perfil (x, z) cerrado, sin agujeros, de y0 a y1. Sirve para arcos y frontones.
        Con eje='x' el perfil es (y, z) y se extruye de x=y0 a x=y1 (taludes, tejados a dos aguas)."""
        p = (lambda u, v, w: (v, u, w)) if eje == 'x' else (lambda u, v, w: (u, v, w))
        a = [s.bm.verts.new(p(x, y0, z)) for x, z in perfil]
        b = [s.bm.verts.new(p(x, y1, z)) for x, z in perfil]
        n = len(perfil)
        caras = [s.bm.faces.new(list(reversed(a))), s.bm.faces.new(b)]
        cantos = [s.bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])) for i in range(n)]
        s._mat(caras, mat); s._mat(cantos, mat_canto or mat)
        return caras + cantos

    def cuña(s, p0, p1, p2, p3, y0, y1, mat):
        """Bloque de cuatro esquinas en el plano XZ (dovelas del arco)."""
        return s.prisma([p0, p1, p2, p3], y0, y1, mat)

    def cilindro(s, p0, p1, r, mat, seg=10, r2=None):
        """Cilindro de p0 a p1. Con r2 distinto es un cono (r2=0: punta de estaca)."""
        p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
        vs = bmesh.ops.create_cone(s.bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length)['verts']
        z = d.normalized(); x = Vector((1, 0, 0)) if abs(z.x) < .9 else Vector((0, 1, 0)); y = z.cross(x).normalized(); x = y.cross(z)
        m = Matrix((x, y, z)).transposed().to_4x4(); m.translation = (p0 + p1) / 2
        bmesh.ops.transform(s.bm, verts=vs, matrix=m)
        return s._mat(list({f for v in vs for f in v.link_faces}), mat)

    def piramide(s, c, lado_x, lado_y, alto, mat, vuelo=.4):
        """Tejado a cuatro aguas en punta, con el alero volado."""
        x, y = lado_x / 2 + vuelo, lado_y / 2 + vuelo
        base = [s.bm.verts.new((c[0] + a * x, c[1] + b * y, c[2])) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        cima = s.bm.verts.new((c[0], c[1], c[2] + alto))
        caras = [s.bm.faces.new((base[i], base[(i + 1) % 4], cima)) for i in range(4)]
        caras.append(s.bm.faces.new(list(reversed(base))))
        return s._mat(caras, mat)

    def objeto(s, coleccion, x=0.0):
        """Cierra la malla: quita duplicados, pone UV en metros (proyección por la cara dominante) y crea el objeto."""
        bmesh.ops.remove_doubles(s.bm, verts=s.bm.verts, dist=1e-4)
        bmesh.ops.recalc_face_normals(s.bm, faces=s.bm.faces)
        uv = s.bm.loops.layers.uv.new('UVMap')
        for f in s.bm.faces:
            n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
            for l in f.loops:
                p = l.vert.co
                l[uv].uv = (p.x, p.y) if ax == 2 else ((p.y, p.z) if ax == 0 else (p.x, p.z))
        me = bpy.data.meshes.new(s.nombre); s.bm.to_mesh(me); s.bm.free()
        for m in MATS: me.materials.append(material(m))
        for p in me.polygons: p.use_smooth = False
        ob = bpy.data.objects.new(s.nombre, me); coleccion.objects.link(ob); ob.location.x = x
        return ob

# ---------- Materiales procedurales (propios; se hornearán a texturas para el juego) ----------

def _nodos(nombre):
    m = bpy.data.materials.get(nombre)
    if m: return m, None, None
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    t = m.node_tree; t.nodes.clear()
    sal = t.nodes.new('ShaderNodeOutputMaterial'); bs = t.nodes.new('ShaderNodeBsdfPrincipled'); bs.location = (-250, 0)
    t.links.new(bs.outputs[0], sal.inputs[0])
    return m, t, bs

def _n(t, tipo, **op):
    n = t.nodes.new(tipo)
    for k, v in op.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n

def _uv(t, escala=1.0):
    tc = _n(t, 'ShaderNodeTexCoord'); mp = _n(t, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (escala,) * 3
    t.links.new(tc.outputs['UV'], mp.inputs[0]); return mp.outputs[0]

def _rampa(t, entrada, c0, c1):
    r = _n(t, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*c0, 1); r.color_ramp.elements[1].color = (*c1, 1)
    t.links.new(entrada, r.inputs[0]); return r.outputs[0]

def _relieve(t, bs, altura, fuerza=.4, distancia=.03):
    b = _n(t, 'ShaderNodeBump', Strength=fuerza, Distance=distancia); t.links.new(altura, b.inputs['Height']); t.links.new(b.outputs[0], bs.inputs['Normal'])

def _lin(h):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))

def _bloques(t, bs, ancho, alto, c0, c1, mortero, rugosidad=.85, junta=.012, desfase=.5):
    """Sillares o tablas: Brick Texture en metros, color que varía por pieza, juntas hundidas y grano fino."""
    v = _uv(t)
    br = _n(t, 'ShaderNodeTexBrick', offset=desfase, offset_frequency=2, Scale=1.0, **{'Mortar Size': junta, 'Mortar Smooth': .3, 'Brick Width': ancho, 'Row Height': alto, 'Bias': 0.0})
    br.inputs['Color1'].default_value = (*c0, 1); br.inputs['Color2'].default_value = (*c1, 1); br.inputs['Mortar'].default_value = (*mortero, 1)
    t.links.new(v, br.inputs['Vector'])
    ru = _n(t, 'ShaderNodeTexNoise', Scale=7.0, Detail=8.0, Roughness=.6); t.links.new(v, ru.inputs['Vector'])
    mix = _n(t, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY', Factor=.35)
    t.links.new(br.outputs['Color'], mix.inputs[6]); t.links.new(_rampa(t, ru.outputs['Fac'], (.75,) * 3, (1.1,) * 3), mix.inputs[7])
    t.links.new(mix.outputs[2], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = rugosidad
    alt = _n(t, 'ShaderNodeMath', operation='MULTIPLY_ADD'); alt.inputs[1].default_value = .15
    inv = _n(t, 'ShaderNodeMath', operation='SUBTRACT'); inv.inputs[0].default_value = 1
    t.links.new(br.outputs['Fac'], inv.inputs[1]); t.links.new(ru.outputs['Fac'], alt.inputs[0]); t.links.new(inv.outputs[0], alt.inputs[2])
    _relieve(t, bs, alt.outputs[0], .5)

def material(nombre):
    m, t, bs = _nodos(nombre)
    if t is None: return m
    if nombre == 'sillar':  # sillería de caliza: hiladas de 0,6 m, piezas de 1,2 m
        _bloques(t, bs, 1.2, .6, _lin('#b8ab92'), _lin('#9c8f78'), _lin('#6f665a'))
    elif nombre == 'piedra_lisa':  # molduras, cornisas, dovelas: piedra más clara y casi sin juntas
        _bloques(t, bs, 2.4, 1.2, _lin('#cfc3aa'), _lin('#bcb099'), _lin('#8f8573'), .75, .004)
    elif nombre == 'enlosado':  # suelo del adarve
        _bloques(t, bs, .9, .9, _lin('#8f8574'), _lin('#7a7162'), _lin('#4f493f'), .9, .02, .3)
    elif nombre == 'mortero':  # mampostería de piedra irregular (muros galos de piedra seca, cimientos)
        v = _uv(t); vo = _n(t, 'ShaderNodeTexVoronoi', Scale=2.2, feature='DISTANCE_TO_EDGE'); t.links.new(v, vo.inputs['Vector'])
        vc = _n(t, 'ShaderNodeTexVoronoi', Scale=2.2); t.links.new(v, vc.inputs['Vector'])
        t.links.new(_rampa(t, vc.outputs['Distance'], _lin('#7d7466'), _lin('#a59a86')), bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = .92
        _relieve(t, bs, _rampa(t, vo.outputs['Distance'], (0,) * 3, (1,) * 3), .8, .05)
    elif nombre in ('madera', 'tablas', 'tronco'):
        v = _uv(t, 1.0)
        if nombre == 'tablas':  # tablones de 25 cm
            _bloques(t, bs, 3.0, .25, _lin('#6b4a2c'), _lin('#58391f'), _lin('#2a1b10'), .8, .01, .0)
            return m
        sep = _n(t, 'ShaderNodeSeparateXYZ'); t.links.new(v, sep.inputs[0])
        com = _n(t, 'ShaderNodeCombineXYZ'); t.links.new(sep.outputs[0], com.inputs[0]); t.links.new(sep.outputs[1], com.inputs[1])
        mul = _n(t, 'ShaderNodeMath', operation='MULTIPLY'); mul.inputs[1].default_value = 12; t.links.new(sep.outputs[2], mul.inputs[0])
        vt = _n(t, 'ShaderNodeVectorMath', operation='MULTIPLY'); vt.inputs[1].default_value = (1, 12, 1); t.links.new(v, vt.inputs[0])
        ve = _n(t, 'ShaderNodeTexNoise', Scale=3.0, Detail=10.0, Distortion=1.5); t.links.new(vt.outputs[0], ve.inputs['Vector'])
        oscuro = '#4a321d' if nombre == 'madera' else '#3d2b1c'
        t.links.new(_rampa(t, ve.outputs['Fac'], _lin(oscuro), _lin('#7a5634')), bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = .82; _relieve(t, bs, ve.outputs['Fac'], .35)
    elif nombre == 'hierro':
        v = _uv(t); ru = _n(t, 'ShaderNodeTexNoise', Scale=14.0, Detail=6.0); t.links.new(v, ru.inputs['Vector'])
        t.links.new(_rampa(t, ru.outputs['Fac'], _lin('#2b2a28'), _lin('#55402f')), bs.inputs['Base Color'])
        bs.inputs['Metallic'].default_value = .85; bs.inputs['Roughness'].default_value = .55; _relieve(t, bs, ru.outputs['Fac'], .25)
    elif nombre == 'teja':  # tégulas e ímbrices: bandas onduladas a lo largo de la pendiente
        v = _uv(t); wa = _n(t, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='X', Scale=2.6, Distortion=0.0)
        t.links.new(v, wa.inputs['Vector']); br = _n(t, 'ShaderNodeTexBrick', offset=.5, Scale=1.0, **{'Brick Width': .4, 'Row Height': .45, 'Mortar Size': .01})
        br.inputs['Color1'].default_value = (*_lin('#a24f2d'), 1); br.inputs['Color2'].default_value = (*_lin('#86402a'), 1); br.inputs['Mortar'].default_value = (*_lin('#4a2416'), 1)
        t.links.new(v, br.inputs['Vector']); t.links.new(br.outputs['Color'], bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = .7; _relieve(t, bs, wa.outputs['Fac'], .6, .05)
    elif nombre == 'barro':  # enlucido de barro y cal
        v = _uv(t); ru = _n(t, 'ShaderNodeTexNoise', Scale=3.0, Detail=12.0, Roughness=.65); t.links.new(v, ru.inputs['Vector'])
        t.links.new(_rampa(t, ru.outputs['Fac'], _lin('#8f7656'), _lin('#b59c78')), bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = .95; _relieve(t, bs, ru.outputs['Fac'], .3)
    elif nombre == 'paja':
        v = _uv(t); vt = _n(t, 'ShaderNodeVectorMath', operation='MULTIPLY'); vt.inputs[1].default_value = (30, 2, 30); t.links.new(v, vt.inputs[0])
        ru = _n(t, 'ShaderNodeTexNoise', Scale=4.0, Detail=10.0); t.links.new(vt.outputs[0], ru.inputs['Vector'])
        t.links.new(_rampa(t, ru.outputs['Fac'], _lin('#7a6233'), _lin('#c0a35e')), bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = 1.0; _relieve(t, bs, ru.outputs['Fac'], .8)
    return m
