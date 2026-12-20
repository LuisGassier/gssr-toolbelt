"""Quick Cycles preview renders of the generated ingredients (for QA only).
Usage: Blender -b --factory-startup --python tools/blender/render_preview.py -- [assembled|exploded|sides|top]
"""
import bpy
import os
import sys
import math
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS = os.path.join(ROOT, "public", "models")
OUT = os.path.join(ROOT, ".tools", "previews")
os.makedirs(OUT, exist_ok=True)
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["assembled"]
MODE = args[0]

BASE = {
    "bun_bottom": 0.0, "mustard": 0.40, "mayo": 0.455, "ketchup": 0.505,
    "patty": 0.56, "cheese": 0.995, "bacon": 1.05, "pickles": 1.115,
    "onion": 1.18, "tomato": 1.245, "lettuce": 1.33, "bun_top": 1.50,
}


def import_glb(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, name + ".glb"))
    new = [o for o in bpy.data.objects if o not in before]
    return new


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# floor
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -0.17))
floor = bpy.context.object
m = bpy.data.materials.new("floor"); m.use_nodes = True
m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.035, 0.03, 0.028, 1)
m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.55
floor.data.materials.append(m)

# tray
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=3.0, depth=0.16, location=(0, 0, -0.09))
tray = bpy.context.object
tm = bpy.data.materials.new("tray"); tm.use_nodes = True
tm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.05, 0.045, 0.04, 1)
tm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.5
tray.data.materials.append(tm)

if MODE in ("assembled", "top", "exploded"):
    for lname, base in BASE.items():
        objs = import_glb(lname)
        extra = 0.0
        if MODE == "exploded":
            order = ["bun_bottom", "mustard", "mayo", "ketchup", "patty", "cheese", "bacon", "pickles", "onion", "tomato", "lettuce", "bun_top"]
            extra = order.index(lname) * 0.36
        for o in objs:
            if o.parent is None:
                o.location.z += base + extra
elif MODE == "sides":
    # fries heap sample + soda cup
    objs = import_glb("fries")
    fries = [o for o in objs if o.type == 'MESH']
    import random
    r = random.Random(2)
    for k in range(55):
        src = fries[k % len(fries)]
        dup = src.copy(); dup.data = src.data.copy(); bpy.context.collection.objects.link(dup)
        ring = k / 55
        rr = 1.0 * (ring ** 0.6) * r.uniform(0.2, 1.0)
        th = r.uniform(0, math.tau)
        z = 0.18 + 0.65 * (1 - ring) * r.uniform(0.1, 0.8)
        dup.location = (0.9 + rr * math.cos(th) * 0.9, 0.4 + rr * math.sin(th) * 0.8, z)
        dup.rotation_euler = (math.radians(90) + r.uniform(-0.25, 0.25), r.uniform(-0.2, 0.2), r.uniform(0, math.tau))
        dup.scale = (r.uniform(0.85, 1.1),) * 3
    cup_objs = import_glb("soda_cup")
    for o in cup_objs:
        if o.parent is None:
            o.location = (-1.0, -0.2, 0.0)

# world
world = bpy.data.worlds.new("W"); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.045, 0.04, 0.038, 1)
bg.inputs[1].default_value = 0.7

def add_area(name, loc, energy, size, color=(1, 0.95, 0.88)):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = energy; ld.size = size; ld.color = color
    ob = bpy.data.objects.new(name, ld); bpy.context.collection.objects.link(ob)
    ob.location = loc
    d = Vector((0, 0, 0.9)) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob

add_area("key", (4.5, -5.0, 6.5), 900, 5.0, (1.0, 0.93, 0.84))
add_area("rim", (-5.0, 3.5, 4.0), 550, 4.0, (0.78, 0.86, 1.0))
add_area("front", (0.0, -6.0, 2.2), 200, 4.0, (1.0, 0.96, 0.9))

# camera
cam_data = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cam_data)
bpy.context.collection.objects.link(cam); scene.camera = cam
cam_data.lens = 68
if MODE == "top":
    cam.location = (0, -0.25, 10.5)
    target = Vector((0, 0, 1.0))
elif MODE == "exploded":
    cam.location = (9.5, -13.0, 6.0)
    target = Vector((0, 0, 2.6))
elif MODE == "sides":
    cam.location = (3.0, -8.5, 4.2)
    target = Vector((0.0, 0, 0.6))
else:
    cam.location = (4.6, -8.2, 5.2)
    target = Vector((0, 0, 1.05))
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()

scene.render.engine = 'CYCLES'
scene.cycles.samples = 40
scene.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    scene.cycles.device = 'GPU'
except Exception as e:
    print("GPU setup failed, CPU fallback:", e)
scene.render.resolution_x = 1000
scene.render.resolution_y = 1000
scene.render.film_transparent = False
scene.view_settings.view_transform = 'AgX'
scene.render.filepath = os.path.join(OUT, f"preview_{MODE}.png")
bpy.ops.render.render(write_still=True)
print("Rendered", scene.render.filepath)
