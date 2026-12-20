"""FERA — procedural 3D burger assets built for Blender 4.5 LTS.

Every ingredient is generated from code (no external model downloads) with organic
displacement, clean topology, UVs, per-vertex tinting and placeholder materials
that are replaced at runtime by rich PBR materials in Three.js.

Run:
    .tools/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/blender/build_models.py
Outputs GLB files into public/models/.
"""
import bpy
import bmesh
import math
import os
import random
import numpy as np
from mathutils import Vector, Matrix, Euler

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "models")
os.makedirs(OUT, exist_ok=True)

TAU = math.pi * 2
rng = np.random.default_rng(7)


# ============================================================================
# scene + mesh plumbing
# ============================================================================
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


MAT_COLORS = {
    "bun_crust": (0.72, 0.42, 0.16, 1),
    "bun_crumb": (0.93, 0.8, 0.55, 1),
    "sesame": (0.9, 0.8, 0.6, 1),
    "patty": (0.3, 0.15, 0.08, 1),
    "cheese": (0.98, 0.63, 0.1, 1),
    "bacon": (0.5, 0.2, 0.1, 1),
    "pickle": (0.6, 0.7, 0.3, 1),
    "onion": (0.88, 0.78, 0.86, 1),
    "tomato": (0.92, 0.3, 0.2, 1),
    "lettuce": (0.4, 0.62, 0.2, 1),
    "ketchup": (0.72, 0.08, 0.06, 1),
    "mayo": (0.95, 0.92, 0.85, 1),
    "mustard": (0.9, 0.64, 0.06, 1),
    "fry": (0.9, 0.62, 0.2, 1),
    "cup_label": (0.85, 0.2, 0.15, 1),
    "cup_inner": (0.93, 0.89, 0.82, 1),
    "cola": (0.12, 0.05, 0.03, 1),
    "ice": (0.85, 0.93, 0.96, 1),
    "straw": (0.86, 0.2, 0.14, 1),
}


def get_mat(name):
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        col = MAT_COLORS.get(name, (0.8, 0.8, 0.8, 1))
        bsdf.inputs["Base Color"].default_value = col
        bsdf.inputs["Roughness"].default_value = 0.45
    return mat


def recalc_normals(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def apply_modifier(obj, mod):
    bpy.context.view_layer.objects.active = obj
    for o in bpy.context.selected_objects:
        o.select_set(False)
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=mod.name)


class MB:
    """Accumulates geometry blocks (verts/faces/uvs/colors/materials) into one mesh."""

    def __init__(self, name):
        self.name = name
        self.v = []
        self.f = []
        self.luv = []
        self.fmat = []
        self.vcol = []
        self.mat_names = []

    def add(self, verts, faces, face_uvs, mat_names, colors=None):
        off = len(self.v)
        for p in verts:
            self.v.append((float(p[0]), float(p[1]), float(p[2])))
        if colors is None:
            self.vcol.extend([(1.0, 1.0, 1.0, 1.0)] * len(verts))
        else:
            for c in colors:
                self.vcol.append((float(c[0]), float(c[1]), float(c[2]), 1.0))
        for f, uv, mn in zip(faces, face_uvs, mat_names):
            self.f.append(tuple(int(i) + off for i in f))
            self.luv.extend((float(a), float(b)) for a, b in uv)
            if mn not in self.mat_names:
                self.mat_names.append(mn)
            self.fmat.append(self.mat_names.index(mn))

    def build(self, recalc=False, smooth=True):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.v, [], self.f)
        mesh.update()
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        for mn in self.mat_names:
            mesh.materials.append(get_mat(mn))
        mesh.polygons.foreach_set("material_index", self.fmat)
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(self.f))
        uv = mesh.uv_layers.new(name="UVMap")
        flat = [x for pair in self.luv for x in pair]
        uv.data.foreach_set("uv", flat)
        col = mesh.color_attributes.new(name="Color", type='FLOAT_COLOR', domain='POINT')
        col.data.foreach_set("color", [x for c in self.vcol for x in c])
        mesh.color_attributes.active_color = col
        mesh.update()
        if recalc:
            recalc_normals(obj)
        return obj


def export_glb(name, objects):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in objects:
        o.hide_set(False)
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    path = os.path.join(OUT, name)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_animations=False,
        export_skins=False,
        export_morph=False,
        export_cameras=False,
        export_lights=False,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials='EXPORT',
        export_vertex_color='ACTIVE',
        export_all_vertex_colors=False,
    )
    print(f"  exported {name}: {os.path.getsize(path) / 1024:.0f} KB")


def solidify(obj, thickness, offset=-1.0):
    mod = obj.modifiers.new("Solidify", 'SOLIDIFY')
    mod.thickness = thickness
    mod.offset = offset
    mod.use_even_offset = True
    mod.use_quality_normals = True
    apply_modifier(obj, mod)
    return obj


def lerp(a, b, t):
    return a + (b - a) * t


def sstep(e0, e1, x):
    t = min(1.0, max(0.0, (x - e0) / (e1 - e0 + 1e-12)))
    return t * t * (3 - 2 * t)


def col_mix(c1, c2, t):
    return tuple(lerp(c1[i], c2[i], t) for i in range(3))


def rot_pts(verts, yaw=0.0, tx=0.0, ty=0.0, pos=(0, 0, 0)):
    """Rotate points by Euler (tx around X, ty around Y, yaw around Z) and translate."""
    m = Euler((tx, ty, yaw), 'XYZ').to_matrix()
    out = []
    for p in verts:
        v = m @ Vector(p)
        out.append((v.x + pos[0], v.y + pos[1], v.z + pos[2]))
    return out


# ============================================================================
# generic lathe builder (rings go bottom -> outward -> up -> inward -> center)
# ============================================================================
def lathe(rings, segs=96, shape_fn=None, colors_fn=None, u_tile=1.0, u_off=0.0, v_scale=1.0,
          arc_mode=True):
    """
    rings: list of dicts {r, z, mat, uv: 'cyl'|'planar'|'none', v(optional), planar_scale(optional)}
    shape_fn(i, theta, r, z, ring) -> (r, z) for organic modulation.
    colors_fn(i, theta, r, z, x, y) -> (r,g,b) vertex tint.
    Returns verts, faces, face_uvs, vert_colors, face_mats.
    """
    # arc-length for v
    vv = []
    acc = 0.0
    prev = None
    for rg in rings:
        if prev is not None:
            acc += math.hypot(rg["r"] - prev["r"], rg["z"] - prev["z"])
        vv.append((rg["v"] if rg.get("v") is not None else acc * v_scale))
        prev = rg
    verts = []
    vcols = []
    ring_idx = []  # list of lists of indices (len segs or 1)
    ring_pole = []
    thetas = [TAU * s / segs for s in range(segs)]
    for i, rg in enumerate(rings):
        r0, z0 = rg["r"], rg["z"]
        if abs(r0) < 1e-7:
            rr, zz = (0.0, z0)
            if shape_fn is not None:
                rr, zz = shape_fn(i, 0.0, rr, zz, rg)
            else:
                rr, zz = (0.0, zz)
            idx = len(verts)
            verts.append((rr, 0.0, zz))
            c = colors_fn(i, 0.0, rr, zz, 0.0, 0.0) if colors_fn else (1, 1, 1)
            vcols.append(c)
            ring_idx.append([idx])
            ring_pole.append(True)
        else:
            ids = []
            for s, th in enumerate(thetas):
                rr, zz = r0, z0
                if shape_fn is not None:
                    rr, zz = shape_fn(i, th, rr, zz, rg)
                x = rr * math.cos(th)
                y = rr * math.sin(th)
                ids.append(len(verts))
                verts.append((x, y, zz))
                c = colors_fn(i, th, rr, zz, x, y) if colors_fn else (1, 1, 1)
                vcols.append(c)
            ring_idx.append(ids)
            ring_pole.append(False)

    faces, face_uvs, face_mats = [], [], []

    def corner_uv(i, s, mode, scale):
        th = TAU * (s % segs) / segs
        if mode == 'planar':
            rg = rings[i]
            rr, zz = rg["r"], rg["z"]
            if shape_fn is not None:
                rr, zz = shape_fn(i, th, rr, zz, rg)
            x = rr * math.cos(th)
            y = rr * math.sin(th)
            return (0.5 + x / (2 * scale), 0.5 + y / (2 * scale))
        if mode == 'none':
            return (0.0, 0.0)
        return ((th / TAU) * u_tile + u_off, vv[i])

    for i in range(len(rings) - 1):
        top = rings[i + 1]
        mode = top.get("uv", "cyl")
        scale = top.get("planar_scale", rings[i].get("planar_scale", 1.4))
        mat = top.get("mat", "bun_crust")
        if mode == 'planar' and rings[i].get("uv") == 'cyl' and i > 0:
            # allow boundary between cyl and planar: we decide per face by top ring; fine
            pass
        for s in range(segs):
            s2 = (s + 1) % segs
            a_idx = ring_idx[i][0] if ring_pole[i] else ring_idx[i][s]
            b_idx = ring_idx[i + 1][0] if ring_pole[i + 1] else ring_idx[i + 1][s]
            b2_idx = ring_idx[i + 1][0] if ring_pole[i + 1] else ring_idx[i + 1][s2]
            a2_idx = ring_idx[i][0] if ring_pole[i] else ring_idx[i][s2]
            if mode == 'planar' and top.get("uv_override_cyl"):
                mode = 'planar'
            if ring_pole[i] and ring_pole[i + 1]:
                continue
            if ring_pole[i]:
                # bottom pole: outward winding (pole, b2, b)
                faces.append((a_idx, b2_idx, b_idx))
                face_uvs.append((corner_uv(i + 1, s + 0.5, mode, scale), corner_uv(i + 1, s + 1, mode, scale), corner_uv(i + 1, s, mode, scale)))
            elif ring_pole[i + 1]:
                # top pole: outward winding (a, a2, pole)
                faces.append((a_idx, a2_idx, b_idx))
                face_uvs.append((corner_uv(i, s, mode, scale), corner_uv(i, s + 1, mode, scale), corner_uv(i + 1, s + 0.5, mode, scale)))
            else:
                # outward CCW: (a, a2, b2, b)
                faces.append((a_idx, a2_idx, b2_idx, b_idx))
                face_uvs.append((corner_uv(i, s, mode, scale), corner_uv(i, s + 1, mode, scale), corner_uv(i + 1, s + 1, mode, scale), corner_uv(i + 1, s, mode, scale)))
            face_mats.append(mat)
    return verts, faces, face_uvs, vcols, face_mats


# ============================================================================
# 1. TOP BUN (brioche + sesame)
# ============================================================================
def top_bun_dims():
    R = 1.395
    HU = 0.70
    Z0 = 0.15
    return R, HU, Z0


def dome_r_z(theta, u):
    R, HU, Z0 = top_bun_dims()
    # low-frequency asymmetry + lumps
    asym = 1.0 + 0.012 * math.sin(2 * theta + 0.5) + 0.007 * math.sin(3 * theta - 1.1)
    lump = (0.016 * math.sin(2 * theta + 0.7) + 0.011 * math.cos(3 * theta + 0.4)) * math.sin(math.pi * min(1.0, u * 1.05)) * 0.9
    crown = 0.022 * math.exp(-(u / 0.26) ** 2)
    r = R * u * asym
    z = Z0 + HU * (max(0.0, 1.0 - u ** 2.2) ** 0.62) + lump + crown
    return r, z


def build_bun_top():
    R, HU, Z0 = top_bun_dims()
    segs = 160
    rings = []
    # underside cut face: center -> rim (crumb)
    for k in range(1, 9):
        t = k / 8
        rings.append({"r": 1.16 * t, "z": 0.0, "mat": "bun_crumb", "uv": "planar", "planar_scale": 1.15})
    # under lip / rim curve (crust from here)
    for (r, z) in [(1.235, 0.006), (1.30, 0.024), (1.35, 0.055), (1.383, 0.095), (1.395, 0.15)]:
        rings.append({"r": r, "z": z, "mat": "bun_crust", "uv": "cyl", "v": 0.04 + (z - 0.006) * 0.8})
    # dome rings from u=0.985 -> 0
    us = np.linspace(0.985, 0.0, 30)
    for u in us:
        r, z = dome_r_z(0.0, float(u))
        # v accumulates visually along dome
        v = 0.16 + (1 - float(u)) * 1.15
        rings.append({"r": R * float(u), "z": z, "mat": "bun_crust", "uv": "cyl", "v": v, "_u": float(u)})
    # final center pole
    zc = dome_r_z(0.0, 0.0)[1]
    rings.append({"r": 0.0, "z": zc, "mat": "bun_crust", "uv": "cyl", "v": 1.32, "_u": 0.0})

    def shape(i, th, r, z, rg):
        if "_u" in rg:
            rr, zz = dome_r_z(th, rg["_u"])
            return rr, zz
        # subtle wobble on the rim region
        if rg.get("mat") == "bun_crust" and rg["z"] > 0.02:
            return r * (1.0 + 0.010 * math.sin(2 * th + 0.5)), z + 0.004 * math.sin(3 * th + rg["z"] * 9)
        return r, z

    def colors(i, th, r, z, x, y):
        rg = rings[i]
        if rg.get("mat") == "bun_crust":
            u = rg.get("_u", 0.98)
            # toastier on top, glowing golden at shoulder
            t = u ** 1.4
            c = col_mix((0.80, 0.73, 0.64), (1.06, 1.02, 0.95), t)
            c = col_mix(c, (0.90, 0.82, 0.70), 0.25 * (0.5 + 0.5 * math.sin(5 * th + u * 6)))
            return c
        return (1.0, 0.98, 0.94)

    verts, faces, fuv, vcol, fmats = lathe(rings, segs=segs, shape_fn=shape, colors_fn=colors,
                                           u_tile=3.6, v_scale=1.0)
    mb = MB("bun_top")
    mb.add(verts, faces, fuv, fmats, vcol)

    # ---- sesame seeds ----
    r = random.Random(3)
    n_seeds = 185
    seed_verts, seed_faces, seed_uvs, seed_cols, seed_mats = [], [], [], [], []
    base_seed = build_seed_template()
    placed = 0
    attempts = 0
    while placed < n_seeds and attempts < 4000:
        attempts += 1
        th = r.uniform(0, TAU)
        u = math.sqrt(r.uniform(0.015, 1.0)) * 0.955
        # keep off the extreme edge
        if u > 0.955:
            continue
        rr, zz = dome_r_z(th, u)
        p = Vector((rr * math.cos(th), rr * math.sin(th), zz))
        # numeric tangents
        du = 0.004
        r2, z2 = dome_r_z(th, min(1.0, u + du))
        p_u = Vector((r2 * math.cos(th), r2 * math.sin(th), z2))
        tu = (p_u - p).normalized()
        dth = 0.01
        rt, zt = dome_r_z(th + dth, u)
        p_t = Vector((rt * math.cos(th + dth), rt * math.sin(th + dth), zt))
        tt = (p_t - p).normalized()
        n = tt.cross(tu).normalized()
        if n.z < 0:
            n = -n
        # random orientation in tangent plane
        ang = r.uniform(0, TAU)
        e_long = (tt * math.cos(ang) + tu * math.sin(ang)).normalized()
        e_wide = n.cross(e_long).normalized()
        scale = r.uniform(0.72, 1.02)
        size = Vector((0.040 * scale, 0.022 * scale, 0.010 * scale))
        embed = n * 0.005
        off = len(seed_verts)
        for (x, y, z) in base_seed[0]:
            q = p + embed + e_long * (x * size.x) + e_wide * (y * size.y) + n * (z * size.z)
            seed_verts.append((q.x, q.y, q.z))
        for f, uv in zip(base_seed[1], base_seed[2]):
            seed_faces.append(tuple(i + off for i in f))
            seed_uvs.append(uv)
        shade = r.uniform(0.86, 1.0)
        seed_cols.extend([(shade, shade * 0.96, shade * 0.88)] * len(base_seed[0]))
        seed_mats.extend(["sesame"] * len(base_seed[1]))
        placed += 1
    mb.add(seed_verts, seed_faces, seed_uvs, seed_mats, seed_cols)
    obj = mb.build(recalc=False)
    return obj


def build_seed_template():
    """Teardrop-ish sesame seed, unit half-sizes, long axis X. Outward winding."""
    n_a, n_b = 10, 6  # around long axis, latitude (poles along X)
    verts = []
    rings = []
    for j in range(1, n_b):
        beta = -math.pi / 2 + math.pi * j / n_b  # around X axis: cos(beta) along X
        ring = []
        for i in range(n_a):
            alpha = TAU * i / n_a
            taper = 1.0 - 0.16 * math.cos(alpha) * (0.4 + 0.6 * abs(math.cos(beta)))
            x = math.cos(beta)
            y = math.sin(beta) * math.cos(alpha) * taper
            z = math.sin(beta) * math.sin(alpha) * 0.92
            ring.append(len(verts))
            verts.append((x, y, z))
        rings.append(ring)

    def uv_of(j, i):
        return (i / n_a, j / n_b)

    # negative pole first
    faces, uvs = [], []
    neg_pole = len(verts); verts.append((-1.0, 0.0, 0.0))
    for i in range(n_a):
        i2 = (i + 1) % n_a
        faces.append((neg_pole, rings[0][i2], rings[0][i]))
        uvs.append(((0.5, 0.0), uv_of(1, i + 1), uv_of(1, i)))
    for j in range(len(rings) - 1):
        for i in range(n_a):
            i2 = (i + 1) % n_a
            # ring j -> ring j+1 (increasing beta): outward winding
            faces.append((rings[j][i], rings[j + 1][i], rings[j + 1][i2], rings[j][i2]))
            uvs.append((uv_of(j + 1, i), uv_of(j + 2, i), uv_of(j + 2, i + 1), uv_of(j + 1, i + 1)))
    pos_pole = len(verts); verts.append((1.0, 0.0, 0.0))
    lastj = len(rings)
    for i in range(n_a):
        i2 = (i + 1) % n_a
        faces.append((rings[-1][i], rings[-1][i2], pos_pole))
        uvs.append((uv_of(lastj, i), uv_of(lastj, i + 1), (0.5, 1.0)))
    return verts, faces, uvs


# ============================================================================
# 2. BOTTOM BUN
# ============================================================================
def build_bun_bottom():
    segs = 144
    rings = []
    # bottom face (hidden, crust): center -> outward
    for k in range(1, 7):
        rings.append({"r": 1.08 * k / 6, "z": 0.0 + 0.004 * (k / 6), "mat": "bun_crust", "uv": "planar", "planar_scale": 1.2})
    # rounded bottom edge then side and top rim
    side = [(1.30, 0.018), (1.365, 0.052), (1.388, 0.115), (1.384, 0.20), (1.362, 0.285), (1.325, 0.345), (1.275, 0.388), (1.215, 0.408)]
    for (r, z) in side:
        rings.append({"r": r, "z": z, "mat": "bun_crust", "uv": "cyl", "v": 0.08 + z * 1.25})
    # cut face (crumb), slightly concave: from r=1.17 inward to center
    for k in range(0, 11):
        t = k / 10
        r = 1.17 * (1 - t)
        z = 0.424 - 0.042 * (1 - (r / 1.17) ** 2)
        rings.append({"r": r, "z": z, "mat": "bun_crumb", "uv": "planar", "planar_scale": 1.15})

    def shape(i, th, r, z, rg):
        if rg.get("mat") == "bun_crust" and r > 0.5:
            return r * (1.0 + 0.012 * math.sin(2 * th + 1.1) + 0.006 * math.sin(5 * th + z * 8)), z + 0.004 * math.sin(3 * th + z * 14)
        return r, z

    def colors(i, th, r, z, x, y):
        rg = rings[i]
        if rg.get("mat") == "bun_crust":
            t = sstep(0.02, 0.36, z)
            c = col_mix((0.86, 0.78, 0.66), (1.05, 1.0, 0.92), t)
            return c
        return (1.0, 0.98, 0.93)

    verts, faces, fuv, vcol, fmats = lathe(rings, segs=segs, shape_fn=shape, colors_fn=colors, u_tile=3.4)
    mb = MB("bun_bottom")
    mb.add(verts, faces, fuv, fmats, vcol)
    return mb.build(recalc=False)


# ============================================================================
# 3. BEEF PATTY
# ============================================================================
def build_patty():
    segs = 160
    R, H = 1.36, 0.46
    rings = []
    # bottom face center -> outward
    for k in range(1, 8):
        rings.append({"r": 1.14 * k / 7, "z": 0.012, "mat": "patty", "uv": "planar", "planar_scale": 1.28, "_zone": "bottom"})
    # rounded bottom edge + side + top edge
    prof = [(1.24, 0.004), (1.325, 0.03), (1.372, 0.085), (1.39, 0.155), (1.39, 0.235), (1.373, 0.32), (1.335, 0.383), (1.265, 0.43), (1.16, 0.455)]
    for (r, z) in prof:
        rings.append({"r": r, "z": z, "mat": "patty", "uv": "cyl", "_zone": "side"})
    # top face inward
    for k in range(1, 10):
        t = k / 9
        r = 1.04 * (1 - t)
        rings.append({"r": r, "z": 0.468 + 0.012 * (1 - (r / 1.04) ** 2), "mat": "patty", "uv": "planar", "planar_scale": 1.28, "_zone": "top"})

    def shape(i, th, r, z, rg):
        zone = rg["_zone"]
        # radial lobes (hand-pressed)
        lobes = 1.0 + 0.036 * math.sin(3 * th + 0.4) + 0.022 * math.sin(7 * th + 1.3) + 0.011 * math.sin(13 * th + 0.2) + 0.008 * math.sin(19 * th + 2.2)
        rr = r * lobes
        # only shift z where radius is meaningful (avoid center singularity)
        x = rr * math.cos(th)
        y = rr * math.sin(th)
        # chunky ground-beef displacement
        d = (0.020 * math.sin(7.3 * x + 1.2) * math.sin(6.1 * y + 0.5) * math.cos(9.0 * z + 0.3)
             + 0.012 * math.sin(13.0 * x + 2.0 * y + 1.1) * math.cos(12.0 * y - 3.0 * z)
             + 0.006 * math.sin(21.0 * x - 4.0 * y + 3.1 * z))
        if zone == "top":
            zz = z + d * (1.15 - 1.6 * (r / 1.04) ** 2 * 0.35)
        elif zone == "bottom":
            zz = z - d * 0.6
        else:
            # push side in/out
            rr *= 1.0 + d * 0.55
            zz = z + 0.01 * math.sin(5 * th + z * 20)
        return rr, zz

    def colors(i, th, r, z, x, y):
        rg = rings[i]
        zone = rg["_zone"]
        if zone == "top":
            t = min(1.0, r / 1.08)
            n = 0.5 + 0.5 * math.sin(4.1 * x + 3.3 * y + 1.0) * math.cos(3.0 * x - 4.7 * y + 0.4)
            base = col_mix((0.72, 0.64, 0.58), (1.08, 1.0, 0.92), sstep(0.05, 0.95, t * 0.7 + 0.3 * n))
            return col_mix(base, (1.12, 0.92, 0.8), 0.25 * (1 - t))
        if zone == "bottom":
            return (0.90, 0.86, 0.82)
        n = 0.5 + 0.5 * math.sin(6 * th + z * 15)
        return col_mix((0.92, 0.84, 0.78), (1.08, 1.0, 0.92), 0.4 * n + 0.3 * (z / H))

    verts, faces, fuv, vcol, fmats = lathe(rings, segs=segs, shape_fn=shape, colors_fn=colors,
                                           u_tile=2.8, v_scale=1.0)
    # cylindrical v currently arc-length; fine
    mb = MB("patty")
    mb.add(verts, faces, fuv, fmats, vcol)
    return mb.build(recalc=False)


# ============================================================================
# 4. MELTED CHEDDAR
# ============================================================================
def build_cheese():
    nu, nv = 76, 76
    half = 1.17
    yaw = math.radians(24)
    cy, sy = math.cos(yaw), math.sin(yaw)
    P = np.zeros((nu, nv, 3))
    C = np.zeros((nu, nv, 3))
    U = np.zeros((nu, nv))
    V = np.zeros((nu, nv))
    for i in range(nu):
        u = -1 + 2 * i / (nu - 1)
        for j in range(nv):
            v = -1 + 2 * j / (nv - 1)
            # squircle mapping
            x = u * math.sqrt(1 - 0.48 * v * v) * half
            y = v * math.sqrt(1 - 0.48 * u * u) * half
            # rotate slice
            xr = x * cy - y * sy
            yr = x * sy + y * cy
            r = math.hypot(xr, yr)
            th = math.atan2(yr, xr)
            # drape over patty shoulder
            edge = max(0.0, r - 1.05)
            drop = 0.66 * (edge ** 1.32)
            ruffle = (0.026 * math.sin(5 * th + 1.2) + 0.016 * math.sin(8 * th + 0.3)) * sstep(1.02, 1.45, r)
            # corner drips (4 corners roughly at diagonals)
            corner = 0.5 + 0.5 * math.cos(4 * th - 0.8)
            drop += 0.06 * corner * edge * 1.2
            z = 0.085 - drop + ruffle + 0.012 * math.sin(4 * xr + 1) * math.cos(3.2 * yr - 0.4)
            # wavy edge outline
            wob = 1 + 0.035 * math.sin(6 * math.atan2(v, u + 1e-6) + 1.0)
            P[i, j] = (xr * wob, yr * wob, z)
            # color: warm centre -> deeper orange edge, slightly toasted corners
            e = sstep(0.9, 1.62, r)
            base = col_mix((1.07, 1.03, 0.94), (0.95, 0.82, 0.66), e)
            base = col_mix(base, (0.86, 0.72, 0.58), 0.35 * corner * e)
            C[i, j] = base
            U[i, j] = 0.5 + xr / 3.1
            V[i, j] = 0.5 + yr / 3.1
    verts = P.reshape(-1, 3).tolist()
    cols = C.reshape(-1, 3).tolist()
    faces, fuvs = [], []
    for i in range(nu - 1):
        for j in range(nv - 1):
            a = i * nv + j
            b = i * nv + j + 1
            c = (i + 1) * nv + j + 1
            d = (i + 1) * nv + j
            faces.append((a, d, c, b))
            fuvs.append(((U[i, j], V[i, j]), (U[i + 1, j], V[i + 1, j]), (U[i + 1, j + 1], V[i + 1, j + 1]), (U[i, j + 1], V[i, j + 1])))
    mb = MB("cheese")
    mb.add(verts, faces, fuvs, ["cheese"] * len(faces), cols)
    obj = mb.build(recalc=False)
    solidify(obj, 0.046, offset=-1.0)
    return obj


# ============================================================================
# 5. SMOKED BACON STRIPS
# ============================================================================
def build_bacon():
    mb = MB("bacon")
    strips = [
        dict(yaw=0.18, pos=(0.02, 0.0, 0.0), phase=0.2, amp=0.22, L=1.10, W=0.175),
        dict(yaw=1.22, pos=(0.02, 0.03, 0.012), phase=1.8, amp=0.18, L=1.06, W=0.17),
        dict(yaw=2.25, pos=(-0.03, 0.02, 0.024), phase=3.2, amp=0.2, L=1.0, W=0.165),
    ]
    for st in strips:
        nt, nv = 52, 7
        P = np.zeros((nt, nv, 3))
        C = np.zeros((nt, nv, 3))
        U = np.zeros((nt, nv))
        V = np.zeros((nt, nv))
        L, Wd = st["L"], st["W"]
        for i in range(nt):
            t = -1 + 2 * i / (nt - 1)  # -1..1 along length
            # centerline
            cx = t * L
            cy = st["amp"] * math.sin(t * 2.6 + st["phase"]) + 0.08 * math.sin(t * 5.2 + st["phase"] * 2)
            zc = 0.035 + 0.042 * math.sin(t * 3.4 + st["phase"] * 1.4) + 0.02 * math.sin(t * 6.2 + 0.4)
            # width varies organically, rounded ends
            w = Wd * (0.86 + 0.16 * math.sin(t * 4.1 + st["phase"] * 2)) * (0.55 + 0.45 * math.cos(t * math.pi / 2) ** 0.45)
            # local tangent (to keep ribbon perpendicular)
            dx = L
            dy = st["amp"] * 2.6 * math.cos(t * 2.6 + st["phase"]) + 0.08 * 5.2 * math.cos(t * 5.2 + st["phase"] * 2)
            tl = math.hypot(dx, dy)
            nx, ny = -dy / tl, dx / tl
            for j in range(nv):
                v = -1 + 2 * j / (nv - 1)
                # slight diagonal bias so strips look hand-laid
                px = cx + nx * w * v * 0.42 + 0.28 * t
                py = cy + ny * w * v
                # curl across width + wave along length
                z = zc + 0.045 * v * math.sin(t * 2.4 + st["phase"]) + 0.028 * math.sin(t * 4.6 + v * 2.2 + st["phase"] * 2) + 0.018 * (v * v - 0.4) * math.cos(t * 2.1 + st["phase"])
                # edges curl up a touch
                z += 0.018 * (v ** 4) * (0.4 + 0.6 * math.sin(t * 5 + st["phase"]))
                P[i, j] = (px, py, z)
                U[i, j] = (t + 1) / 2 * 1.45 + st["phase"] * 0.13
                V[i, j] = (v + 1) / 2
                # color tint: edges caramelised, center slightly lighter
                e = abs(v) ** 1.6
                base = col_mix((1.05, 0.98, 0.9), (0.86, 0.76, 0.66), e * 0.8)
                # marbling modulation
                base = tuple(x * (0.94 + 0.08 * math.sin(t * 11 + st["phase"])) for x in base)
                C[i, j] = base
        # transform local -> stack coords
        verts = []
        for i in range(nt):
            for j in range(nv):
                x, y, z = P[i, j]
                q = rot_pts([(x, y, z)], yaw=st["yaw"], pos=st["pos"])[0]
                verts.append(q)
        cols = C.reshape(-1, 3).tolist()
        faces, fuvs = [], []
        for i in range(nt - 1):
            for j in range(nv - 1):
                a = i * nv + j
                b = i * nv + j + 1
                c = (i + 1) * nv + j + 1
                d = (i + 1) * nv + j
                faces.append((a, d, c, b))
                fuvs.append(((U[i, j], V[i, j]), (U[i + 1, j], V[i + 1, j]), (U[i + 1, j + 1], V[i + 1, j + 1]), (U[i, j + 1], V[i, j + 1])))
        mb.add(verts, faces, fuvs, ["bacon"] * len(faces), cols)
    obj = mb.build(recalc=False)
    solidify(obj, 0.038, offset=-0.5)
    return obj


# ============================================================================
# 6. PICKLE SLICES
# ============================================================================
def build_pickles():
    mb = MB("pickles")
    slices = [
        ((-0.44, 0.16, 0.0), 0.3, 0.02, -0.03, 0.365),
        ((0.40, 0.30, 0.012), 1.4, -0.03, 0.02, 0.36),
        ((0.05, -0.62, 0.004), 2.2, 0.03, 0.02, 0.355),
        ((-0.5, -0.42, 0.02), 0.9, -0.02, 0.04, 0.35),
        ((0.16, 0.86, 0.016), 2.9, 0.035, -0.025, 0.35),
        ((0.68, -0.26, 0.03), 2.2, 0.02, 0.03, 0.34),
    ]
    for si, (pos, yaw, tx, ty, R) in enumerate(slices):
        segs = 56
        H = 0.078
        rings = [
            {"r": 0.0, "z": 0.0, "mat": "pickle", "uv": "planar", "planar_scale": R * 1.035, "_f": True},
            {"r": R * 0.55, "z": 0.0, "mat": "pickle", "uv": "planar", "planar_scale": R * 1.035, "_f": True},
            {"r": R * 0.88, "z": 0.002, "mat": "pickle", "uv": "planar", "planar_scale": R * 1.035, "_f": True},
            {"r": R * 0.965, "z": 0.014, "mat": "pickle", "uv": "cyl", "_s": True},
            {"r": R * 1.0, "z": 0.039, "mat": "pickle", "uv": "cyl", "_s": True},
            {"r": R * 0.97, "z": H - 0.014, "mat": "pickle", "uv": "cyl", "_s": True},
            {"r": R * 0.9, "z": H - 0.001, "mat": "pickle", "uv": "planar", "planar_scale": R * 1.035, "_f": True},
            {"r": R * 0.55, "z": H + 0.004, "mat": "pickle", "uv": "planar", "planar_scale": R * 1.035, "_f": True},
            {"r": 0.0, "z": H + 0.004, "mat": "pickle", "uv": "planar", "planar_scale": R * 1.035, "_f": True},
        ]

        def shape(i, th, r, z, rg, si=si):
            ruffle = 1.0 + 0.055 * math.sin(11 * th + si * 1.7) + 0.022 * math.sin(17 * th + si * 0.6)
            r2 = r * ruffle
            zz = z
            if rg.get("_f"):
                zz += 0.006 * math.sin(3 * th + si) * (r / R)
            else:
                zz += 0.012 * math.sin(7 * th + si * 2.0)
            return r2, zz

        def colors(i, th, r, z, x, y, si=si):
            rg = rings[i]
            if rg.get("_f"):
                return (1.0, 1.0, 0.98)
            return (0.78, 0.86, 0.74)

        verts, faces, fuvs, vcol, fmats = lathe(rings, segs=segs, shape_fn=shape, colors_fn=colors, v_scale=0.9)
        verts = rot_pts(verts, yaw=yaw, tx=tx, ty=ty, pos=pos)
        mb.add(verts, faces, fuvs, fmats, vcol)
    return mb.build(recalc=False)


# ============================================================================
# 7. RED ONION RINGS
# ============================================================================
def build_onion():
    mb = MB("onion")
    arcs = [
        # ring radius, tube radius, a0, a1, center offset x,y, yaw, zbase
        (0.80, 0.047, 0.10, 4.70, (0.02, 0.0), 0.0, 0.058),
        (0.62, 0.046, 2.20, 7.70, (0.05, 0.04), 0.0, 0.064),
        (0.50, 0.043, 3.90, 8.00, (-0.07, 0.05), 0.0, 0.056),
        (0.71, 0.044, 5.05, 8.70, (-0.02, -0.04), 0.0, 0.068),
        (0.30, 0.042, 0.0, TAU, (0.04, -0.02), 0.0, 0.062),
    ]
    for ai, (R, rt, a0, a1, off, yaw, zb) in enumerate(arcs):
        nt = max(28, int((a1 - a0) / TAU * 96))
        ns = 12
        full = abs((a1 - a0) - TAU) < 1e-3
        P = np.zeros((nt, ns, 3))
        C = np.zeros((nt, ns, 3))
        U = np.zeros((nt, ns))
        V = np.zeros((nt, ns))
        for i in range(nt):
            t = i / (nt - 1)
            th = a0 + (a1 - a0) * t
            # taper tube at open ends
            if full:
                taper = 1.0
            else:
                taper = 0.35 + 0.65 * (math.sin(math.pi * min(1.0, max(0.0, t))) ** 0.28)
            # ruffle/curl centerline
            Rc = R + 0.022 * math.sin(t * 7.0 + ai * 1.3)
            zc = zb + 0.032 * math.sin(t * 5.2 + ai * 1.7) + 0.02 * math.sin(t * 9.0 + ai)
            radial = Vector((math.cos(th), math.sin(th), 0))
            center = Vector((Rc * math.cos(th) + off[0], Rc * math.sin(th) + off[1], zc))
            for j in range(ns):
                phi = TAU * j / ns
                rloc = rt * taper * (1.0 + 0.08 * math.sin(3 * th + phi * 2 + ai))
                q = center + radial * (rloc * math.cos(phi)) + Vector((0, 0, rloc * math.sin(phi) * 0.92))
                P[i, j] = (q.x, q.y, q.z)
                # colour: outer side purple, inner side pale
                cphi = math.cos(phi)
                purple = col_mix((0.92, 0.86, 0.92), (0.56, 0.20, 0.50), sstep(-0.35, 0.55, cphi))
                # top edge slightly lighter lilac
                topness = max(0.0, math.sin(phi))
                col = col_mix(purple, (0.86, 0.74, 0.86), 0.35 * topness)
                # occasional paler bands
                band = 0.5 + 0.5 * math.sin(t * 24 + ai)
                col = col_mix(col, (0.95, 0.9, 0.95), 0.10 * band)
                C[i, j] = col
                U[i, j] = (phi / TAU) * 2.0 + 0.2
                V[i, j] = t * (a1 - a0) * 1.5
        verts = P.reshape(-1, 3).tolist()
        cols = C.reshape(-1, 3).tolist()
        faces, fuvs = [], []
        for i in range(nt - 1):
            for j in range(ns):
                j2 = (j + 1) % ns
                a = i * ns + j
                b = i * ns + j2
                c = (i + 1) * ns + j2
                d = (i + 1) * ns + j
                faces.append((a, d, c, b))
                fuvs.append(((U[i, j], V[i, j]), (U[i + 1, j], V[i + 1, j]), (U[i + 1, j2], V[i + 1, j2]), (U[i, j2], V[i, j2])))
        mb.add(verts, faces, fuvs, ["onion"] * len(faces), cols)
    return mb.build(recalc=False)


# ============================================================================
# 8. TOMATO SLICES
# ============================================================================
def build_tomato():
    mb = MB("tomato")
    slices = [((-0.30, 0.16, 0.0), 0.24, 0.80, 0.126, 0.3), ((0.36, -0.10, 0.028), 2.15, 0.80, 0.13, 1.3)]
    for si, (pos, yaw, R, H, phase) in enumerate(slices):
        segs = 112
        ps = R * 1.0
        rings = []
        # bottom face center -> outer
        for k in range(1, 6):
            rings.append({"r": R * 0.92 * k / 5, "z": 0.0, "mat": "tomato", "uv": "planar", "planar_scale": ps, "_zone": "cut"})
        # rounded outer edge
        edge = [(R * 0.975, 0.006), (R * 0.998, 0.022), (R * 1.0, 0.052), (R * 0.996, 0.092), (R * 0.975, 0.114), (R * 0.935, H - 0.004)]
        for (r, z) in edge:
            rings.append({"r": r, "z": z, "mat": "tomato", "uv": "cyl", "_zone": "skin"})
        # top face outer -> center
        for k in range(0, 9):
            t = k / 8
            r = R * 0.86 * (1 - t)
            z = H + 0.012 * (1 - (r / (R * 0.86)) ** 2)
            rings.append({"r": r, "z": z, "mat": "tomato", "uv": "planar", "planar_scale": ps * 1.005, "_zone": "cut"})

        def shape(i, th, r, z, rg, phase=phase, R=R):
            lob = 1.0 + 0.022 * math.sin(3 * th + phase) + 0.012 * math.sin(5 * th + phase * 2 + 0.4) + 0.006 * math.sin(9 * th + 1.0)
            zz = z + 0.004 * math.sin(4 * th + phase) * (r / R)
            return r * lob, zz

        def colors(i, th, r, z, x, y, phase=phase):
            rg = rings[i]
            if rg["_zone"] == "skin":
                return (0.84, 0.72, 0.72)
            # slight radial brightness
            return (1.0, 0.98, 0.96)

        verts, faces, fuvs, vcol, fmats = lathe(rings, segs=segs, shape_fn=shape, colors_fn=colors, v_scale=1.0)
        verts = rot_pts(verts, yaw=yaw, pos=pos)
        mb.add(verts, faces, fuvs, fmats, vcol)
    return mb.build(recalc=False)


# ============================================================================
# 9. FRILLY LETTUCE ROSETTE
# ============================================================================
def build_lettuce():
    mb = MB("lettuce")
    leaves = [
        # phi0, L, halfwidth, bend, phase, zadd, kind
        (0.10, 1.62, 0.46, 0.32, 0.2, 0.035, 0),
        (0.92, 1.58, 0.44, -0.38, 1.4, 0.02, 0),
        (1.78, 1.64, 0.48, 0.30, 2.7, 0.045, 0),
        (2.62, 1.56, 0.43, -0.34, 3.3, 0.01, 0),
        (3.48, 1.66, 0.47, 0.36, 4.1, 0.03, 0),
        (4.30, 1.60, 0.45, -0.30, 5.2, 0.02, 0),
        (5.14, 1.55, 0.42, 0.40, 0.9, 0.04, 0),
        (5.95, 1.50, 0.40, -0.42, 2.1, 0.015, 0),
        (0.55, 1.22, 0.40, 0.55, 3.9, 0.085, 1),
        (2.25, 1.18, 0.38, -0.5, 1.1, 0.075, 1),
        (4.05, 1.2, 0.38, 0.45, 5.8, 0.08, 1),
    ]
    for li, (phi0, L, w0, bend, phase, zadd, kind) in enumerate(leaves):
        ns, na = 40, 22
        P = np.zeros((ns, na, 3))
        C = np.zeros((ns, na, 3))
        U = np.zeros((ns, na))
        V = np.zeros((ns, na))
        r0 = 0.08 + 0.03 * kind
        for i in range(ns):
            s = i / (ns - 1)
            # leaf half-width profile (rounded tip)
            hw = w0 * (s ** 0.42) * ((1.0 - s ** 3.2) ** 0.58) * (0.9 + 0.1 * math.sin(s * 8 + phase))
            hw = max(hw, 0.004)
            # centerline curling sideways
            ang = phi0 + bend * (s ** 1.25) + 0.10 * math.sin(s * 4.5 + phase)
            rc = r0 + L * s
            cx = rc * math.cos(ang)
            cy = rc * math.sin(ang)
            px_dir, py_dir = -math.sin(ang), math.cos(ang)
            for j in range(na):
                a = -1 + 2 * j / (na - 1)  # across -1..1
                # ruffled margin: widen with waves near edge
                ruf = 1.0 + 0.13 * math.sin(s * 13.0 + a * 2.5 + phase) * (abs(a) ** 1.4) + 0.07 * math.sin(s * 23.0 - a * 4.0 + phase * 2.0) * (abs(a) ** 2.2)
                across = hw * a * ruf
                x = cx + px_dir * across
                y = cy + py_dir * across
                # vertical: dome in middle, droop at outer rim, wild ruffled edges, curl tip
                z = zadd + 0.105 * math.sin(math.pi * min(1.0, s * 1.05)) - 0.205 * (s ** 2.25) - 0.048 * s
                # cup shape
                z -= 0.085 * (a * a) * math.sin(math.pi * s)
                # frills: waves strongest on margins and outer third
                edge_w = (abs(a) ** 1.7) * (0.25 + 0.75 * sstep(0.15, 0.85, s))
                z += 0.095 * math.sin(s * 15.0 + a * 3.6 + phase) * edge_w
                z += 0.052 * math.sin(s * 26.0 - a * 6.5 + phase * 1.7) * (abs(a) ** 2.3) * sstep(0.2, 0.9, s)
                # tips curl up playfully
                z += 0.11 * (s ** 5.0) * (0.35 + 0.65 * math.sin(s * 7 + a * 4 + phase) ** 2)
                # margin gentle downward curl at mid-leaf
                z -= 0.04 * (abs(a) ** 3) * math.sin(math.pi * s)
                P[i, j] = (x, y, z)
                # UV: across -> u, radial -> v
                U[i, j] = 0.5 + 0.47 * a
                V[i, j] = 0.04 + 0.92 * s
                # colour tint
                tint = col_mix((1.05, 1.04, 0.93), (0.86, 0.93, 0.85), sstep(0.1, 1.0, s))
                tint = col_mix(tint, (1.12, 1.06, 0.86), 0.25 * (abs(a) ** 2) * (0.5 + 0.5 * math.sin(s * 11 + phase)))
                C[i, j] = tint
        verts = P.reshape(-1, 3).tolist()
        cols = C.reshape(-1, 3).tolist()
        faces, fuvs = [], []
        for i in range(ns - 1):
            for j in range(na - 1):
                a = i * na + j
                b = i * na + j + 1
                c = (i + 1) * na + j + 1
                d = (i + 1) * na + j
                faces.append((a, d, c, b))
                fuvs.append(((U[i, j], V[i, j]), (U[i + 1, j], V[i + 1, j]), (U[i + 1, j + 1], V[i + 1, j + 1]), (U[i, j + 1], V[i, j + 1])))
        mb.add(verts, faces, fuvs, ["lettuce"] * len(faces), cols)
    obj = mb.build(recalc=False)
    solidify(obj, 0.022, offset=0.0)
    return obj


# ============================================================================
# 10. SAUCE ROPES (ketchup / mayo / mustard)
# ============================================================================
def build_sauce(name, turns, R0, R1, rope_r, rope_h, zc, theta0, phase, turns_in=2.5):
    nt, nphi = 170, 16
    P = np.zeros((nt, nphi, 4))
    C = np.zeros((nt, nphi, 3))
    U = np.zeros((nt, nphi))
    V = np.zeros((nt, nphi))
    for i in range(nt):
        t = i / (nt - 1)
        th = theta0 + TAU * turns * t
        R = R0 + (R1 - R0) * (t ** 0.92) + 0.045 * math.sin(t * math.pi * 3.0 + phase)
        cx = R * math.cos(th)
        cy = R * math.sin(th)
        cz = zc + 0.020 * math.sin(t * math.pi * 4.0 + phase) + 0.022 * math.sin(t * math.pi)
        # tangent via finite diff
        dt = 1e-3
        t2 = min(1.0, t + dt)
        th2 = theta0 + TAU * turns * t2
        R2 = R0 + (R1 - R0) * (t2 ** 0.92) + 0.045 * math.sin(t2 * math.pi * 3.0 + phase)
        T = Vector((R2 * math.cos(th2) - cx, R2 * math.sin(th2) - cy,
                    (zc + 0.020 * math.sin(t2 * math.pi * 4.0 + phase) + 0.022 * math.sin(t2 * math.pi)) - cz))
        if T.length < 1e-8:
            T = Vector((1, 0, 0))
        T.normalize()
        up = Vector((0, 0, 1))
        B = T.cross(up)
        if B.length < 1e-6:
            B = Vector((1, 0, 0))
        B.normalize()
        Nn = B.cross(T).normalized()
        # rounded ends, slight thickness variation
        taper = min(1.0, math.sqrt(max(0.0, t / 0.028)), math.sqrt(max(0.0, (1 - t) / 0.028)))
        taper = 0.25 + 0.75 * taper if 0 < t < 1 else 0.2
        thick = taper * (0.92 + 0.1 * math.sin(t * 13 + phase))
        for j in range(nphi):
            phi = TAU * j / nphi
            rr = rope_r * thick * (1.0 + 0.06 * math.sin(t * 20 + phi + phase))
            rh = rope_h * thick
            p = Vector((cx, cy, cz)) + B * (rr * math.cos(phi)) + Nn * (rh * math.sin(phi))
            P[i, j, :3] = (p.x, p.y, p.z)
            U[i, j] = j / nphi * 1.0
            V[i, j] = t * turns * 1.6 + phase
            # colour: slightly deeper in creases (bottom / inner)
            low = max(0.0, -math.sin(phi))
            C[i, j] = col_mix((1.02, 1.0, 1.0), (0.86, 0.80, 0.80), 0.5 * low + 0.15 * (1 - taper))
    verts = P[:, :, :3].reshape(-1, 3).tolist()
    cols = C.reshape(-1, 3).tolist()
    faces, fuvs = [], []
    for i in range(nt - 1):
        for j in range(nphi):
            j2 = (j + 1) % nphi
            a = i * nphi + j
            b = i * nphi + j2
            c = (i + 1) * nphi + j2
            d = (i + 1) * nphi + j
            faces.append((a, d, c, b))
            fuvs.append(((U[i, j], V[i, j]), (U[i + 1, j], V[i + 1, j]), (U[i + 1, j2], V[i + 1, j2]), (U[i, j2], V[i, j2])))
    # end caps: fan to center points
    for end_i, flip in ((0, True), (nt - 1, False)):
        center = P[end_i, :, :3].mean(axis=0)
        ci = len(verts)
        verts.append(tuple(center))
        cols.append((0.95, 0.92, 0.92))
        for j in range(nphi):
            j2 = (j + 1) % nphi
            a = end_i * nphi + j
            b = end_i * nphi + j2
            faces.append((ci, b, a) if flip else (ci, a, b))
            fuvs.append(((0.5, V[end_i, j]), (U[end_i, j2], V[end_i, j]), (U[end_i, j], V[end_i, j])) if flip else ((0.5, V[end_i, j]), (U[end_i, j], V[end_i, j]), (U[end_i, j2], V[end_i, j])))
    mb = MB(name)
    mb.add(verts, faces, fuvs, [name] * len(faces), cols)
    return mb.build(recalc=True)


def build_ketchup():
    return build_sauce("ketchup", turns=2.55, R0=0.30, R1=1.03, rope_r=0.066, rope_h=0.052, zc=0.060, theta0=4.1, phase=0.4)


def build_mayo():
    return build_sauce("mayo", turns=2.05, R0=0.14, R1=0.94, rope_r=0.066, rope_h=0.050, zc=0.060, theta0=2.0, phase=1.9)


def build_mustard():
    return build_sauce("mustard", turns=2.35, R0=0.24, R1=1.05, rope_r=0.062, rope_h=0.048, zc=0.060, theta0=0.25, phase=3.3)


# ============================================================================
# 11. FRIES (3 variants)
# ============================================================================
def build_fry(name, L, W, T, bend, twist, seed):
    r = random.Random(seed)
    nz, ns = 26, 16
    rings = []
    # rings along Z from -L/2 to +L/2, rounded ends via radius scale
    verts = []
    vcols = []
    ring_idx = []
    ring_t = []
    for i in range(nz):
        t = -1 + 2 * i / (nz - 1)  # -1..1
        # straight-cut ends: sharp shoulders with just a slight bevel
        ae = abs(t)
        if ae > 0.93:
            endf = 0.90 + 0.10 * math.sqrt(max(0.0, 1 - ((ae - 0.93) / 0.07) ** 2))
        else:
            endf = 1.0
        # centerline bend (x offset), slight S in y
        cx = bend * (t * t - 0.33) + 0.015 * math.sin(t * 4.2 + seed)
        cyy = 0.025 * math.sin(t * 2.6 + seed * 1.3)
        z = t * L / 2
        ids = []
        ring_t.append((t, cx, cyy, z, endf))
        for s in range(ns):
            th = TAU * s / ns
            tw = twist * t
            ct, st = math.cos(tw), math.sin(tw)
            # rounded-rectangle (superellipse) cross section
            cs, sn = math.cos(th), math.sin(th)
            ex = 0.46
            lx = (abs(cs) ** ex) * (1 if cs >= 0 else -1) * (W / 2)
            ly = (abs(sn) ** ex) * (1 if sn >= 0 else -1) * (T / 2)
            # gentle surface irregularity (cut potato, not sausage)
            bump = 1.0 + 0.025 * math.sin(th * 2 + t * 3 + seed) + 0.018 * math.sin(th * 3 - t * 5 + seed * 2)
            lx *= bump * endf
            ly *= bump * endf
            x = cx + lx * ct - ly * st
            y = cyy + lx * st + ly * ct
            ids.append(len(verts))
            verts.append((x, y, z))
            # colour tint: golden core (tint variation handled by texture + instance colour)
            e = sstep(0.82, 1.0, abs(t))
            c = col_mix((1.0, 1.0, 1.0), (0.90, 0.84, 0.74), e * 0.7)
            c = tuple(v * (0.96 + 0.05 * math.sin(t * 9 + th + seed) + 0.03 * math.sin(th * 3 + seed)) for v in c)
            vcols.append(c)
        ring_idx.append(ids)
    faces, fuvs = [], []
    def corner(i, s):
        return ((s % ns) / ns, 0.02 + (i / (nz - 1)) * 2.4 + seed * 0.31)
    for i in range(nz - 1):
        for s in range(ns):
            s2 = (s + 1) % ns
            a = ring_idx[i][s]; b = ring_idx[i][s2]; c = ring_idx[i + 1][s2]; d = ring_idx[i + 1][s]
            faces.append((a, d, c, b))
            fuvs.append((corner(i, s), corner(i + 1, s), corner(i + 1, s2), corner(i, s2)))
    # end caps (flat cut faces, tiny bevel via endf)
    for end_i, flip in ((0, True), (nz - 1, False)):
        t, cx, cyy, z, endf = ring_t[end_i]
        ci = len(verts)
        verts.append((cx, cyy, z + (-0.004 if flip else 0.004)))
        vcols.append((0.93, 0.88, 0.8))
        for s in range(ns):
            s2 = (s + 1) % ns
            a = ring_idx[end_i][s]; b = ring_idx[end_i][s2]
            faces.append((ci, b, a) if flip else (ci, a, b))
            uv = ((0.5, 0.0), (s2 / ns, 0.04), (s / ns, 0.04))
            fuvs.append(uv if not flip else (uv[0], uv[2], uv[1]))
    mb = MB(name)
    mb.add(verts, faces, fuvs, ["fry"] * len(faces), vcols)
    return mb.build(recalc=True)


def build_fries():
    a = build_fry("fry_a", 1.58, 0.26, 0.24, 0.075, 0.10, 1)
    b = build_fry("fry_b", 1.36, 0.275, 0.245, 0.13, -0.14, 2)
    c = build_fry("fry_c", 1.70, 0.235, 0.23, 0.04, 0.06, 3)
    export_glb("fries.glb", [a, b, c])


# ============================================================================
# 12. SODA CUP
# ============================================================================
def build_soda_cup():
    H = 1.38
    Rf = lambda z: 0.34 + (0.505 - 0.34) * (z / H)
    # ------------- cup -------------
    segs = 72
    rings = []
    # outer bottom center -> outer
    rings.append({"r": 0.0, "z": 0.012, "mat": "cup_inner", "uv": "planar", "planar_scale": 0.4})
    rings.append({"r": 0.28, "z": 0.012, "mat": "cup_inner", "uv": "planar", "planar_scale": 0.4})
    rings.append({"r": 0.33, "z": 0.0, "mat": "cup_label", "uv": "cyl", "v": 0.005})
    rings.append({"r": 0.345, "z": 0.025, "mat": "cup_label", "uv": "cyl", "v": 0.02})
    nz = 12
    for k in range(nz + 1):
        z = 0.03 + (H - 0.045) * (k / nz)
        rings.append({"r": Rf(z), "z": z, "mat": "cup_label", "uv": "cyl", "v": z / H})
    # rolled rim: up, over, down
    rt = Rf(H)
    rim = [(rt + 0.004, H - 0.02), (rt + 0.025, H - 0.012), (rt + 0.032, H + 0.004), (rt + 0.02, H + 0.02), (rt - 0.004, H + 0.022), (rt - 0.026, H + 0.008), (rt - 0.032, H - 0.012)]
    for (r, z) in rim:
        rings.append({"r": r, "z": z, "mat": "cup_inner", "uv": "cyl", "v": z / H})
    # inner wall down
    nzi = 8
    for k in range(nzi + 1):
        z = H - 0.02 - (H - 0.12) * (k / nzi)
        rings.append({"r": Rf(z) - 0.028, "z": z, "mat": "cup_inner", "uv": "cyl", "v": z / H})
    # inner bottom inward
    rings.append({"r": 0.2, "z": 0.085, "mat": "cup_inner", "uv": "planar", "planar_scale": 0.4})
    rings.append({"r": 0.0, "z": 0.08, "mat": "cup_inner", "uv": "planar", "planar_scale": 0.4})

    def shape(i, th, r, z, rg):
        if rg.get("mat") == "cup_label" and z > 0.02:
            # tiny seam overlap & paper wobble
            return r, z + 0.0015 * math.sin(th * 7)
        return r, z

    verts, faces, fuv, vcol, fmats = lathe(rings, segs=segs, shape_fn=shape, u_tile=1.0, v_scale=1.0)
    mb = MB("Cup")
    mb.add(verts, faces, fuv, fmats, [(1.0, 1.0, 1.0)] * len(verts))
    cup = mb.build(recalc=False)

    # ------------- liquid -------------
    mb = MB("Liquid")
    lrings = []
    rl = Rf(1.155) - 0.032
    # side wall follows the inner cup wall so it never pokes through the paper
    for k in range(5):
        z = 0.30 + (1.155 - 0.30) * (k / 4)
        lrings.append({"r": Rf(z) - 0.032, "z": z, "mat": "cola", "uv": "cyl", "v": z * 0.9})
    # top wavy surface outer -> inner
    for k in range(0, 10):
        t = k / 9
        rr = rl * (1 - t)
        lrings.append({"r": rr, "z": 1.155 + 0.012 * (1 - (rr / rl) ** 2) * (1 if k < 9 else 0), "mat": "cola", "uv": "planar", "planar_scale": 0.47})
    # bottom center
    lrings.append({"r": 0.0, "z": 0.30, "mat": "cola", "uv": "planar", "planar_scale": 0.4})

    def lshape(i, th, r, z, rg):
        if 5 <= i <= 14:
            zz = 1.158 + 0.014 * math.sin(3 * th + r * 9.0) * (r / rl) * 0.6 + 0.004 * math.sin(6 * th - r * 12)
            return r, zz
        return r, z

    lv, lf, luv, lc, lm = lathe(lrings, segs=56, shape_fn=lshape, u_tile=1.0, v_scale=1.0)
    mb.add(lv, lf, luv, lm, [(1.0, 1.0, 1.0)] * len(lv))
    liquid = mb.build(recalc=False)

    # ------------- ice cubes -------------
    mbice = MB("Ice")
    r = random.Random(11)
    ice_positions = [(-0.20, 0.10), (0.16, 0.14), (0.12, -0.18), (-0.14, -0.16), (-0.02, 0.22), (0.26, -0.02), (-0.27, -0.03)]
    for k, (ix, iy) in enumerate(ice_positions):
        s = r.uniform(0.16, 0.205)
        # rounded cube
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=(s * 1.05, s * 0.95, s * 0.85), verts=bm.verts)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=s * 0.13, segments=2, affect='EDGES', profile=0.6)
        me = bpy.data.meshes.new(f"ice_{k}")
        bm.to_mesh(me)
        bm.free()
        # extract verts/faces with UVs from bmesh cube via simple planar mapping
        vs = [tuple(v.co) for v in me.vertices]
        fs = [tuple(p.vertices) for p in me.polygons]
        fuvs = []
        for f in fs:
            uv = []
            for vi in f:
                x, y, z = vs[vi]
                uv.append((0.5 + x / 0.3, 0.5 + y / 0.3))
            fuvs.append(tuple(uv))
        rot = Euler((r.uniform(-0.55, 0.55), r.uniform(-0.55, 0.55), r.uniform(0, TAU)), 'XYZ').to_matrix()
        vs2 = []
        zpos = 1.165 + r.uniform(-0.035, 0.055)
        for (x, y, z) in vs:
            v = rot @ Vector((x, y, z))
            vs2.append((v.x + ix, v.y + iy, v.z + zpos + 0.02))
        mbice.add(vs2, fs, fuvs, ["ice"] * len(fs), [(1, 1, 1)] * len(vs2))
        bpy.data.meshes.remove(me)
    ice = mbice.build(recalc=False)

    # ------------- straw -------------
    mb = MB("Straw")
    sr = 0.036
    srings = []
    slen = 2.05
    srings.append({"r": 0.0, "z": 0.0, "mat": "straw", "uv": "planar", "planar_scale": 0.06})
    for k in range(1, 9):
        t = k / 9
        srings.append({"r": sr, "z": t * slen, "mat": "straw", "uv": "cyl", "v": t * 2.2})
    srings.append({"r": sr * 0.98, "z": slen + 0.006, "mat": "straw", "uv": "cyl", "v": 2.25})
    srings.append({"r": 0.0, "z": slen + 0.012, "mat": "straw", "uv": "planar", "planar_scale": 0.06})
    sv, sf, suv, sc, sm = lathe(srings, segs=20, u_tile=1.0, v_scale=1.0)
    # add slight bend at top? keep straight, tilt in stack coords
    sv = rot_pts(sv, tx=-0.12, ty=0.10, pos=(-0.10, 0.07, 0.34))
    mb.add(sv, sf, suv, sm, [(1, 1, 1)] * len(sv))
    straw = mb.build(recalc=False)

    export_glb("soda_cup.glb", [cup, liquid, ice, straw])


# ============================================================================
# main
# ============================================================================
def main():
    print("Building FERA 3D ingredients with Blender...")
    reset_scene()
    builders = [
        ("bun_top", build_bun_top),
        ("bun_bottom", build_bun_bottom),
        ("patty", build_patty),
        ("cheese", build_cheese),
        ("bacon", build_bacon),
        ("pickles", build_pickles),
        ("onion", build_onion),
        ("tomato", build_tomato),
        ("lettuce", build_lettuce),
        ("ketchup", build_ketchup),
        ("mayo", build_mayo),
        ("mustard", build_mustard),
    ]
    for name, fn in builders:
        print(" ->", name)
        obj = fn()
        export_glb(f"{name}.glb", [obj])
    print(" -> fries")
    build_fries()
    print(" -> soda cup")
    build_soda_cup()
    print("All models built.")


if __name__ == "__main__":
    main()
