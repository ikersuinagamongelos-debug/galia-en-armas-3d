"""Constructor de piezas de equipo con bmesh: cascos, escudos, armas, capas. Todo en metros.
Cada vértice lleva color RGBA: la A dice el material (PLANO, EQUIPO = color del bando, METAL)."""
import bpy, bmesh, math, random
from mathutils import Matrix, Vector

PLANO, EQUIPO, METAL = 0.0, 0.5, 1.0

def rgb(h, a=PLANO):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (a,)

def ejes(z, x=None, origen=(0, 0, 0)):
    """Matriz con el eje Z local hacia z y el X lo más parecido a x."""
    z = Vector(z).normalized(); x = Vector(x or ((1, 0, 0) if abs(z.x) < .9 else (0, 1, 0)))
    y = z.cross(x).normalized(); x = y.cross(z)
    m = Matrix((x, y, z)).transposed().to_4x4(); m.translation = origen; return m

class Pieza:
    def __init__(s, nombre, semilla=1):
        s.nombre, s.bm, s.r, s.M = nombre, bmesh.new(), random.Random(semilla), Matrix.Identity(4)
        s.capa = s.bm.verts.layers.float_color.new('Color')

    def _pinta(s, vs, c, ruido=.06):
        for v in vs:
            col = c(v.co) if callable(c) else c; k = 1 + s.r.uniform(-ruido, ruido)
            v[s.capa] = (col[0] * k, col[1] * k, col[2] * k, col[3])
        return vs

    def _pon(s, vs, local):
        bmesh.ops.transform(s.bm, matrix=s.M @ local, verts=vs); return vs

    def caja(s, c, tam, color, giro=None):
        vs = bmesh.ops.create_cube(s.bm, size=1)['verts']
        local = Matrix.Translation(c) @ (giro or Matrix.Identity(4)) @ Matrix.Diagonal((*tam, 1))
        return s._pinta(s._pon(vs, local), color)

    def cilindro(s, p0, p1, r0, r1, color, seg=8, tapas=True):
        p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
        vs = bmesh.ops.create_cone(s.bm, cap_ends=tapas, segments=seg, radius1=r0, radius2=r1, depth=d.length)['verts']
        return s._pinta(s._pon(vs, ejes(d, origen=(p0 + p1) / 2)), color)

    def esfera(s, c, radios, color, seg=10, anillos=6, zmin=-2.0):
        """Elipsoide; zmin (de -1 a 1) corta la parte de abajo para hacer cúpulas."""
        r = bmesh.ops.create_uvsphere(s.bm, u_segments=seg, v_segments=anillos, radius=1)['verts']
        fuera = [v for v in r if v.co.z < zmin - 1e-4]
        if fuera: bmesh.ops.delete(s.bm, geom=fuera, context='VERTS')
        vs = [v for v in r if v.is_valid]
        return s._pinta(s._pon(vs, Matrix.Translation(c) @ Matrix.Diagonal((*radios, 1))), color)

    def placa(s, f, nu, nv, grosor, color, cerrar_u=False):
        """Superficie f(u, v) -> punto, con grosor hacia atrás y canto. color(u, v, cara) -> RGBA; cara 0 delante, 1 detrás y canto."""
        bm = s.bm; fu = nu if cerrar_u else nu + 1; caras = []
        def punto(u, v):
            p = Vector(f(u, v)); e = 1e-3
            du = Vector(f(min(u + e, 1), v)) - Vector(f(max(u - e, 0), v)); dv = Vector(f(u, min(v + e, 1))) - Vector(f(u, max(v - e, 0)))
            return p, du.cross(dv).normalized()
        capas = []
        for lado in (0, 1):
            fila = []
            for j in range(nv + 1):
                for i in range(fu):
                    u, v = i / nu, j / nv; p, n = punto(u, v)
                    w = bm.verts.new(p - n * grosor * lado if lado else p); w[s.capa] = color(u, v, lado); fila.append(w)
            capas.append(fila)
        idx = lambda i, j: j * fu + (i % fu)
        for j in range(nv):
            for i in range(nu if cerrar_u else nu):
                q = [idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)]
                caras.append(bm.faces.new([capas[0][k] for k in q]))
                caras.append(bm.faces.new([capas[1][k] for k in reversed(q)]))
        borde = [] if cerrar_u else [idx(i, 0) for i in range(nu)] + [idx(nu, j) for j in range(nv)] + [idx(i, nv) for i in range(nu, 0, -1)] + [idx(0, j) for j in range(nv, 0, -1)]
        for a, b in zip(borde, borde[1:] + borde[:1]):
            caras.append(bm.faces.new([capas[0][b], capas[0][a], capas[1][a], capas[1][b]]))
        vs = capas[0] + capas[1]
        bmesh.ops.transform(bm, matrix=s.M, verts=vs); return vs

    def objeto(s, hueso=None, liso=True):
        me = bpy.data.meshes.new(s.nombre)
        s.bm.to_mesh(me); s.bm.free()
        if liso: me.shade_smooth()
        ob = bpy.data.objects.new(s.nombre, me); bpy.context.collection.objects.link(ob)
        if hueso:
            g = ob.vertex_groups.new(name=hueso); g.add(list(range(len(me.vertices))), 1.0, 'REPLACE')
        return ob

def pegar(ob, ar, hueso, accion=None, fotograma=0):
    """La pieza se colocó sobre la pose 'accion' en 'fotograma'; se pasa a la pose de reposo y se ata al hueso."""
    if accion:
        ar.animation_data.action = bpy.data.actions[accion]; bpy.context.scene.frame_set(fotograma)
    if accion:
        pb = ar.pose.bones[hueso]; D = pb.matrix @ pb.bone.matrix_local.inverted()
        ob.data.transform(D.inverted()); ar.animation_data.action = None; bpy.context.scene.frame_set(0)
    ob.vertex_groups.clear(); g = ob.vertex_groups.new(name=hueso); g.add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
    return ob

def marco(ar, hueso, accion, fotograma, delante=(0, -1, 0), avance=.07):
    """Matriz de mundo en la palma: Z hacia 'delante' (quitando la parte a lo largo del antebrazo), Y a lo largo del hueso."""
    ar.animation_data.action = bpy.data.actions[accion]; bpy.context.scene.frame_set(fotograma)
    P = ar.matrix_world @ ar.pose.bones[hueso].matrix; y = P.col[1].xyz.normalized(); o = P.translation + y * avance
    d = Vector(delante); z = (d - y * d.dot(y)).normalized()
    ar.animation_data.action = None; bpy.context.scene.frame_set(0)
    return ejes(z, y, o)
